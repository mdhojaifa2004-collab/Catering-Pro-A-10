"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Lock,
  LogIn,
  ShieldCheck,
  Soup,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { DEMO_PASSWORD } from "@/lib/seed";
import type { Role, User } from "@/lib/types";
import type { DashboardTheme } from "@/lib/dashboard";
import { ROLE_HOME, ROLE_LABEL } from "./nav";
import { GateLoader } from "./States";
import { ADMIN_STYLES, CUSTOMER_STYLES, MANAGER_STYLES } from "./styles";
import { cn } from "@/lib/utils";

/**
 * Client-side role gate for the demo dashboards.
 *
 * The project does not have a working auth backend yet (BetterAuth points to a
 * local MongoDB that is not configured). Until real sessions exist, this gate
 * uses the local mock store: it requires a signed-in user whose role matches
 * the workspace and blocks cross-role access even when the URL is typed by hand.
 * Replace the store calls with the real session/role check when the API is ready.
 */

const AREA_NAME: Record<Role, string> = {
  admin: "Admin Console",
  customer: "Customer Portal",
  manager: "Manager Studio",
};

const DEMO_EMAIL: Record<Role, string> = {
  admin: "admin@caterpro.demo",
  customer: "rafiq@caterpro.demo",
  manager: "nusrat@saffronandsmoke.com",
};

function useDemoAuth(role: Role) {
  const { login, loginAs } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(`Welcome back, ${result.data?.name ?? "there"}!`);
  };

  const quickDemo = () => {
    setError(null);
    const result = loginAs(role);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(`Welcome back, ${result.data?.name ?? "there"}!`);
  };

  return { email, setEmail, password, setPassword, error, submit, quickDemo };
}

const FIELD_THEME = {
  admin: {
    label: "mb-1.5 block text-[12px] font-semibold text-[#3d465c]",
    input: ADMIN_STYLES.input,
    submit: cn(ADMIN_STYLES.btnPrimary, "h-10 w-full"),
    demo: cn(ADMIN_STYLES.btnSecondary, "h-10 w-full"),
    error: "mb-4 flex items-start gap-2 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-3 py-2.5 text-[12px] text-[#a32f27]",
    hint: "rounded-lg bg-[#F3F5F9] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#6B7488]",
    divider: "text-[11px] font-medium uppercase tracking-wide text-[#9aa3b5]",
  },
  customer: {
    label: CUSTOMER_STYLES.label,
    input: CUSTOMER_STYLES.input,
    submit: cn(CUSTOMER_STYLES.btnPrimary, "w-full py-3"),
    demo: cn(CUSTOMER_STYLES.btnAccent, "w-full py-3"),
    error: "mb-4 flex items-start gap-2 rounded-2xl border border-[#e4c4b6] bg-[#C77B5814] px-4 py-3 text-[13px] text-[#9a4f2f]",
    hint: "rounded-2xl bg-[#F8F5EF] px-4 py-3 text-[12px] leading-relaxed text-[#7a7d74]",
    divider: "text-[11px] font-medium uppercase tracking-[0.14em] text-[#9a9d94]",
  },
  manager: {
    label: MANAGER_STYLES.label,
    input: MANAGER_STYLES.input,
    submit: cn(MANAGER_STYLES.btnPrimary, "w-full py-3"),
    demo: cn(MANAGER_STYLES.btnAccent, "w-full py-3"),
    error: "mb-4 flex items-start gap-2 rounded-[10px] border border-[#e7c3be] bg-[#C0392B0d] px-3.5 py-2.5 text-[13px] text-[#9a2c21]",
    hint: "rounded-[10px] bg-[#F5F3ED] px-3.5 py-3 text-[12px] leading-relaxed text-[#6f756e]",
    divider: "text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9aa09a]",
  },
} as const;

function DemoSignInForm({ theme, role }: { theme: DashboardTheme; role: Role }) {
  const auth = useDemoAuth(role);
  const f = FIELD_THEME[theme];
  const demoEmail = DEMO_EMAIL[role];

  return (
    <form onSubmit={auth.submit} noValidate>
      {auth.error ? (
        <div className={f.error} role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{auth.error}</span>
        </div>
      ) : null}

      <div>
        <label htmlFor={`${theme}-email`} className={f.label}>
          Email address
        </label>
        <input
          id={`${theme}-email`}
          type="email"
          autoComplete="email"
          placeholder={demoEmail}
          value={auth.email}
          onChange={(event) => auth.setEmail(event.target.value)}
          className={f.input}
          required
        />
      </div>

      <div className="mt-4">
        <label htmlFor={`${theme}-password`} className={f.label}>
          Password
        </label>
        <input
          id={`${theme}-password`}
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={auth.password}
          onChange={(event) => auth.setPassword(event.target.value)}
          className={f.input}
          required
        />
      </div>

      <button type="submit" className={cn(f.submit, "mt-6")}>
        <LogIn className="h-4 w-4" />
        Sign in
      </button>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-current opacity-10" />
        <span className={f.divider}>or</span>
        <span className="h-px flex-1 bg-current opacity-10" />
      </div>

      <button type="button" onClick={auth.quickDemo} className={f.demo}>
        Continue with demo {ROLE_LABEL[role].toLowerCase()} account
        <ArrowRight className="h-4 w-4" />
      </button>

      <p className={cn(f.hint, "mt-4")}>
        Demo credentials: <span className="font-semibold">{demoEmail}</span> · password{" "}
        <span className="font-semibold">{DEMO_PASSWORD}</span>
      </p>
    </form>
  );
}

