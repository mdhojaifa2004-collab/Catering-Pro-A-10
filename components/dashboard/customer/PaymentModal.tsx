"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Booking, PaymentMethod } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { Modal } from "../shared/Modal";
import { CUSTOMER_STYLES } from "../shared/styles";

const METHODS: { value: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { value: "Card", label: "Card", icon: CreditCard },
  { value: "bKash", label: "bKash", icon: Smartphone },
  { value: "Nagad", label: "Nagad", icon: Smartphone },
  { value: "Bank Transfer", label: "Bank Transfer", icon: Landmark },
];

interface PaymentModalProps {
  booking: Booking;
  packageTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Payment is only reachable for completed events: the caller renders this
 * modal exclusively when `isAwaitingPayment(booking)` is true, and the store's
 * `payBooking` action enforces the same rule again before recording a payment.
 */
export function PaymentModal({ booking, packageTitle, open, onOpenChange }: PaymentModalProps) {
  return (
    <Modal
      theme="customer"
      open={open}
      onOpenChange={(next) => {
        if (!next) onOpenChange(false);
      }}
      title="Complete your payment"
      description={`${packageTitle} · Booking ${booking.reference}`}
      size="md"
    >
      {/* Radix unmounts dialog content on close, so the form remounts fresh each time. */}
      <PaymentForm booking={booking} onDone={() => onOpenChange(false)} />
    </Modal>
  );
}

function PaymentForm({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const { payBooking } = useStore();
  const [method, setMethod] = useState<PaymentMethod>("Card");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const digits = cardNumber.replace(/\D/g, "");

  const handleCardNumber = (value: string) => {
    const clean = value.replace(/\D/g, "").slice(0, 16);
    setCardNumber(clean.replace(/(\d{4})(?=\d)/g, "$1 "));
  };

  const handleExpiry = (value: string) => {
    const clean = value.replace(/\D/g, "").slice(0, 4);
    setExpiry(clean.length > 2 ? `${clean.slice(0, 2)}/${clean.slice(2)}` : clean);
  };

  const validate = (): string | null => {
    if (method === "Card") {
      if (cardName.trim().length < 3) return "Enter the cardholder name as it appears on the card.";
      if (digits.length !== 16) return "Enter a 16-digit card number.";
      const match = expiry.match(/^(\d{2})\/(\d{2})$/);
      if (!match) return "Enter the expiry date as MM/YY.";
      const month = Number(match[1]);
      if (month < 1 || month > 12) return "The expiry month must be between 01 and 12.";
      if (cvc.replace(/\D/g, "").length < 3) return "Enter the 3 or 4 digit security code.";
    }
    if (method === "bKash" || method === "Nagad") {
      if (!/^01\d{9}$/.test(mobileNumber)) return `Enter the 11-digit ${method} account number (starts with 01).`;
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    // The mock layer has no network call; this short pause shows the processing state.
    await new Promise((resolve) => setTimeout(resolve, 650));
    const result = payBooking(booking.id, method, simulateFailure, method === "Card" ? digits.slice(-4) : undefined);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      toast.error("Payment could not be completed.");
      return;
    }
    toast.success(result.message ?? "Payment successful. Your receipt is ready.");
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#242722] px-5 py-4 text-[#F8F5EF]">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#B9B6AC]">Total due</p>
          <p className="mt-1 font-playfair text-[32px] leading-none">{formatMoney(booking.totalAmount)}</p>
        </div>
        <p className="text-right text-[12px] leading-relaxed text-[#C9C6BC]">
          {booking.guestCount} guests × {formatMoney(booking.pricePerPerson)}
          <br />
          Event completed {booking.eventDate}
        </p>
      </div>

      {error ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#e4c4b6] bg-[#C77B5814] px-4 py-3 text-[13px] leading-relaxed text-[#8f3d26]" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div>
        <span className={CUSTOMER_STYLES.label}>Payment method</span>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {METHODS.map((option) => {
            const Icon = option.icon;
            const selected = method === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setMethod(option.value);
                  setError(null);
                }}
                aria-pressed={selected}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-[12px] font-medium transition",
                  selected
                    ? "border-[#C77B58] bg-[#C77B58]/10 text-[#242722] ring-2 ring-[#C77B58]/15"
                    : "border-[#E8E2D6] bg-white text-[#7a7d74] hover:border-[#d6cdbc] hover:text-[#242722]",
                )}
              >
                <Icon className={cn("h-[18px] w-[18px]", selected ? "text-[#C77B58]" : "text-[#9a9d94]")} />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {method === "Card" ? (
        <div className="space-y-4">
          <div>
            <label htmlFor="pay-card-name" className={CUSTOMER_STYLES.label}>
              Cardholder name
            </label>
            <input
              id="pay-card-name"
              value={cardName}
              onChange={(event) => setCardName(event.target.value)}
              className={CUSTOMER_STYLES.input}
              placeholder="Name on card"
              autoComplete="cc-name"
            />
          </div>
          <div>
            <label htmlFor="pay-card-number" className={CUSTOMER_STYLES.label}>
              Card number
            </label>
            <div className="relative">
              <CreditCard className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9d94]" />
              <input
                id="pay-card-number"
                value={cardNumber}
                onChange={(event) => handleCardNumber(event.target.value)}
                className={`${CUSTOMER_STYLES.input} pl-10 tracking-wide`}
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
                autoComplete="cc-number"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="pay-expiry" className={CUSTOMER_STYLES.label}>
                Expiry date
              </label>
              <input
                id="pay-expiry"
                value={expiry}
                onChange={(event) => handleExpiry(event.target.value)}
                className={CUSTOMER_STYLES.input}
                placeholder="MM/YY"
                inputMode="numeric"
                autoComplete="cc-exp"
              />
            </div>
            <div>
              <label htmlFor="pay-cvc" className={CUSTOMER_STYLES.label}>
                Security code
              </label>
              <input
                id="pay-cvc"
                value={cvc}
                onChange={(event) => setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))}
                className={CUSTOMER_STYLES.input}
                placeholder="CVC"
                inputMode="numeric"
                autoComplete="cc-csc"
              />
            </div>
          </div>
        </div>
      ) : null}

