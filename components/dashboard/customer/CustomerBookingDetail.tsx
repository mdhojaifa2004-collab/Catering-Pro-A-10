"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  ChefHat,
  Clock3,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  isAwaitingPayment,
  relativeDay,
} from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { BookingStepper } from "./BookingProgress";
import { PaymentModal } from "./PaymentModal";
import { CustomerPanel } from "./CustomerUi";
import { CUSTOMER_STYLES } from "../shared/styles";

/** Full customer view of a single booking, including the completion-gated payment action. */
export function CustomerBookingDetail({ id }: { id: string }) {
  const { state, currentUser, cancelBooking } = useStore();
  const userId = currentUser?.id ?? "";
  const [payOpen, setPayOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  // Ownership check: a customer can only open their own bookings.
  const booking = state.bookings.find((item) => item.id === id && item.customerId === userId) ?? null;

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <EmptyState
          theme="customer"
          icon={CalendarX2}
          tone="error"
          title="Booking not found"
          description="This booking does not exist or belongs to another account. Head back to your bookings to pick up where you left off."
          action={
            <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnAccentSm}>
              <ArrowLeft className="h-4 w-4" />
              Back to my bookings
            </Link>
          }
        />
      </div>
    );
  }

  const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
  const manager = state.managers.find((item) => item.id === booking.managerId) ?? null;
  const category = pkg ? state.categories.find((item) => item.id === pkg.categoryId) ?? null : null;
  const transaction =
    state.transactions.find((item) => item.id === booking.transactionId && item.status === "successful") ??
    state.transactions.find((item) => item.bookingId === booking.id && item.status === "successful") ??
    null;
  const latestAttempt =
    state.transactions
      .filter((item) => item.bookingId === booking.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null;

  const awaiting = isAwaitingPayment(booking);
  const closed = booking.status === "cancelled" || booking.status === "rejected";
  const paid = booking.paymentStatus === "paid";

  const confirmCancel = () => {
    const result = cancelBooking(booking.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Booking request cancelled.");
  };

  return (
    <div>
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#7a7d74] transition hover:text-[#242722]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to my bookings
      </Link>

      {/* Header */}
      <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#727C58]">
            Booking {booking.reference}
          </p>
          <h1 className="font-playfair text-[34px] font-normal leading-[1.05] text-[#242722] sm:text-[42px]">
            {pkg?.title ?? "Catering package"}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#7a7d74]">
            {booking.eventType} · {formatDate(booking.eventDate)} · {relativeDay(booking.eventDate)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <StatusBadge theme="customer" kind="booking" value={booking.status} />
            <StatusBadge theme="customer" kind="payment" value={booking.paymentStatus} />
            {category ? (
              <span className="rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-[11px] font-medium text-[#6f7269]">
                {category.name}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {booking.status === "pending" ? (
            <button type="button" className={CUSTOMER_STYLES.btnDangerSm} onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4" />
              Cancel request
            </button>
          ) : null}
          {awaiting ? (
            <button type="button" className={CUSTOMER_STYLES.btnAccent} onClick={() => setPayOpen(true)}>
              <Wallet className="h-4 w-4" />
              Pay {formatMoney(booking.totalAmount)}
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Progress */}
          <CustomerPanel title="Booking progress" subtitle="Every step from request to celebration.">
            <BookingStepper booking={booking} />
          </CustomerPanel>

          {/* Event details */}
          <CustomerPanel title="Event details" subtitle="What you shared with the catering team.">
            <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <DetailItem icon={CalendarDays} label="Event date" value={`${formatDate(booking.eventDate)} (${relativeDay(booking.eventDate)})`} />
              <DetailItem icon={UtensilsCrossed} label="Event type" value={booking.eventType} />
              <DetailItem icon={Users} label="Guests" value={`${booking.guestCount} guests`} />
              <DetailItem icon={Wallet} label="Price per guest" value={formatMoney(booking.pricePerPerson)} />
              <DetailItem icon={MapPin} label="Venue / area" value={booking.location} className="sm:col-span-2" />
              <DetailItem icon={Clock3} label="Requested on" value={formatDate(booking.createdAt)} />
              <DetailItem icon={Clock3} label="Last updated" value={formatDateTime(booking.updatedAt)} />
            </dl>
            <div className="mt-5 rounded-2xl bg-[#F8F5EF] px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8d9088]">Special requirements</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#4c4f47]">
                {booking.specialRequirements || "No special requirements were added for this event."}
              </p>
            </div>
          </CustomerPanel>

          {/* Catering partner */}
          <CustomerPanel title="Your catering partner" subtitle="The team bringing your event to life.">
            {manager ? (
              <div className="flex flex-col gap-5 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element -- business cover may be a custom URL from the mock store */}
                <img
                  src={manager.businessImage || "/images/site/chef-plating.jpg"}
                  alt={manager.businessName}
                  className="h-40 w-full shrink-0 rounded-2xl object-cover sm:h-[142px] sm:w-[210px]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-playfair text-[22px] leading-tight text-[#242722]">{manager.businessName}</h3>
                    <BadgeCheck className="h-4 w-4 text-[#727C58]" />
                  </div>
                  <p className="mt-1 text-[13px] text-[#7a7d74]">
                    {manager.name} · {manager.responseTime}
                  </p>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#6f7269]">{manager.businessDescription}</p>
                  <div className="mt-4 grid gap-x-5 gap-y-2 text-[12.5px] text-[#5c5f57] sm:grid-cols-2">
                    <span className="inline-flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#9a9d94]" />
                      {manager.contactNumber || manager.phone || "No phone on file"}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#9a9d94]" />
                      <span className="truncate">{manager.email}</span>
                    </span>
                    <span className="inline-flex items-center gap-2 sm:col-span-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9a9d94]" />
                      <span className="truncate">{manager.businessAddress}</span>
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-[12.5px] text-[#5c5f57]">
                    {manager.rating > 0 ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5 fill-[#D69A62] text-[#D69A62]" />
                        <span className="font-semibold text-[#242722]">{manager.rating.toFixed(1)}</span>
                        <span className="text-[#8d9088]">({manager.reviewCount} reviews)</span>
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1.5">
                      <ChefHat className="h-3.5 w-3.5 text-[#9a9d94]" />
                      Operating since {manager.since}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-[#7a7d74]">
                The catering partner for this booking is no longer listed, but your booking record is kept intact.
              </p>
            )}
          </CustomerPanel>
        </div>

        {/* Side rail: payment state */}
        <div className="space-y-6 lg:col-span-4">
          <CustomerPanel title="Payment">
            <div className="rounded-2xl bg-[#F8F5EF] px-4 py-4">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8d9088]">Total amount</p>
              <p className="mt-1 font-playfair text-[38px] leading-none text-[#242722]">
                {formatMoney(booking.totalAmount)}
              </p>
              <p className="mt-1.5 text-[12px] text-[#8d9088]">
                {booking.guestCount} guests × {formatMoney(booking.pricePerPerson)} per guest
              </p>
            </div>

            {paid ? (
              <div className="mt-4 rounded-2xl border border-[#cfe0c9] bg-[#F1F7EF] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4f7a4a] text-white">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#2f5a2b]">Paid in full</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#587355]">
                      Thank you! Your payment has been received and your receipt is ready.
                    </p>
                  </div>
                </div>

                <dl className="mt-4 space-y-2 border-t border-[#dbe8d6] pt-3.5 text-[12.5px]">
                  <ReceiptRow label="Transaction ID" value={transaction?.id ?? booking.transactionId ?? "—"} />
                  <ReceiptRow label="Method" value={transaction ? `${transaction.method}${transaction.cardLast4 ? ` •• ${transaction.cardLast4}` : ""}` : "—"} />
                  <ReceiptRow label="Paid on" value={transaction ? formatDate(transaction.date) : "—"} />
                  <ReceiptRow label="Amount" value={formatMoney(transaction?.amount ?? booking.totalAmount)} />
                </dl>
              </div>
            ) : awaiting ? (
              <div className="mt-4 rounded-2xl border border-[#e4c4b6] bg-[#C77B5814] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C77B58] text-white">
                    <Wallet className="h-[18px] w-[18px]" />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#7a3f24]">Payment now due</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#8a6452]">
                      Your event is complete. Complete the payment of {formatMoney(booking.totalAmount)} to close out
                      your booking.
                    </p>
                  </div>
                </div>
                {booking.paymentStatus === "failed" ? (
                  <p className="mt-3 rounded-xl bg-white/70 px-3 py-2 text-[12px] leading-relaxed text-[#8a4a35]">
                    Your last attempt was declined{latestAttempt ? ` (ref ${latestAttempt.id})` : ""}. No amount was
                    captured — you can safely try again.
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => setPayOpen(true)}
                  className={`${CUSTOMER_STYLES.btnAccent} mt-4 w-full`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Pay {formatMoney(booking.totalAmount)} now
                </button>
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-[#8d9088]">
                  <Lock className="h-3 w-3" />
                  Secure demo checkout — no real charge
                </p>
              </div>
            ) : closed ? (
              <div className="mt-4 rounded-2xl border border-[#E8E2D6] bg-white px-4 py-4">
                <p className="flex items-center gap-2 text-[13.5px] font-medium text-[#4c4f47]">
                  <XCircle className="h-4 w-4 shrink-0 text-[#9a9d94]" />
                  No payment is due
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7a7d74]">
                  This booking request was {booking.status}. Nothing was charged and you can explore other packages
                  whenever you are ready.
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#E8E2D6] bg-white px-4 py-4">
                <p className="flex items-center gap-2 text-[13.5px] font-medium text-[#4c4f47]">
                  <Lock className="h-4 w-4 shrink-0 text-[#727C58]" />
                  Payment unlocks after completion
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7a7d74]">
                  You will be able to pay {formatMoney(booking.totalAmount)} from this page once the caterer marks your
                  event as <span className="font-medium text-[#242722]">Completed</span>. Nothing is due today.
                </p>
              </div>
            )}

            {!paid && transaction && awaiting ? (
              <p className="mt-3 text-[11.5px] text-[#8d9088]">Receipt will appear here right after payment.</p>
            ) : null}
          </CustomerPanel>

          <div className="rounded-2xl border border-dashed border-[#DDD6C8] px-4 py-4">
            <p className="text-[12.5px] font-medium text-[#242722]">Need to change something?</p>
            <p className="mt-1 text-[12px] leading-relaxed text-[#7a7d74]">
              Contact your catering partner directly using the details on this page. Pending requests can be cancelled
              from here at any time.
            </p>
          </div>
        </div>
      </div>

      {/* Payment modal is only rendered for completed, unpaid bookings. */}
      {awaiting ? (
        <PaymentModal
          booking={booking}
          packageTitle={pkg?.title ?? "Catering package"}
          open={payOpen}
          onOpenChange={setPayOpen}
        />
      ) : null}

      <ConfirmDialog
        theme="customer"
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this booking request?"
        description={
          <>
            Your request <span className="font-semibold text-[#242722]">{booking.reference}</span> on{" "}
            {formatDate(booking.eventDate)} will be withdrawn. This can&apos;t be undone.
          </>
        }
        confirmLabel="Cancel request"
        cancelLabel="Keep booking"
        tone="danger"
        onConfirm={confirmCancel}
      />
    </div>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-3 ${className ?? ""}`}>
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8F5EF] text-[#727C58]">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <dt className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#8d9088]">{label}</dt>
        <dd className="mt-0.5 break-words text-[13.5px] font-medium text-[#242722]">{value}</dd>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-[#587355]">{label}</dt>
      <dd className="break-words text-right font-medium text-[#2f5a2b]">{value}</dd>
    </div>
  );
}