function AdminSignIn() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F5F9] px-4 py-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-[#E4E8F0] bg-white shadow-[0_24px_70px_rgba(32,42,68,0.10)] md:grid-cols-[1.05fr_1fr]">
        <div className="hidden flex-col justify-between bg-[#202A44] p-8 text-white md:flex">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5269B0]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-bold leading-none">CaterPro</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f9bb8]">
                Admin Console
              </p>
            </div>
          </div>

          <div className="py-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A5B4FC]">Restricted workspace</p>
            <h2 className="mt-3 max-w-sm text-[28px] font-bold leading-tight tracking-tight">
              Run the marketplace from one clear view.
            </h2>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-[#B9C2D8]">
              Oversee customers, catering partners, packages and every booking with live operational numbers.
            </p>
            <ul className="mt-7 space-y-3 text-[13px] text-[#C7CFE1]">
              {[
                "Booking and revenue analytics",
                "Partner, package and category management",
                "Complete transaction oversight",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A5B4FC]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[11px] text-[#7d89a8]">CaterPro · Admin Console</p>
        </div>

        <div className="p-6 sm:p-9">
          <Link href="/" className="mb-7 inline-flex items-center gap-2 md:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#202A44] text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-[14px] font-bold text-[#20263A]">CaterPro Admin</span>
          </Link>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5269B0]">Admin sign in</p>
          <h1 className="mt-2 text-[22px] font-bold tracking-tight text-[#20263A]">Welcome back</h1>
          <p className="mt-1 text-[13px] text-[#6B7488]">Sign in with your administrator account to continue.</p>
          <div className="mt-6">
            <DemoSignInForm theme="admin" role="admin" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomerSignIn() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F5EF] px-4 py-10">
      <div className="flex flex-col items-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#727C58] text-[#F8F5EF]">
          <Soup className="h-5 w-5" />
        </span>
        <p className="mt-3 font-playfair text-[32px] leading-none text-[#242722]">
          CaterPro<span className="text-[#C77B58]">.</span>
        </p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-[#7a7d74]">Customer Portal</p>
      </div>

      <div className="mt-7 w-full max-w-md rounded-[28px] border border-[#E8E2D6] bg-white p-6 shadow-[0_24px_60px_rgba(36,39,34,0.08)] sm:p-8">
        <h1 className="font-playfair text-[36px] leading-[1.05] text-[#242722]">Welcome back.</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#7a7d74]">
          Sign in to explore menus, track your bookings and pay for completed events.
        </p>
        <div className="mt-6">
          <DemoSignInForm theme="customer" role="customer" />
        </div>
      </div>

      <Link href="/" className="mt-6 text-[13px] text-[#7a7d74] underline-offset-4 transition hover:text-[#242722] hover:underline">
        ← Back to CaterPro home
      </Link>
    </div>
  );
}

function ManagerSignIn() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F3ED] px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E6E2D6] bg-white shadow-[0_24px_60px_rgba(37,61,50,0.12)]">
        <div className="bg-[#253D32] px-6 py-7 text-[#F5F3ED] sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D69A62] text-[#253D32]">
              <ChefHat className="h-5 w-5" />
            </span>
            <div>
              <p className="font-manrope text-[16px] font-bold leading-none text-white">CaterPro</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D69A62]">
                Partner Studio
              </p>
            </div>
          </div>
          <h1 className="mt-7 font-manrope text-[27px] font-bold leading-tight text-white">Welcome back, chef.</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#B9C4BC]">
            Sign in to manage your packages, booking requests and upcoming events.
          </p>
        </div>
        <div className="px-6 py-6 sm:px-8 sm:py-7">
          <DemoSignInForm theme="manager" role="manager" />
          <Link
            href="/"
            className="mt-4 inline-block text-xs font-medium text-[#6f756e] underline-offset-4 transition hover:text-[#253D32] hover:underline"
          >
            ← Back to CaterPro home
          </Link>
        </div>
      </div>
    </div>
  );
}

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
    title: "mt-4 font-manrope text-[22px] font-bold text-[#253D32]",
    text: "mt-2 text-sm leading-relaxed text-[#6f756e]",
    primary: cn(MANAGER_STYLES.btnPrimary, "w-full py-3"),
    secondary: cn(MANAGER_STYLES.btnOutline, "w-full py-3"),
  },
} as const;

function AccessRestricted({ currentUser, role }: { currentUser: User; role: Role }) {
  const router = useRouter();
  const { logout } = useStore();
  const t = RESTRICTED_THEME[role];

  const handleLogout = () => {
    logout();
    toast.success("Signed out.");
  };

  return (
    <div className={cn("flex min-h-screen items-center justify-center px-4 py-10", t.bg)}>
      <div className={cn("w-full max-w-md text-center", t.card)} role="alert">
        <div className={t.icon}>
          <Lock className="h-5 w-5" />
        </div>
        <h1 className={t.title}>Access restricted</h1>
        <p className={t.text}>
          You are signed in as <span className="font-semibold">{currentUser.name}</span> (
          {ROLE_LABEL[currentUser.role]}). The {AREA_NAME[role]} is only available to {ROLE_LABEL[role]} accounts.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button type="button" onClick={() => router.push(ROLE_HOME[currentUser.role])} className={t.primary}>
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

export function RoleGate({ role, children }: { role: Role; children: ReactNode }) {
  const { hydrated, currentUser } = useStore();

  if (!hydrated) {
    return <GateLoader theme={role} label={`Checking your ${ROLE_LABEL[role].toLowerCase()} session…`} />;
  }

  if (!currentUser) {
    if (role === "admin") return <AdminSignIn />;
    if (role === "customer") return <CustomerSignIn />;
    return <ManagerSignIn />;
  }

  // Block cross-role access even when the URL is typed manually.
  if (currentUser.role !== role) {
    return <AccessRestricted currentUser={currentUser} role={role} />;
  }

  return <>{children}</>;
}
