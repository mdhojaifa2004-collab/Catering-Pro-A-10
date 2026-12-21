"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { ROLE_HOME } from "@/components/dashboard/shared/nav";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AuthRedirecting, AuthShell } from "./AuthShell";
import { PUBLIC_BTN, PUBLIC_STYLES } from "./styles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ERROR_INPUT = "border-[#C0392B] focus:border-[#C0392B] focus:ring-[#C0392B]/20";
const AVATAR_TYPES = ["image/jpeg", "image/png"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const FIELD = "grid gap-1.5";
const LABEL = "text-sm font-medium text-[#1C2321]";

interface RegisterErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

/** Reads an image file, centre-crops it to a small square and returns a compact data URL. */
function readAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("We couldn't read that image. Please try another file."));
    reader.onload = () => {
      const source = typeof reader.result === "string" ? reader.result : "";
      if (!source) {
        reject(new Error("We couldn't read that image. Please try another file."));
        return;
      }
      const image = new Image();
      image.onerror = () => reject(new Error("We couldn't open that image. Please choose a different JPG or PNG."));
      image.onload = () => {
        try {
          const size = 200;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext("2d");
          if (!context) {
            resolve(source);
            return;
          }
          // Centre-crop to a square before drawing so the round avatar is never stretched.
          const edge = Math.min(image.naturalWidth, image.naturalHeight);
          const sx = (image.naturalWidth - edge) / 2;
          const sy = (image.naturalHeight - edge) / 2;
          context.drawImage(image, sx, sy, edge, edge, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        } catch {
          resolve(source);
        }
      };
      image.src = source;
    };
    reader.readAsDataURL(file);
  });
}

/** Live password feedback mirroring the design's inline helper text. */
function passwordFeedback(password: string): { message: string; ok: boolean } | null {
  if (!password) return null;
  if (password.length < 8) return { message: "Password must be at least 8 characters.", ok: false };
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) return { message: "Strong password", ok: true };
  return { message: "Good password — add a number to make it stronger.", ok: true };
}

