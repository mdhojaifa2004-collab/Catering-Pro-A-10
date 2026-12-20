"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarHeart,
  CalendarX2,
  Clock3,
  Eye,
  MapPin,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Booking } from "@/lib/types";
import { sortBookingsNewest } from "@/lib/dashboard";
import {
  cn,
  formatDate,
  formatMoney,
  isActiveEvent,
  isAwaitingPayment,
  relativeDay,
} from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { BookingProgressMini } from "@/components/dashboard/customer/BookingProgress";
import { PaymentModal } from "@/components/dashboard/customer/PaymentModal";
import { CustomerPageHeader } from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

type TabKey = "all" | "pending" | "confirmed" | "completed" | "closed";

export default function CustomerBookingsPage() {
  const { state, currentUser, cancelBooking } = useStore();
  const userId = currentUser?.id ?? "";
  const [tab, setTab] = useState<TabKey>("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const bookings = useMemo(
    () => sortBookingsNewest(state.bookings.filter((booking) => booking.customerId === userId)),
    [state.bookings, userId],
  );

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: "all", label: "All bookings", count: bookings.length },
    { key: "pending", label: "Pending", count: bookings.filter((booking) => booking.status === "pending").length },
    {
      key: "confirmed",
      label: "Confirmed",
      count: bookings.filter((booking) => isActiveEvent(booking.status)).length,
    },
    {
      key: "completed",
      label: "Completed",
      count: bookings.filter((booking) => booking.status === "completed").length,
    },
    {
      key: "closed",
      label: "Cancelled",
      count: bookings.filter((booking) => booking.status === "cancelled" || booking.status === "rejected").length,
    },
  ];

  const filtered = useMemo(() => {
    if (tab === "all") return bookings;
    if (tab === "closed") {
      return bookings.filter((booking) => booking.status === "cancelled" || booking.status === "rejected");
    }
    if (tab === "confirmed") return bookings.filter((booking) => isActiveEvent(booking.status));
    return bookings.filter((booking) => booking.status === tab);
  }, [bookings, tab]);

  const payingBooking = payingId ? bookings.find((booking) => booking.id === payingId) ?? null : null;
  const payingPackageTitle = payingBooking
    ? state.packages.find((pkg) => pkg.id === payingBooking.packageId)?.title ?? "Catering package"
    : "";

  const confirmCancel = () => {
    if (!cancelTarget) return;
    const result = cancelBooking(cancelTarget.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Booking request cancelled.");
    setCancelTarget(null);
  };

  return (
    <div>
      <CustomerPageHeader
        eyebrow="My bookings"
        title="Your celebrations, tracked."
        subtitle="Follow every request from the first message to the final course. Payment appears only once an event is completed."
        actions={
          <Link href="/dashboard/customer/packages" className={CUSTOMER_STYLES.btnAccentSm}>
            Explore packages
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* Tabs */}
      <div className="dash-scroll -mx-1 flex gap-1.5 overflow-x-auto rounded-full border border-[#E8E2D6] bg-white p-1.5 sm:inline-flex">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-pressed={active}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition",
                active ? "bg-[#242722] text-white" : "text-[#6f7269] hover:bg-[#F8F5EF] hover:text-[#242722]",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold leading-none",
                  active ? "bg-white/15 text-white" : "bg-[#EFEAE0] text-[#7a7d74]",
                )}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            theme="customer"
            icon={bookings.length === 0 ? CalendarHeart : CalendarX2}
            title={tab === "all" ? "No bookings yet" : "Nothing in this list"}
            description={
              tab === "all"
                ? "Explore curated menus and send your first booking request — it only takes a minute."
                : "When a booking reaches this stage it will appear here. Try another tab to see the rest of your events."
            }
            action={
              tab === "all" ? (
                <Link href="/dashboard/customer/packages" className={CUSTOMER_STYLES.btnAccentSm}>
                  Explore packages
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={() => setTab("all")}>
                  View all bookings
                </button>
              )
            }
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {filtered.map((booking) => {
            const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
            const manager = state.managers.find((item) => item.id === booking.managerId) ?? null;
            const awaiting = isAwaitingPayment(booking);
            const closed = booking.status === "cancelled" || booking.status === "rejected";
            return (
              <li key={booking.id} className="rounded-2xl border border-[#E8E2D6] bg-white">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element -- package covers may be custom URLs from the mock store */}
                  <img
                    src={pkg?.image ?? "/images/packages/grand-buffet.jpg"}
                    alt={pkg?.title ?? "Catering package"}
                    className="h-40 w-full shrink-0 rounded-xl object-cover sm:h-[122px] sm:w-[158px]"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#9a9d94]">
                          {booking.reference} · Requested {formatDate(booking.createdAt)}
                        </p>
                        <h2 className="mt-0.5 truncate font-playfair text-[24px] leading-tight text-[#242722]">
                          {pkg?.title ?? "Package removed"}
                        </h2>
                        <p className="mt-0.5 truncate text-[12.5px] text-[#7a7d74]">
                          {manager?.businessName ?? "Catering partner"}
                          {manager?.contactNumber ? ` · ${manager.contactNumber}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <StatusBadge theme="customer" kind="booking" value={booking.status} />
                        <StatusBadge theme="customer" kind="payment" value={booking.paymentStatus} />
                      </div>
                    </div>

                    <div className="mt-3 grid gap-x-5 gap-y-1.5 text-[12.5px] text-[#6f7269] sm:grid-cols-2">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#9a9d94]" />
                        {booking.eventType} · {formatDate(booking.eventDate)}
                        <span className="text-[#9a9d94]">({relativeDay(booking.eventDate)})</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 shrink-0 text-[#9a9d94]" />
                        {booking.guestCount} guests · {formatMoney(booking.pricePerPerson)} per guest
                      </span>
                      <span className="inline-flex items-center gap-1.5 sm:col-span-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9a9d94]" />
                        <span className="truncate">{booking.location}</span>
                      </span>
                    </div>

                    <div className="mt-4 max-w-xl">
                      <BookingProgressMini booking={booking} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE0] pt-4">
                      <div>
                        <p className="font-playfair text-[25px] leading-none text-[#242722]">
                          {formatMoney(booking.totalAmount)}
                        </p>
                        <p className="mt-1 text-[11.5px] text-[#8d9088]">
                          {awaiting
                            ? "Event completed — payment now due"
                            : booking.paymentStatus === "paid"
                              ? "Paid in full"
                              : closed
                                ? "No payment due"
                                : "Pay after the event is completed"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/dashboard/customer/bookings/${booking.id}`}
                          className={CUSTOMER_STYLES.btnOutlineSm}
                        >
                          <Eye className="h-4 w-4" />
                          View details
                        </Link>

                        {/* Pay is only ever offered for completed, unpaid events. */}
                        {awaiting ? (
                          <button
                            type="button"
                            onClick={() => setPayingId(booking.id)}
                            className={CUSTOMER_STYLES.btnAccentSm}
                          >
                            <Wallet className="h-4 w-4" />
                            Pay now
                          </button>
                        ) : null}

                        {booking.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className={CUSTOMER_STYLES.btnDangerSm}
                          >
                            <XCircle className="h-4 w-4" />
                            Cancel request
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Payment modal only mounts for an awaiting-payment booking. */}
      {payingBooking && isAwaitingPayment(payingBooking) ? (
        <PaymentModal
          booking={payingBooking}
          packageTitle={payingPackageTitle}
          open
          onOpenChange={(open) => {
            if (!open) setPayingId(null);
          }}
        />
      ) : null}

      <ConfirmDialog
        theme="customer"
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title="Cancel this booking request?"
        description={
          cancelTarget ? (
            <>
              Your request for <span className="font-semibold text-[#242722]">{cancelTarget.reference}</span> on{" "}
              {formatDate(cancelTarget.eventDate)} will be withdrawn. This can&apos;t be undone, but you can always
              send a new request later.
            </>
          ) : (
            ""
          )
        }
        confirmLabel="Cancel request"
        cancelLabel="Keep booking"
        tone="danger"
        onConfirm={confirmCancel}
      />

      {/* Small helper note for customers with failed payment attempts */}
      {bookings.some((booking) => isAwaitingPayment(booking) && booking.paymentStatus === "failed") ? (
        <p className="mt-5 flex items-start gap-2 text-[12.5px] leading-relaxed text-[#8a6452]">
          <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          A previous payment attempt was declined. No amount was captured — you can safely try again from the booking.
        </p>
      ) : null}
    </div>
  );
}
