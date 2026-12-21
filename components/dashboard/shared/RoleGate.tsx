"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Clock3, Lock } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { resolveAccountStatus, resolveRole, type AuthUser } from "@/lib/auth-user";
import type { Role } from "@/lib/types";
import { ROLE_HOME, ROLE_LABEL } from "./nav";
import { GateLoader } from "./States";
import { ADMIN_STYLES, CUSTOMER_STYLES, MANAGER_STYLES } from "./styles";
import { cn } from "@/lib/utils";

/**
 * Client-side role gate backed by the real Better Auth session.
 *
 * Visitors without a session are sent to `/login` (with a safe return path),
 * and signed-in users can only open the workspace that matches their role.
 */

const AREA_NAME: Record<Role, string> = {
  admin: "Admin Console",
  customer: "Customer Portal",
  manager: "Manager Studio",
};

const RESTRICTED_THEME = {
  admin: {
    bg: "bg-[#F3F5F9]",
    card: "rounded-xl border border-[#E4E8F0] bg-white p-7 shadow-[0_20px_60px_rgba(32,42,68,0.10)]",
    icon: "mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#D0443B14] text-[#D0443B]",
    title: "mt-4 text-[19px] font-bold tracking-tight text-[#20263A]",
    text: "mt-2 text-[13px] leading-relaxed text-[#6B7488]",
    primary: cn(ADMIN_STYLES.btnPrimary, "h-10 w-full"),
    secondary: cn(ADMIN_STYLES.btnSecondary, "h-10 w-full"),
  },
  customer: {
    bg: "bg-[#F8F5EF]",
    card: "rounded-[28px] border border-[#E8E2D6] bg-white p-7 shadow-[0_24px_60px_rgba(36,39,34,0.08)]",
    icon: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C77B5822] text-[#a4543a]",
    title: "mt-4 font-playfair text-[30px] leading-tight text-[#242722]",
    text: "mt-2 text-sm leading-relaxed text-[#7a7d74]",
    primary: cn(CUSTOMER_STYLES.btnPrimary, "w-full py-3"),
    secondary: cn(CUSTOMER_STYLES.btnOutline, "w-full py-3"),
  },
  manager: {
    bg: "bg-[#F5F3ED]",
    card: "rounded-2xl border border-[#E6E2D6] bg-white p-7 shadow-[0_24px_60px_rgba(37,61,50,0.12)]",
    icon: "mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#C0392B14] text-[#C0392B]",
    title: "mt-4 font-manrope text-[22px] font-bold tracking-tight text-[#253D32]",
    text: "mt-2 text-sm leading-relaxed text-[#6f756e]",
    primary: cn(MANAGER_STYLES.btnPrimary, "w-full py-3"),
    secondary: cn(MANAGER_STYLES.btnOutline, "w-full py-3"),
  },
} as const;

function AccessRestricted({ user, role }: { user: AuthUser; role: Role }) {
  const router = useRouter();
  const t = RESTRICTED_THEME[role];
  const currentRole = resolveRole(user);

  const handleLogout = async () => {
    await authClient.signOut().catch(() => undefined);
    toast.success("Signed out.");
    router.replace("/login");
  };

  return (
    <div className={cn("flex min-h-screen items-center justify-center px-4 py-10", t.bg)}>
      <div className={cn("w-full max-w-md text-center", t.card)} role="alert">
        <div className={t.icon}>
          <Lock className="h-5 w-5" />
        </div>
        <h1 className={t.title}>Access restricted</h1>
        <p className={t.text}>
          You are signed in as <span className="font-semibold">{user.name}</span> ({ROLE_LABEL[currentRole]}). The{" "}
          {AREA_NAME[role]} is only available to {ROLE_LABEL[role]} accounts.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button type="button" onClick={() => router.push(ROLE_HOME[currentRole])} className={t.primary}>
            Go to my dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={handleLogout} className={t.secondary}>
            Sign out
          </button>
        </div>
        <Link
          href="/"
          className="mt-5 inline-block text-xs font-medium text-[#6f756e] underline-offset-4 transition hover:underline"
        >
          Back to CaterPro home
        </Link>
      </div>
    </div>
  );
}

function AccountBlocked({ user, role, status }: { user: AuthUser; role: Role; status: "pending" | "inactive" }) {
  const router = useRouter();
  const t = RESTRICTED_THEME[role];
  const pending = status === "pending";

  const handleLogout = async () => {
    await authClient.signOut().catch(() => undefined);
    toast.success("Signed out.");
    router.replace("/login");
  };

  return (
    <div className={cn("flex min-h-screen items-center justify-center px-4 py-10", t.bg)}>
      <div className={cn("w-full max-w-md text-center", t.card)} role="alert">
        <div className={t.icon}>{pending ? <Clock3 className="h-5 w-5" /> : <Lock className="h-5 w-5" />}</div>
        <h1 className={t.title}>{pending ? "Approval pending" : "Account deactivated"}</h1>
        <p className={t.text}>
          {pending ? (
            <>
              Thanks, <span className="font-semibold">{user.name}</span>. Your manager account is waiting for admin
              approval. You can open the {AREA_NAME[role]} once an admin approves your business profile.
            </>
          ) : (
            <>
              The account for <span className="font-semibold">{user.name}</span> has been deactivated. Please contact
              support if you think this is a mistake.
            </>
          )}
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button type="button" onClick={handleLogout} className={t.secondary}>
            Sign out
          </button>
        </div>
        <Link
          href="/"
          className="mt-5 inline-block text-xs font-medium text-[#6f756e] underline-offset-4 transition hover:underline"
        >
          Back to CaterPro home
        </Link>
      </div>
    </div>
  );
}

export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user as AuthUser | undefined;

  useEffect(() => {
    if (isPending || user) return;
    const nextPath = pathname && pathname.startsWith("/") && !pathname.startsWith("//") ? pathname : ROLE_HOME[role];
    router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
  }, [isPending, user, pathname, role, router]);

  if (isPending || !user) {
    return <GateLoader theme={role} label={`Checking your ${ROLE_LABEL[role].toLowerCase()} session…`} />;
  }

  // Pending managers and deactivated accounts cannot enter any workspace.
  const accountStatus = resolveAccountStatus(user);
  if (role === "manager" && accountStatus !== "active") {
    return <AccountBlocked user={user} role={role} status={accountStatus} />;
  }

  // Block cross-role access even when the URL is typed manually.
  if (resolveRole(user) !== role) {
    return <AccessRestricted user={user} role={role} />;
  }

  return <>{children}</>;
}
