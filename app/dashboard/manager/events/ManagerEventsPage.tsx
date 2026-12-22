"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Eye,
  HandCoins,
  Info,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Booking, BookingStatus } from "@/lib/types";
import { dateParts, sortBookingsNewest } from "@/lib/dashboard";
import {
  cn,
  formatDate,
  formatMoney,
  isAwaitingPayment,
  nextEventLabel,
  nextEventStatus,
  relativeDay,
} from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { ManagerPageHeader, ManagerSummaryTile } from "@/components/dashboard/manager/ManagerUi";
import { ManagerBookingModal } from "@/components/dashboard/manager/ManagerBookingModal";
import { MANAGER_STYLES } from "@/components/dashboard/shared/styles";

type TabKey = "all" | "confirmed" | "preparation" | "in_progress" | "completed";

const EVENT_TABS: { key: TabKey; label: string; statuses: BookingStatus[] }[] = [
  {
    key: "all",
    label: "All Events",
    statuses: ["confirmed", "preparation", "in_progress", "completed", "pending", "rejected", "cancelled"],
  },
  { key: "confirmed", label: "Confirmed", statuses: ["confirmed"] },
  { key: "preparation", label: "Preparation", statuses: ["preparation"] },
  { key: "in_progress", label: "In Progress", statuses: ["in_progress"] },
  { key: "completed", label: "Completed", statuses: ["completed"] },
];

function sortEvents(bookings: Booking[]) {
  const rank = (booking: Booking) => {
    if (booking.status === "confirmed" || booking.status === "preparation" || booking.status === "in_progress") {
      return 0;
    }
    if (booking.status === "completed") return 1;
    return 2;
  };
  return [...bookings].sort((a, b) => {
    const rankDiff = rank(a) - rank(b);
    if (rankDiff !== 0) return rankDiff;
    if (rank(a) === 0) return a.eventDate.localeCompare(b.eventDate);
    return b.eventDate.localeCompare(a.eventDate) || b.id.localeCompare(a.id);
  });
}

