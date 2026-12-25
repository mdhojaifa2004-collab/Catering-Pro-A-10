"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { destinationForUser, resolveAccountStatus } from "@/lib/auth-user";
import { cn } from "@/lib/utils";
import { AuthRedirecting, AuthShell } from "./AuthShell";
import { PUBLIC_BTN, PUBLIC_STYLES } from "./styles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_KEY = "caterpro-remembered-email";
const ERROR_INPUT = "border-[#C0392B] focus:border-[#C0392B] focus:ring-[#C0392B]/20";
const FIELD = "grid gap-1.5";
const LABEL = "text-sm font-medium text-[#1C2321]";

interface LoginErrors {
  email?: string;
  password?: string;
}

/** Split-screen sign-in screen (`/login`) matching the public Figma design. */
export function LoginView({ nextPath, oauthError }: { nextPath?: string; oauthError?: boolean }) {
  const router = useRouter();
  const fieldId = useId();
  const session = useSession();
  const hydrated = !session.isPending;
  const currentUser = session.data?.user;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(
    oauthError ? "Google sign-in couldn't be completed. Please try again or use your email and password." : null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Prefill the email saved by an earlier "Remember me" login. Reading after mount
  // keeps the server-rendered markup identical to the first client render.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the saved email after mount
        setEmail((previous) => (previous || saved));
      }
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }, []);

  const safeNext = nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : undefined;
  const registerHref = safeNext ? `/register?next=${encodeURIComponent(safeNext)}` : "/register";
  const destination = currentUser ? destinationForUser(currentUser, safeNext) : null;

  useEffect(() => {
    if (hydrated && destination) router.replace(destination);
  }, [hydrated, destination, router]);

  if (hydrated && destination) return <AuthRedirecting />;

  const clearError = (field: keyof LoginErrors) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    const nextErrors: LoginErrors = {};
    if (!trimmedEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(trimmedEmail)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
        rememberMe: remember,
      });

      if (error) {
        setFormError(error.message || "Failed to login");
        return;
      }

      try {
        if (remember) window.localStorage.setItem(REMEMBER_KEY, trimmedEmail.toLowerCase());
        else window.localStorage.removeItem(REMEMBER_KEY);
      } catch {
        // Remembering the email is a convenience only.
      }

      // Pull the fresh session so a valid role (or the customer default) is known
      // before leaving the login page.
      const sessionResult = await authClient.getSession();
      const user = data?.user ?? sessionResult?.data?.user;
      if (user && resolveAccountStatus(user) !== "active") {
        await authClient.signOut().catch(() => undefined);
        setFormError(
          user.status === "pending"
            ? "Your manager account is pending admin approval. You can sign in once an admin approves it."
            : "Your account has been deactivated. Please contact support.",
        );
        return;
      }
      toast.success("Successfully logged in!");
      await session.refetch().catch(() => undefined);
      router.replace(destinationForUser(user ?? { role: "customer" }, safeNext));
    } catch {
      setFormError("We couldn't log you in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
        errorCallbackURL: "/login?error=google",
      });
      if (error) {
        setFormError(
          error.message || "Google sign-in couldn't be completed. Please try again or use your email and password.",
        );
        setGoogleLoading(false);
      }
    } catch {
      setFormError("We couldn't start Google sign-in. Please check your connection and try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      image="/images/site/event-hall.jpg"
      headline="Good food makes every event easier to plan."
      copy="Log in to track your bookings and pay after your event is completed."
      caption="Photo: plated wedding dinner"
    >
      <form onSubmit={handleSubmit} noValidate className="grid w-full max-w-[420px] gap-4">
        <div>
          <h1 className="font-playfair text-[32px] leading-tight text-[#0F3B3A]">Welcome back</h1>
          <p className="mt-2 text-[15px] text-[#6B726F]">Log in to your CaterPro account.</p>
        </div>

        {formError ? (
          <div className={PUBLIC_STYLES.alertError} role="alert">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        ) : null}

        <div className={FIELD}>
          <label htmlFor={`${fieldId}-email`} className={LABEL}>
            Email
          </label>
          <input
            id={`${fieldId}-email`}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${fieldId}-email-error` : undefined}
            className={cn(PUBLIC_STYLES.input, errors.email && ERROR_INPUT)}
          />
          {errors.email ? (
            <p id={`${fieldId}-email-error`} className={PUBLIC_STYLES.errorText}>
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className={FIELD}>
          <label htmlFor={`${fieldId}-password`} className={LABEL}>
            Password
          </label>
          <div className="relative">
            <input
              id={`${fieldId}-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? `${fieldId}-password-error` : undefined}
              className={cn(PUBLIC_STYLES.input, "pr-16", errors.password && ERROR_INPUT)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1.5 text-[13px] font-medium text-[#0F3B3A] transition hover:bg-[#FBF8F2]"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password ? (
            <p id={`${fieldId}-password-error`} className={PUBLIC_STYLES.errorText}>
              {errors.password}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2.5 font-normal text-[#46504d]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 accent-[#0F3B3A]"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => toast.info("Password reset is not connected yet. Use your registered email and password.")}
            className="font-medium text-[#9a5f0a] underline-offset-4 transition hover:underline"
          >
            Forgot password?
          </button>
        </div>

        <button type="submit" disabled={submitting} className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.block, submitting && "opacity-70")}>
          {submitting ? "Logging in…" : "Login"}
        </button>

        <Link href={registerHref} className={cn(PUBLIC_BTN.secondary, PUBLIC_BTN.block)}>
          Create an account
        </Link>

        <div className="flex items-center gap-3 text-[13px] text-[#6B726F]" aria-hidden="true">
          <span className="h-px flex-1 bg-[#E6E1D6]" />
          or
          <span className="h-px flex-1 bg-[#E6E1D6]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className={cn(PUBLIC_BTN.google, PUBLIC_BTN.block, googleLoading && "opacity-70")}
        >
          <span aria-hidden="true" className="font-bold text-[#4285F4]">
            G
          </span>
          {googleLoading ? "Connecting to Google…" : "Continue with Google"}
        </button>

        <p className="text-center text-sm text-[#6B726F]">
          New to CaterPro?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-[#0F3B3A] underline-offset-4 transition hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