      {method === "bKash" || method === "Nagad" ? (
        <div>
          <label htmlFor="pay-mobile" className={CUSTOMER_STYLES.label}>
            {method} account number
          </label>
          <div className="relative">
            <Smartphone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9d94]" />
            <input
              id="pay-mobile"
              value={mobileNumber}
              onChange={(event) => setMobileNumber(event.target.value.replace(/\D/g, "").slice(0, 11))}
              className={`${CUSTOMER_STYLES.input} pl-10 tracking-wide`}
              placeholder="01XXXXXXXXX"
              inputMode="numeric"
            />
          </div>
          <p className="mt-1.5 text-[12px] text-[#8d9088]">
            In demo mode no USSD prompt is sent — the payment is recorded immediately after confirmation.
          </p>
        </div>
      ) : null}

      {method === "Bank Transfer" ? (
        <div className="rounded-2xl border border-[#E8E2D6] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-[#5c5f57]">
          Bank transfer details are emailed by the gateway in production. For this demo, confirming records the transfer as a successful payment
          right away.
        </div>
      ) : null}

      <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-dashed border-[#DDD6C8] bg-white/70 px-4 py-3">
        <input
          type="checkbox"
          checked={simulateFailure}
          onChange={(event) => setSimulateFailure(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#C77B58]"
        />
        <span className="text-[12.5px] leading-relaxed text-[#7a7d74]">
          <span className="font-medium text-[#242722]">Demo option:</span> simulate a declined payment to preview the error state.
        </span>
      </label>

      <div className="flex items-center gap-2 text-[11.5px] text-[#8d9088]">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        Demo checkout — no real charge is made and card details never leave your browser.
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E8E2D6] pt-4">
        <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={onDone} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className={CUSTOMER_STYLES.btnAccentSm} disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing…
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              Pay {formatMoney(booking.totalAmount)}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
