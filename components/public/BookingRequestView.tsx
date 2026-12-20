"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CalendarDays, Lock, UserRound } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { CateringPackage, User } from "@/lib/types";
import { EVENT_TYPE_SUGGESTIONS } from "@/lib/dashboard-options";
import { ROLE_HOME, ROLE_LABEL } from "@/components/dashboard/shared/nav";
import { cn, formatMoney, formatNumber, isoDaysFromNow } from "@/lib/utils";
import { PublicLoading } from "./PublicStates";
import { PUBLIC_BTN, PUBLIC_STYLES, PUBLIC_WRAP } from "./styles";

const ERROR_INPUT = "border-[#C0392B] focus:border-[#C0392B] focus:ring-[#C0392B]/20";

interface FieldErrors {
  eventType?: string;
  eventDate?: string;
  location?: string;
  guestCount?: string;
  contactNumber?: string;
}

/**
 * Booking request screen (`/packages/[id]/book`).
 * Requests are stored through the local mock store and require a signed-in
 * customer account; the real session/API check replaces this in a later step.
 */
export function BookingRequestView({ id }: { id: string }) {
  const { state, hydrated, currentUser, loginAs, logout } = useStore();

  if (!hydrated) {
    return <PublicLoading label="Preparing your booking form…" />;
  }

  const pkg = state.packages.find((item) => item.id === id && item.status === "published");

  if (!pkg) {
    return (
      <div className={cn(PUBLIC_WRAP, "py-16")}>
        <div className="rounded-[18px] border border-dashed border-[#cfc7b4] bg-[#FBF8F2] px-6 py-14 text-center">
          <h1 className="font-playfair text-[clamp(28px,3.6vw,38px)] leading-tight text-[#0F3B3A]">
            This package isn&apos;t available for booking
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#6B726F]">
            It may have been unpublished or removed by the caterer. Browse our other verified packages to find the
            right menu for your event.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/packages" className={PUBLIC_BTN.primary}>
              Explore Catering Services
            </Link>
            <Link href="/" className={PUBLIC_BTN.outline}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const categoryName = state.categories.find((category) => category.id === pkg.categoryId)?.name ?? "Catering";

  if (!currentUser) {
    return (
      <CustomerGate
        title="Sign in to request this booking"
        description="Booking requests are linked to your CaterPro customer account so you can follow every status update and pay after your event is completed."
        primaryLabel="Continue as demo customer"
        onContinue={() => {
          const result = loginAs("customer");
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success(`Signed in as ${result.data?.name ?? "demo customer"}.`);
        }}
        secondary={{
          href: `/login?next=${encodeURIComponent(`/packages/${pkg.id}/book`)}`,
          label: "Sign in with email",
        }}
      />
    );
  }

  if (currentUser.role !== "customer") {
    return (
      <CustomerGate
        title="Customer account required"
        description={`You are signed in as ${currentUser.name} (${ROLE_LABEL[currentUser.role]}). Only customer accounts can submit booking requests — switch to the demo customer account to continue.`}
        primaryLabel="Switch to demo customer account"
        onContinue={() => {
          const result = loginAs("customer");
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success(`Signed in as ${result.data?.name ?? "demo customer"}.`);
        }}
        secondary={{ href: ROLE_HOME[currentUser.role], label: "Go to my dashboard" }}
        onSignOut={() => {
          logout();
          toast.success("Signed out.");
        }}
      />
    );
  }

  return <BookingForm key={pkg.id} pkg={pkg} categoryName={categoryName} user={currentUser} />;
}

interface CustomerGateProps {
  title: string;
  description: string;
  primaryLabel: string;
  onContinue: () => void;
  secondary?: { href: string; label: string };
  onSignOut?: () => void;
}

/** Friendly sign-in prompt shown before a customer can fill in the booking form. */
function CustomerGate({ title, description, primaryLabel, onContinue, secondary, onSignOut }: CustomerGateProps) {
  return (
    <div className={cn(PUBLIC_WRAP, "py-16")}>
      <div className="mx-auto max-w-lg rounded-[18px] border border-[#E6E1D6] bg-white p-7 text-center shadow-[0_2px_12px_rgba(15,59,58,0.06)] sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF3DC] text-[#9a5f0a]">
          <Lock aria-hidden="true" className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-playfair text-[clamp(28px,3.4vw,36px)] leading-tight text-[#0F3B3A]">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#6B726F]">{description}</p>

        <div className="mt-6 flex flex-col items-stretch gap-2.5">
          <button type="button" onClick={onContinue} className={cn(PUBLIC_BTN.accent, PUBLIC_BTN.block)}>
            <UserRound aria-hidden="true" className="h-4 w-4" />
            {primaryLabel}
          </button>
          {secondary ? (
            <Link href={secondary.href} className={cn(PUBLIC_BTN.outline, PUBLIC_BTN.block)}>
              {secondary.label}
            </Link>
          ) : null}
          {onSignOut ? (
            <button
              type="button"
              onClick={onSignOut}
              className="mt-1 text-sm font-medium text-[#6B726F] underline-offset-4 transition hover:text-[#0F3B3A] hover:underline"
            >
              Sign out
            </button>
          ) : null}
        </div>

        <p className={cn(PUBLIC_STYLES.note, "mt-6 text-left")}>
          Demo note: accounts and bookings are stored in your browser for now. Real sign-in and the booking API will
          replace this mock flow in a later step.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/packages" className="font-medium text-[#0F3B3A] underline-offset-4 hover:underline">
            ← Back to catering packages
          </Link>
        </p>
      </div>
    </div>
  );
}

/** Validates a Bangladeshi-style phone number while still accepting international formats. */
function isValidPhone(value: string) {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

function BookingForm({ pkg, categoryName, user }: { pkg: CateringPackage; categoryName: string; user: User }) {
  const router = useRouter();
  const { createBooking } = useStore();
  const fieldId = useId();

  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(pkg.minGuests));
  // `null` means "not edited yet": fall back to the signed-in customer's phone number.
  const [contactNumber, setContactNumber] = useState<string | null>(null);
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveContact = contactNumber ?? user.phone;
  const today = isoDaysFromNow(0);

  const guests = Number(guestCount);
  const guestsFinite = guestCount.trim() !== "" && Number.isFinite(guests);
  // Live guest validation mirrors the design: the message appears as soon as the value is out of range.
  const guestIssue = !guestCount.trim()
    ? "Enter the number of guests."
    : !guestsFinite
      ? "Enter a valid number of guests."
      : guests < pkg.minGuests
        ? `Minimum is ${pkg.minGuests} guests for this package.`
        : guests > pkg.maxGuests
          ? `This package accepts a maximum of ${pkg.maxGuests} guests.`
          : undefined;
  const estimate = guestsFinite && guests > 0 ? guests * pkg.pricePerPerson : 0;

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: FieldErrors = {};
    if (!eventType.trim()) nextErrors.eventType = "Choose the type of event you are planning.";
    if (!eventDate) {
      nextErrors.eventDate = "Choose an event date.";
    } else if (eventDate < today) {
      nextErrors.eventDate = "Please choose an event date from today onwards.";
    }
    if (!location.trim()) nextErrors.location = "Add the venue name and full address.";
    if (guestIssue) nextErrors.guestCount = guestIssue;
    if (!effectiveContact.trim()) {
      nextErrors.contactNumber = "Add a contact number for the day of the event.";
    } else if (!isValidPhone(effectiveContact)) {
      nextErrors.contactNumber = "Enter a valid contact number, for example 01XXX-XXXXXX.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const result = createBooking({
      packageId: pkg.id,
      eventType: eventType.trim(),
      eventDate,
      location: location.trim(),
      guestCount: guests,
      specialRequirements: specialRequirements.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    toast.success(result.message ?? "Booking request sent to the caterer.");
    if (result.data) {
      router.push(`/dashboard/customer/bookings/${result.data.id}`);
    } else {
      router.push("/dashboard/customer/bookings");
    }
  };

  return (
    <div className={cn(PUBLIC_WRAP, "pb-20 pt-7")}>
      <div className="grid items-start gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
        {/* Form column */}
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className={PUBLIC_STYLES.breadcrumb}>
            <Link href="/packages" className="transition hover:text-[#0F3B3A]">
              Catering Services
            </Link>{" "}
            /{" "}
            <Link href={`/packages/${pkg.id}`} className="transition hover:text-[#0F3B3A]">
              {pkg.title}
            </Link>{" "}
            / <span className="font-medium text-[#1C2321]">Book</span>
          </nav>
          <h1 className="mb-5 font-playfair text-[clamp(28px,3.6vw,40px)] leading-[1.15] text-[#0F3B3A]">
            Request your booking
          </h1>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid gap-5 rounded-[18px] border border-[#E6E1D6] bg-white p-[22px] shadow-[0_2px_12px_rgba(15,59,58,0.06)] sm:grid-cols-2 sm:p-8"
          >
            <h2 className="font-playfair text-[26px] leading-tight text-[#0F3B3A] sm:col-span-2">Event details</h2>

            {formError ? (
              <div className={cn(PUBLIC_STYLES.alertError, "sm:col-span-2")} role="alert">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            ) : null}

            {/* Event type */}
            <div>
              <label htmlFor={`${fieldId}-type`} className={PUBLIC_STYLES.label}>
                Event type
              </label>
              <select
                id={`${fieldId}-type`}
                value={eventType}
                onChange={(event) => {
                  setEventType(event.target.value);
                  clearError("eventType");
                }}
                aria-invalid={Boolean(errors.eventType)}
                aria-describedby={errors.eventType ? `${fieldId}-type-error` : undefined}
                className={cn(PUBLIC_STYLES.input, "appearance-none pr-8", errors.eventType && ERROR_INPUT)}
              >
                <option value="">Select event type</option>
                {EVENT_TYPE_SUGGESTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.eventType ? (
                <p id={`${fieldId}-type-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.eventType}
                </p>
              ) : null}
            </div>

            {/* Event date */}
            <div>
              <label htmlFor={`${fieldId}-date`} className={PUBLIC_STYLES.label}>
                Event date
              </label>
              <input
                id={`${fieldId}-date`}
                type="date"
                min={today}
                value={eventDate}
                onChange={(event) => {
                  setEventDate(event.target.value);
                  clearError("eventDate");
                }}
                aria-invalid={Boolean(errors.eventDate)}
                aria-describedby={errors.eventDate ? `${fieldId}-date-error` : undefined}
                className={cn(PUBLIC_STYLES.input, errors.eventDate && ERROR_INPUT)}
              />
              {errors.eventDate ? (
                <p id={`${fieldId}-date-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.eventDate}
                </p>
              ) : null}
            </div>

            {/* Location */}
            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-location`} className={PUBLIC_STYLES.label}>
                Event location
              </label>
              <input
                id={`${fieldId}-location`}
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  clearError("location");
                }}
                placeholder="Venue name and full address"
                autoComplete="street-address"
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? `${fieldId}-location-error` : undefined}
                className={cn(PUBLIC_STYLES.input, errors.location && ERROR_INPUT)}
              />
              {errors.location ? (
                <p id={`${fieldId}-location-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.location}
                </p>
              ) : null}
            </div>

            {/* Guests */}
            <div>
              <label htmlFor={`${fieldId}-guests`} className={PUBLIC_STYLES.label}>
                Number of guests
              </label>
              <input
                id={`${fieldId}-guests`}
                type="number"
                inputMode="numeric"
                min={pkg.minGuests}
                max={pkg.maxGuests}
                step={1}
                value={guestCount}
                onChange={(event) => setGuestCount(event.target.value)}
                aria-invalid={Boolean(guestIssue || errors.guestCount)}
                aria-describedby={`${fieldId}-guests-error`}
                className={cn(PUBLIC_STYLES.input, guestIssue && ERROR_INPUT)}
              />
              <p
                id={`${fieldId}-guests-error`}
                className={cn(guestIssue ? PUBLIC_STYLES.errorText : "text-xs text-[#6B726F]", "mt-1.5")}
              >
                {guestIssue ?? `This package welcomes ${pkg.minGuests} to ${pkg.maxGuests} guests.`}
              </p>
            </div>

            {/* Contact number */}
            <div>
              <label htmlFor={`${fieldId}-contact`} className={PUBLIC_STYLES.label}>
                Contact number
              </label>
              <input
                id={`${fieldId}-contact`}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01XXX-XXXXXX"
                value={effectiveContact}
                onChange={(event) => {
                  setContactNumber(event.target.value);
                  clearError("contactNumber");
                }}
                aria-invalid={Boolean(errors.contactNumber)}
                aria-describedby={errors.contactNumber ? `${fieldId}-contact-error` : undefined}
                className={cn(PUBLIC_STYLES.input, errors.contactNumber && ERROR_INPUT)}
              />
              {errors.contactNumber ? (
                <p id={`${fieldId}-contact-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.contactNumber}
                </p>
              ) : null}
            </div>

            {/* Special requirements */}
            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-notes`} className={PUBLIC_STYLES.label}>
                Special requirements{" "}
                <span className="text-xs font-normal text-[#6B726F]">(optional)</span>
              </label>
              <textarea
                id={`${fieldId}-notes`}
                value={specialRequirements}
                onChange={(event) => setSpecialRequirements(event.target.value)}
                placeholder="Allergies, spice level, seating plan or anything else the caterer should know"
                className={cn(PUBLIC_STYLES.textarea, "min-h-[130px]")}
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button type="submit" disabled={submitting} className={PUBLIC_BTN.accent}>
                <CalendarDays aria-hidden="true" className="h-4 w-4" />
                {submitting ? "Sending request…" : "Submit Booking Request"}
              </button>
              <p className="text-[13px] leading-relaxed text-[#6B726F]">
                Requesting as <span className="font-medium text-[#1C2321]">{user.name}</span>
              </p>
            </div>
          </form>
        </div>

        {/* Summary card */}
        <aside className="lg:sticky lg:top-[92px] lg:mt-[62px]" aria-label="Booking summary">
          <div className={cn(PUBLIC_STYLES.card, "p-6")}>
            <div className="mb-4 h-[140px] w-full overflow-hidden rounded-[14px] bg-[#EFEAE0]">
              {/* eslint-disable-next-line @next/next/no-img-element -- package covers may be custom URLs or data URLs from the store */}
              <img src={pkg.image} alt={pkg.title} className="h-full w-full object-cover" />
            </div>
            <span className="text-[13px] font-medium text-[#9a5f0a]">{categoryName}</span>
            <h2 className="mb-3 mt-0.5 font-playfair text-[24px] leading-tight text-[#0F3B3A]">{pkg.title}</h2>

            <div className="flex justify-between gap-3 py-1.5 text-sm">
              <span className="text-[#6B726F]">Price per person</span>
              <span className="font-medium text-[#1C2321]">{formatMoney(pkg.pricePerPerson)}</span>
            </div>
            <div className="flex justify-between gap-3 py-1.5 text-sm">
              <span className="text-[#6B726F]">Guests</span>
              <span className="font-medium text-[#1C2321]">
                {guestsFinite && guests > 0 ? formatNumber(guests) : "—"}
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-3 border-t-2 border-[#0F3B3A] pt-3.5">
              <span className="text-sm text-[#1C2321]">Estimated total</span>
              <span className="text-[28px] font-semibold leading-none text-[#0F3B3A]">
                {estimate > 0 ? formatMoney(estimate) : "—"}
              </span>
            </div>

            <p className={cn(PUBLIC_STYLES.note, "mt-4")}>
              Total = price per person × guests. The caterer will confirm your request. No advance payment is needed.
            </p>
            <p className="mt-3 text-center text-sm">
              <Link
                href={`/packages/${pkg.id}`}
                className="font-medium text-[#0F3B3A] underline-offset-4 transition hover:underline"
              >
                ← Back to package details
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