export default function ManagerEventsPage() {
  const { state, currentManager, advanceEventStage } = useStore();
  const managerId = currentManager?.id ?? "";

  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [advanceTarget, setAdvanceTarget] = useState<Booking | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);

  const bookings = useMemo(
    () => sortBookingsNewest(state.bookings.filter((booking) => booking.managerId === managerId)),
    [state.bookings, managerId],
  );

  const counts = useMemo(() => {
    const map: Record<TabKey, number> = {
      all: bookings.length,
      confirmed: 0,
      preparation: 0,
      in_progress: 0,
      completed: 0,
    };
    for (const booking of bookings) {
      if (
        booking.status === "confirmed" ||
        booking.status === "preparation" ||
        booking.status === "in_progress" ||
        booking.status === "completed"
      ) {
        map[booking.status] += 1;
      }
    }
    return map;
  }, [bookings]);

  const activeTab = EVENT_TABS.find((item) => item.key === tab) ?? EVENT_TABS[0];

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const base = bookings.filter((booking) => activeTab.statuses.includes(booking.status));
    return sortEvents(base).filter((booking) => {
      if (!term) return true;
      const customer = state.users.find((user) => user.id === booking.customerId);
      const pkg = state.packages.find((item) => item.id === booking.packageId);
      return (
        booking.reference.toLowerCase().includes(term) ||
        booking.eventType.toLowerCase().includes(term) ||
        booking.location.toLowerCase().includes(term) ||
        (customer?.name ?? "").toLowerCase().includes(term) ||
        (pkg?.title ?? "").toLowerCase().includes(term)
      );
    });
  }, [activeTab, bookings, state.users, state.packages, query]);

  const awaitingCount = bookings.filter(isAwaitingPayment).length;
  const upcomingCount = bookings.filter((booking) =>
    ["confirmed", "preparation", "in_progress"].includes(booking.status),
  ).length;

  const handleAdvance = async () => {
    if (!advanceTarget) return;
    const result = await advanceEventStage(advanceTarget.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Event stage updated.");
    setAdvanceTarget(null);
  };

  const advanceLabel = advanceTarget ? nextEventLabel(advanceTarget.status) : null;
  const advanceNext = advanceTarget ? nextEventStatus(advanceTarget.status) : null;

  return (
    <div>
      <ManagerPageHeader
        title="Events"
        subtitle="Move accepted events through preparation, service and completion. Payment status is always recorded automatically."
        actions={
          <Link href="/dashboard/manager/payments" className={MANAGER_STYLES.btnOutlineSm}>
            <HandCoins className="h-4 w-4" />
            Payments &amp; revenue
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ManagerSummaryTile label="Active events" value={String(upcomingCount)} hint="Confirmed, preparing or in progress" />
        <ManagerSummaryTile label="Completed events" value={String(counts.completed)} hint="Delivered to customers" />
        <ManagerSummaryTile
          label="Awaiting payment"
          value={String(awaitingCount)}
          hint="Completed, customer has not paid yet"
        />
        <ManagerSummaryTile
          label="Settled completed events"
          value={String(Math.max(0, counts.completed - awaitingCount))}
          hint="Paid or refunded"
        />
      </div>

      {/* Tabs */}
      <div className="dash-scroll -mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {EVENT_TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-pressed={active}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold transition",
                active
                  ? "border-[#253D32] bg-[#253D32] text-white"
                  : "border-[#E6E2D6] bg-white text-[#6f756e] hover:border-[#cfc7b7] hover:text-[#253D32]",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none",
                  active ? "bg-[#D69A62] text-[#253D32]" : "bg-[#F1EEE6] text-[#6f756e]",
                )}
              >
                {counts[item.key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative mt-4 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa09a]" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search event, customer, reference or venue…"
          aria-label="Search events"
          className={`${MANAGER_STYLES.input} pl-10`}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            theme="manager"
            icon={tab === "completed" ? CheckCircle2 : CalendarClock}
            title={
              bookings.length === 0
                ? "No events yet"
                : query.trim()
                  ? "No events match your search"
                  : tab === "all"
                    ? "Nothing scheduled yet"
                    : `No ${activeTab.label.toLowerCase()} events`
            }
            description={
              bookings.length === 0
                ? "Accept a pending booking request and it will appear here so you can track it from confirmation through to completion."
                : query.trim()
                  ? "Try a different customer, package or reference — or clear the search."
                  : tab === "all"
                    ? "Accepted events will show up here. Review your pending booking requests to get started."
                    : `When an event reaches the ${activeTab.label} stage it will appear in this tab.`
            }
            action={
              query.trim() ? (
                <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={() => setQuery("")}>
                  Clear search
                </button>
              ) : bookings.length === 0 ? (
                <Link href="/dashboard/manager/bookings" className={MANAGER_STYLES.btnPrimarySm}>
                  Review booking requests
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : undefined
            }
          />
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {filtered.map((booking) => {
            const customer = state.users.find((user) => user.id === booking.customerId) ?? null;
            const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
            const parts = dateParts(booking.eventDate);
            const nextLabel = nextEventLabel(booking.status);
            const awaiting = isAwaitingPayment(booking);
            const paid = booking.paymentStatus === "paid";
            const closed = booking.status === "rejected" || booking.status === "cancelled" || booking.status === "pending";
            const transaction =
              state.transactions.find((item) => item.bookingId === booking.id && item.status === "successful") ?? null;

            return (
              <li
                key={booking.id}
                className="rounded-[14px] border border-[#E6E2D6] bg-white shadow-[0_1px_3px_rgba(37,61,50,0.06)]"
              >
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                  {/* Date tile */}
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-center">
                    <span
                      className={cn(
                        "flex h-[64px] w-[60px] flex-col items-center justify-center rounded-xl border",
                        booking.status === "completed"
                          ? "border-[#cfe0c9] bg-[#F1F7EF] text-[#1F6B43]"
                          : "border-[#E6E2D6] bg-[#253D32] text-white",
                      )}
                    >
                      <span className="font-manrope text-[23px] font-bold leading-none">{parts.day}</span>
                      <span
                        className={cn(
                          "mt-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
                          booking.status === "completed" ? "text-[#1F6B43]" : "text-[#D69A62]",
                        )}
                      >
                        {parts.month}
                      </span>
                    </span>
                    <span className="text-[11.5px] font-medium text-[#6f756e] sm:text-center">
                      {relativeDay(booking.eventDate)}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8a8f88]">
                          {booking.reference} · {booking.eventType}
                        </p>
                        <h2 className="mt-0.5 truncate font-manrope text-[17px] font-bold leading-snug text-[#253D32]">
                          {pkg?.title ?? "Package removed"}
                        </h2>
                        <p className="mt-0.5 truncate text-[12.5px] text-[#6f756e]">
                          {customer?.name ?? "Unknown customer"}
                          {customer?.phone ? ` · ${customer.phone}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <StatusBadge theme="manager" kind="booking" value={booking.status} />
                        <StatusBadge theme="manager" kind="payment" value={booking.paymentStatus} />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-[#5c625b]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-[#9aa09a]" />
                        {formatDate(booking.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#9aa09a]" />
                        {booking.guestCount} guests
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#9aa09a]" />
                        <span className="max-w-[220px] truncate">{booking.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-[#9aa09a]" />
                        <span className="font-semibold text-[#253D32]">{formatMoney(booking.totalAmount)}</span>
                      </span>
                    </div>

                    {/* Payment explanation — read-only, never a manual "mark paid" control */}
                    {booking.status === "completed" ? (
                      awaiting ? (
                        <div className="mt-3.5 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#f0dcc0] bg-[#FBF0E2] px-3.5 py-3">
                          <div className="flex items-start gap-2.5">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9a5f0a]" />
                            <p className="text-[12px] leading-relaxed text-[#7a5a2a]">
                              <span className="font-semibold text-[#6e4a16]">Awaiting payment from the customer.</span>{" "}
                              They settle {formatMoney(booking.totalAmount)} from their own dashboard. Payment status is
                              updated by the platform and cannot be marked paid manually.
                            </p>
                          </div>
                        </div>
                      ) : paid ? (
                        <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#cfe0c9] bg-[#F1F7EF] px-3.5 py-3">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6B43]" />
                          <p className="text-[12px] leading-relaxed text-[#42633f]">
                            <span className="font-semibold text-[#2f5a2b]">Paid in full.</span>{" "}
                            {transaction
                              ? `${formatMoney(transaction.amount)} received via ${transaction.method} on ${formatDate(transaction.date)} (${transaction.id}).`
                              : "The customer has settled this event."}
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3.5 flex items-start gap-2.5 rounded-xl bg-[#FAF8F3] px-3.5 py-3">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6f756e]" />
                          <p className="text-[12px] leading-relaxed text-[#6f756e]">
                            Payment for this event is marked as {booking.paymentStatus}; it is managed by the platform
                            and customer checkout.
                          </p>
                        </div>
                      )
                    ) : closed ? (
                      <p className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-[12px] text-[#6f756e]">
                        <Info className="h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                        This booking is {booking.status} — it is not part of your active event schedule.
                      </p>
                    ) : nextNextHint(booking.status) ? (
                      <p className="mt-3.5 flex items-center gap-2 text-[12px] text-[#6f756e]">
                        <Info className="h-3.5 w-3.5 shrink-0 text-[#D69A62]" />
                        {nextNextHint(booking.status)}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEBE1] pt-4">
                      <p className="text-[11.5px] text-[#8a8f88]">
                        {booking.status === "completed"
                          ? "Event delivered"
                          : `Next step: ${nextLabel ?? "—"}`}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          className={MANAGER_STYLES.btnOutlineSm}
                          onClick={() => setViewingId(booking.id)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        {nextLabel ? (
                          <button
                            type="button"
                            className={MANAGER_STYLES.btnPrimarySm}
                            onClick={() => setAdvanceTarget(booking)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {nextLabel}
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

      <ManagerBookingModal bookingId={viewingId} onClose={() => setViewingId(null)} />

      <ConfirmDialog
        theme="manager"
        open={advanceTarget !== null}
        onOpenChange={(open) => {
          if (!open) setAdvanceTarget(null);
        }}
        title={advanceLabel ? `${advanceLabel}?` : "Advance this event?"}
        description={
          advanceTarget ? (
            <>
              <span className="font-semibold text-[#253D32]">{advanceTarget.reference}</span> ·{" "}
              {advanceTarget.eventType} for{" "}
              {state.users.find((user) => user.id === advanceTarget.customerId)?.name ?? "the customer"} on{" "}
              {formatDate(advanceTarget.eventDate)}.{" "}
              {advanceNext === "completed"
                ? "Marking the event Completed unlocks payment for the customer. Payment itself is handled by the customer from their dashboard and is never marked paid manually."
                : advanceNext === "in_progress"
                  ? "The event will move to In Progress while service is underway at the venue."
                  : "The event will move to Preparation so your team can plan the menu and kitchen schedule."}
            </>
          ) : (
            ""
          )
        }
        confirmLabel={advanceLabel ?? "Confirm"}
        tone="primary"
        onConfirm={handleAdvance}
      />
    </div>
  );
}

function nextNextHint(status: BookingStatus) {
  if (status === "confirmed") return "Next stage: move to Preparation when menu planning begins.";
  if (status === "preparation") return "Next stage: start In Progress service on the event day.";
  if (status === "in_progress") return "Next stage: mark Completed once the event is delivered — this unlocks customer payment.";
  return null;
}
