import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterView } from "@/components/public/RegisterView";
import { PublicLoading } from "@/components/public/PublicStates";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your free CaterPro customer account to explore catering packages and request bookings.",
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
export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FBF8F2]">
          <PublicLoading label="Loading registration…" />
        </div>
      }
    >
      <RegisterResolver searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterResolver({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  return <RegisterView nextPath={cleanNextPath(params.next)} />;
}
