import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { isAPIError } from "better-auth/api";
import { auth, authDb } from "@/lib/auth";

// The role is chosen by the server from the registration endpoint, never from
// the request body. There is no public flow that can create an admin account.
const ROLE_BY_FLOW = {
  customer: "customer",
  manager: "manager",
} as const;

type RegistrationFlow = keyof typeof ROLE_BY_FLOW;

interface SignUpResponse {
  token: string | null;
  user: { id: string; name: string; email: string };
}

// `returnHeaders: true` is supported by the runtime but the generated Better
// Auth endpoint type does not expose that overload for server-side calls.
interface SignUpWithHeaders {
  headers: Headers;
  response: SignUpResponse;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_LENGTH = 3 * 1024 * 1024;

function isRegistrationFlow(value: string): value is RegistrationFlow {
  return value === "customer" || value === "manager";
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function failure(message: string, status: number, field?: string) {
  return NextResponse.json({ ok: false, message, ...(field ? { field } : {}) }, { status });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ flow: string }> },
) {
  const { flow } = await context.params;
  if (!isRegistrationFlow(flow)) {
    return failure("Unknown registration type.", 404);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return failure("Invalid registration request.", 400);
  }
  if (!rawBody || typeof rawBody !== "object") {
    return failure("Invalid registration request.", 400);
  }

  // Only accept the known profile fields. Any `role`, `status` or other
  // privileged field sent by the client is deliberately ignored.
  const input = rawBody as Record<string, unknown>;
  const name = readString(input.name);
  const email = readString(input.email).toLowerCase();
  const phone = readString(input.phone);
  const password = typeof input.password === "string" ? input.password : "";
  const image = typeof input.image === "string" ? input.image.trim() : "";
  const businessName = flow === "manager" ? readString(input.businessName) : "";

  const phoneDigits = phone.replace(/[^\d]/g, "");

  if (name.length < 2 || name.length > 100) {
    return failure("Enter your full name (2 to 100 characters).", 400, "name");
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return failure("Enter a valid email address.", 400, "email");
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return failure("Enter a valid phone number, for example 01XXX-XXXXXX.", 400, "phone");
  }
  if (password.length < 8) {
    return failure("Password must be at least 8 characters.", 400, "password");
  }
  if (password.length > 128) {
    return failure("Password must be 128 characters or fewer.", 400, "password");
  }
  if (image && (!image.startsWith("data:image/") || image.length > MAX_IMAGE_LENGTH)) {
    return failure("Profile image is invalid or too large.", 400, "image");
  }
  if (flow === "manager" && (businessName.length < 2 || businessName.length > 120)) {
    return failure("Enter your catering business name.", 400, "businessName");
  }

  // The role and status come from the server-side flow definition only.
  const role = ROLE_BY_FLOW[flow];
  const status = flow === "manager" ? "pending" : "active";

  let signUpResult: SignUpWithHeaders;
  try {
    signUpResult = (await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        phone,
        image: image || undefined,
      },
      headers: request.headers,
      returnHeaders: true,
    })) as unknown as SignUpWithHeaders;
  } catch (error) {
    if (isAPIError(error)) {
      const body = error.body as { message?: unknown } | undefined;
      const message =
        typeof body?.message === "string" && body.message ? body.message : "Registration failed. Please try again.";
      const isDuplicateEmail = /email/i.test(message) && /exist|already|another/i.test(message);
      const statusCode = error.statusCode >= 400 && error.statusCode < 500 ? error.statusCode : 422;
      return failure(message, statusCode, isDuplicateEmail ? "email" : undefined);
    }
    console.error("Registration failed:", error);
    return failure("We couldn't create your account right now. Please try again.", 500);
  }

  const createdUser = signUpResult.response.user;
  let userId: ObjectId;
  try {
    userId = new ObjectId(createdUser.id);
  } catch {
    console.error("Registration returned an invalid user id:", createdUser.id);
    return failure("We couldn't finish creating your account. Please try again.", 500);
  }

  try {
    const now = new Date();
    const authUsers = authDb.collection("user");
    const appUsers = authDb.collection("users");

    await authUsers.updateOne(
      { _id: userId },
      {
        $set: {
          role,
          status,
          phone,
          businessName: flow === "manager" ? businessName : null,
          updatedAt: now,
        },
      },
    );

    await appUsers.updateOne(
      { email },
      {
        $set: {
          email,
          name,
          phone,
          role,
          status,
          businessName: flow === "manager" ? businessName : null,
          image: image || "",
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );

    if (flow === "manager") {
      // Managers must not be signed in before admin approval.
      await authDb.collection("session").deleteMany({ userId });
      return NextResponse.json(
        {
          ok: true,
          flow,
          role,
          status,
          pending: true,
          redirectTo: null,
          message: "Manager registration submitted. Your account is pending admin approval.",
          user: {
            id: createdUser.id,
            name,
            email,
            phone,
            role,
            status,
            businessName,
            image: image || null,
          },
        },
        { status: 201 },
      );
    }

    const response = NextResponse.json(
      {
        ok: true,
        flow,
        role,
        status,
        pending: false,
        redirectTo: "/dashboard/customer",
        message: "Your customer account is ready.",
        user: {
          id: createdUser.id,
          name,
          email,
          phone,
          role,
          status,
          image: image || null,
        },
      },
      { status: 201 },
    );

    // Forward the Better Auth session cookie so customer sign-up is signed in.
    const setCookies =
      typeof signUpResult.headers.getSetCookie === "function" ? signUpResult.headers.getSetCookie() : [];
    if (setCookies.length > 0) {
      for (const cookie of setCookies) response.headers.append("set-cookie", cookie);
    } else {
      const cookie = signUpResult.headers.get("set-cookie");
      if (cookie) response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    console.error("Registration post-processing failed:", error);
    return failure("We couldn't finish creating your account. Please try again.", 500);
  }
}