/** Split-screen account creation screen (`/register`) matching the public Figma design. */
export function RegisterView({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const fieldId = useId();
  const session = useSession();
  const hydrated = !session.isPending;
  const currentUser = session.data?.user as any;

  const [avatar, setAvatar] = useState("");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const safeNext = nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : undefined;
  const loginHref = safeNext ? `/login?next=${encodeURIComponent(safeNext)}` : "/login";
  const destination = currentUser
    ? safeNext && currentUser.role === "customer"
      ? safeNext
      : ROLE_HOME[currentUser.role as Role]
    : null;

  useEffect(() => {
    if (hydrated && destination) router.replace(destination);
  }, [hydrated, destination, router]);

  if (hydrated && destination) return <AuthRedirecting />;

  const clearError = (field: keyof RegisterErrors) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset the input so choosing the same file again still fires `change`.
    event.target.value = "";
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      setAvatarError("Choose a JPG or PNG image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Image must be 2 MB or smaller.");
      return;
    }
    setAvatarError(null);
    try {
      setAvatar(await readAvatar(file));
    } catch (error) {
      setAvatar("");
      setAvatarError(error instanceof Error ? error.message : "We couldn't read that image. Please try another file.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const phoneDigits = trimmedPhone.replace(/[^\d]/g, "");

    const nextErrors: RegisterErrors = {};
    if (!trimmedName) nextErrors.name = "Enter your full name.";
    else if (trimmedName.length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (!trimmedEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(trimmedEmail)) nextErrors.email = "Enter a valid email address.";
    if (!trimmedPhone) nextErrors.phone = "Enter your phone number.";
    else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      nextErrors.phone = "Enter a valid phone number, for example 01XXX-XXXXXX.";
    }
    if (!password) nextErrors.password = "Choose a password.";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (!confirmPassword) nextErrors.confirmPassword = "Confirm your password.";
    else if (confirmPassword !== password) nextErrors.confirmPassword = "Passwords do not match.";
    if (!agreed) nextErrors.terms = "Please accept the Terms and Privacy Policy to continue.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const { data, error } = await authClient.signUp.email({
      email: trimmedEmail,
      password,
      name: trimmedName,
    });

    if (error) {
      const errMessage = (error as any)?.message || "Registration failed";
      if (/email/i.test(errMessage)) setErrors({ email: errMessage });
      else setFormError(errMessage);
      return;
    }

    toast.success("Welcome to CaterPro! Your account has been created.");
    // Registering signs the new customer in, so the redirect effect opens their dashboard.
  };

  // Live feedback appears as soon as the visitor types, as shown in the design.
  const strength = passwordFeedback(password);
  const passwordError = errors.password ?? (strength && !strength.ok ? strength.message : undefined);
  const passwordGood = strength?.ok ? strength.message : undefined;

  const confirmMismatch = confirmPassword !== "" && confirmPassword !== password;
  const confirmError = errors.confirmPassword ?? (confirmMismatch ? "Passwords do not match." : undefined);
  const confirmGood = !confirmError && confirmPassword !== "" && confirmPassword === password ? "Passwords match." : undefined;

  const passwordHintId = `${fieldId}-password-hint`;
  const confirmHintId = `${fieldId}-confirm-hint`;
  const passwordDescribedBy = passwordError || passwordGood ? passwordHintId : undefined;
  const confirmDescribedBy = confirmError || confirmGood ? confirmHintId : undefined;

  return (
    <AuthShell
      image="/images/site/hero-food.jpg"
      headline="Book trusted caterers in a few minutes."
      copy="One account to explore packages, send booking requests and review your events."
      caption="Photo: freshly prepared event platter"
    >
      <form onSubmit={handleSubmit} noValidate className="grid w-full max-w-[420px] gap-4">
        <div>
          <h1 className="font-playfair text-[32px] leading-tight text-[#0F3B3A]">Create your account</h1>
          <p className="mt-2 text-[15px] text-[#6B726F]">It takes less than a minute.</p>
        </div>

        {formError ? (
          <div className={PUBLIC_STYLES.alertError} role="alert">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        ) : null}

        {/* Optional profile photo upload */}
        <div>
          <div className="flex items-center gap-3.5 rounded-[10px] border border-dashed border-[#cfc7b4] bg-[#FBF8F2] p-3">
            <label
              htmlFor={`${fieldId}-avatar`}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5"
            >
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element -- local data URL preview of the chosen file
                <img
                  src={avatar}
                  alt="Profile image preview"
                  className="h-[52px] w-[52px] shrink-0 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[#FFF3DC] text-xl leading-none text-[#9a5f0a]"
                >
                  +
                </span>
              )}
              <span className="min-w-0">
                <span className="block text-sm font-medium text-[#1C2321]">Profile image</span>
                <span className="block text-xs text-[#6B726F]">
                  {avatar ? "Click to choose a different photo" : "JPG or PNG, up to 2 MB"}
                </span>
              </span>
            </label>
            <input
              id={`${fieldId}-avatar`}
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={handleAvatarChange}
            />
            {avatar ? (
              <button
                type="button"
                onClick={() => {
                  setAvatar("");
                  setAvatarError(null);
                }}
                className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-[#0F3B3A] underline-offset-2 transition hover:bg-white hover:underline"
              >
                Remove
              </button>
            ) : null}
          </div>
          {avatarError ? <p className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>{avatarError}</p> : null}
        </div>

        <div className={FIELD}>
          <label htmlFor={`${fieldId}-name`} className={LABEL}>
            Full name
          </label>
          <input
            id={`${fieldId}-name`}
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${fieldId}-name-error` : undefined}
            className={cn(PUBLIC_STYLES.input, errors.name && ERROR_INPUT)}
          />
          {errors.name ? (
            <p id={`${fieldId}-name-error`} className={PUBLIC_STYLES.errorText}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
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
            <label htmlFor={`${fieldId}-phone`} className={LABEL}>
              Phone
            </label>
            <input
              id={`${fieldId}-phone`}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01XXX-XXXXXX"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearError("phone");
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${fieldId}-phone-error` : undefined}
              className={cn(PUBLIC_STYLES.input, errors.phone && ERROR_INPUT)}
            />
            {errors.phone ? (
              <p id={`${fieldId}-phone-error`} className={PUBLIC_STYLES.errorText}>
                {errors.phone}
              </p>
            ) : null}
          </div>
        </div>

        <div className={FIELD}>
          <label htmlFor={`${fieldId}-password`} className={LABEL}>
            Password
          </label>
          <div className="relative">
            <input
              id={`${fieldId}-password`}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
                clearError("confirmPassword");
              }}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordDescribedBy}
              className={cn(PUBLIC_STYLES.input, "pr-16", passwordError && ERROR_INPUT)}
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
          {passwordError || passwordGood ? (
            <p
              id={passwordHintId}
              className={cn("text-xs font-normal", passwordError ? "text-[#C0392B]" : "text-[#2E8B57]")}
            >
              {passwordError ?? passwordGood}
            </p>
          ) : null}
        </div>

        <div className={FIELD}>
          <label htmlFor={`${fieldId}-confirm`} className={LABEL}>
            Confirm password
          </label>
          <div className="relative">
            <input
              id={`${fieldId}-confirm`}
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearError("confirmPassword");
              }}
              aria-invalid={Boolean(confirmError)}
              aria-describedby={confirmDescribedBy}
              className={cn(PUBLIC_STYLES.input, "pr-16", confirmError && ERROR_INPUT)}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((previous) => !previous)}
              aria-label={showConfirm ? "Hide password confirmation" : "Show password confirmation"}
              aria-pressed={showConfirm}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1.5 text-[13px] font-medium text-[#0F3B3A] transition hover:bg-[#FBF8F2]"
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>
          {confirmError || confirmGood ? (
            <p
              id={confirmHintId}
              className={cn("text-xs font-normal", confirmError ? "text-[#C0392B]" : "text-[#2E8B57]")}
            >
              {confirmError ?? confirmGood}
            </p>
          ) : null}
        </div>

        <div className={FIELD}>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm font-normal leading-relaxed text-[#46504d]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => {
                setAgreed(event.target.checked);
                clearError("terms");
              }}
              aria-invalid={Boolean(errors.terms)}
              aria-describedby={errors.terms ? `${fieldId}-terms-error` : undefined}
              className="mt-1 h-4 w-4 shrink-0 accent-[#0F3B3A]"
            />
            <span>
              I agree to the <span className="font-medium text-[#1C2321]">Terms and Conditions</span> and{" "}
              <span className="font-medium text-[#1C2321]">Privacy Policy</span>.
            </span>
          </label>
          {errors.terms ? (
            <p id={`${fieldId}-terms-error`} className={PUBLIC_STYLES.errorText}>
              {errors.terms}
            </p>
          ) : null}
        </div>

        <p className="rounded-lg bg-[#FFF3DC] px-3 py-2 text-xs leading-relaxed text-[#6B726F]">
          Your account will be created as a Customer.
        </p>

        <button type="submit" className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.block)}>
          Create Account
        </button>

        <div className="flex items-center gap-3 text-[13px] text-[#6B726F]" aria-hidden="true">
          <span className="h-px flex-1 bg-[#E6E1D6]" />
          or
          <span className="h-px flex-1 bg-[#E6E1D6]" />
        </div>

        <button
          type="button"
          onClick={() =>
            toast.info("Google sign-up is not connected yet. Create an account with your email instead.")
          }
          className={cn(PUBLIC_BTN.google, PUBLIC_BTN.block)}
        >
          <span aria-hidden="true" className="font-bold text-[#4285F4]">
            G
          </span>
          Sign up with Google
        </button>

        <p className="text-center text-sm text-[#6B726F]">
          Already have an account?{" "}
          <Link href={loginHref} className="font-semibold text-[#0F3B3A] underline-offset-4 transition hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
