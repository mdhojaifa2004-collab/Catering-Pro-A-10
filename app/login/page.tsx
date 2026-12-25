import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginView } from "@/components/public/LoginView";
import { PublicLoading } from "@/components/public/PublicStates";

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to your CaterPro account to track bookings and pay after your event is completed.",
};

// Reads the optional `?next=` redirect target, so navigation may wait briefly for search params.
export const instant = false;

/** Only allow safe internal destinations such as `/packages/.../book`. */
function cleanNextPath(value?: string | string[]) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || raw.length > 2000) return undefined;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return undefined;
  if (raw === "/login" || raw === "/register") return undefined;
  return raw;
}

/** Next 16 with Cache Components: `searchParams` is a Promise unwrapped under Suspense. */
export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FBF8F2]">
          <PublicLoading label="Loading login…" />
        </div>
      }
    >
      <LoginResolver searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginResolver({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  return <LoginView nextPath={cleanNextPath(params.next)} oauthError={Boolean(error)} />;
}
