"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Booking, PaymentMethod } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { Modal } from "../shared/Modal";
import { CUSTOMER_STYLES } from "../shared/styles";

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "Card", label: "Card" },
  { value: "bKash", label: "bKash" },
  { value: "Nagad", label: "Nagad" },
  { value: "Bank Transfer", label: "Bank Transfer" },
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
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    setSubmitting(true);
    const result = await payBooking(
      booking.id,
      method,
    );

    if (!result.ok) {
      setSubmitting(false);
      const message = result.error || "Could not initialize payment gateway.";
      setError(message);
      toast.error(message);
      return;
    }
    if (!result.data?.gatewayUrl) {
      setSubmitting(false);
      const message = "Could not initialize payment gateway.";
      setError(message);
      toast.error(message);
      return;
    }

    // Stay disabled until navigation completes to prevent a second gateway
    // session from being created by a duplicate click.
    toast.success("Redirecting to SSLCommerz gateway...");
    window.location.href = result.data.gatewayUrl;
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
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {method === "Card" ? (
        <div className="rounded-2xl border border-[#E8E2D6] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-[#5c5f57]">
          Card payment details will be entered on the SSLCommerz gateway.
        </div>
      ) : null}

      {method === "bKash" || method === "Nagad" ? (
        <div className="rounded-2xl border border-[#E8E2D6] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-[#5c5f57]">
          {method} payment will be processed on the SSLCommerz gateway.
        </div>
      ) : null}

      {method === "Bank Transfer" ? (
        <div className="rounded-2xl border border-[#E8E2D6] bg-white px-4 py-3.5 text-[13px] leading-relaxed text-[#5c5f57]">
          Bank transfer details are provided on the SSLCommerz gateway. Your booking is marked paid only after the
          gateway verifies the payment.
        </div>
      ) : null}

      <div className="flex items-center gap-2 text-[11.5px] text-[#8d9088]">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        Secure payment powered by SSLCommerz. You will be redirected to complete your transaction.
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
