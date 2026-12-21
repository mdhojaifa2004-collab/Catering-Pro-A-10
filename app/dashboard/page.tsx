"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { destinationForUser, resolveRole } from "@/lib/auth-user";
import { ROLE_LABEL } from "@/components/dashboard/shared/nav";

/** Sends signed-in users to their role dashboard, or guests to the login page. */
export default function DashboardLauncherPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = resolveRole(user);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    router.replace(destinationForUser(user));
  }, [isPending, user, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F3F1EC] px-4 font-sans">
      <Loader2 className="h-7 w-7 animate-spin text-[#253D32]" />
      <p className="text-sm text-[#6b6f68]">
        {user ? `Taking you to your ${ROLE_LABEL[role]} workspace…` : "Checking your session…"}
      </p>
    </div>
  );
}
