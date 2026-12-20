"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Inbox,
  Mail,
  MapPin,
  Phone,
  Search,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Booking } from "@/lib/types";
import { sortBookingsNewest } from "@/lib/dashboard";
import { cn, formatDate, formatMoney, relativeDay } from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { ManagerCard, ManagerPageHeader, ManagerSummaryTile } from "@/components/dashboard/manager/ManagerUi";
import { ManagerBookingModal } from "@/components/dashboard/manager/ManagerBookingModal";
import { MANAGER_STYLES } from "@/components/dashboard/shared/styles";

interface DecisionTarget {
  booking: Booking;
  decision: "confirmed" | "rejected";
}

type TabKey = "pending" | "all";

export default function ManagerBookingsPage() {
  const { state, currentManager, decideBooking } = useStore();
  const managerId = currentManager?.id ?? "";

  const [tab, setTab] = useState<TabKey>("pending");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [decisionTarget, setDecisionTarget] = useState<DecisionTarget | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);

  const bookings = useMemo(
    () => sortBookingsNewest(state.bookings.filter((booking) => booking.managerId === managerId)),
    [state.bookings, managerId],
  );

  const pendingBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "pending"),
    [bookings],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const base = tab === "pending" ? pendingBookings : bookings;
    return base.filter((booking) => {
      const customer = state.users.find((user) => user.id === booking.customerId);
      const pkg = state.packages.find((item) => item.id === booking.packageId);
      const matchesTerm =
        !term ||
        booking.reference.toLowerCase().includes(term) ||
        booking.eventType.toLowerCase().includes(term) ||
        booking.location.toLowerCase().includes(term) ||
        (customer?.name ?? "").toLowerCase().includes(term) ||
        (customer?.email ?? "").toLowerCase().includes(term) ||
        (customer?.phone ?? "").toLowerCase().includes(term) ||
        (pkg?.title ?? "").toLowerCase().includes(term);
      const matchesStatus = tab === "pending" || statusFilter === "all" || booking.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [tab, pendingBookings, bookings, state.users, state.packages, query, statusFilter]);

  const stats = useMemo(() => {
    return {
      pending: bookings.filter((booking) => booking.status === "pending").length,
      confirmed: bookings.filter(
        (booking) =>
          booking.status === "confirmed" || booking.status === "preparation" || booking.status === "in_progress",
      ).length,
      completed: bookings.filter((booking) => booking.status === "completed").length,
      closed: bookings.filter((booking) => booking.status === "rejected" || booking.status === "cancelled").length,
    };
  }, [bookings]);

  const handleDecision = () => {
    if (!decisionTarget) return;
    const result = decideBooking(decisionTarget.booking.id, decisionTarget.decision);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Request updated.");
    setDecisionTarget(null);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
  };

  return (
    <div>
      <ManagerPageHeader
        title="Booking Requests"
        subtitle="Review new requests, check the customer and event details, then accept or politely decline."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ManagerSummaryTile label="Pending requests" value={String(stats.pending)} hint="Waiting for your decision" />
        <ManagerSummaryTile label="Confirmed / active" value={String(stats.confirmed)} hint="Accepted and upcoming" />
        <ManagerSummaryTile label="Completed events" value={String(stats.completed)} hint="Delivered celebrations" />
        <ManagerSummaryTile label="Rejected / cancelled" value={String(stats.closed)} hint="Closed without an event" />
      </div>

      {/* Tabs */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[12px] border border-[#E6E2D6] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setTab("pending");
              setStatusFilter("all");
            }}
            aria-pressed={tab === "pending"}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[9px] px-4 py-2 text-[13px] font-semibold transition",
              tab === "pending" ? "bg-[#253D32] text-white" : "text-[#6f756e] hover:bg-[#FAF8F3] hover:text-[#253D32]",
            )}
          >
            <Inbox className="h-3.5 w-3.5" />
            Pending Requests
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none",
                tab === "pending" ? "bg-[#D69A62] text-[#253D32]" : "bg-[#F1EEE6] text-[#6f756e]",
              )}
            >
              {stats.pending}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("all")}
            aria-pressed={tab === "all"}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[9px] px-4 py-2 text-[13px] font-semibold transition",
              tab === "all" ? "bg-[#253D32] text-white" : "text-[#6f756e] hover:bg-[#FAF8F3] hover:text-[#253D32]",
            )}
          >
            All Bookings
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none",
                tab === "all" ? "bg-white/15 text-white" : "bg-[#F1EEE6] text-[#6f756e]",
              )}
            >
              {bookings.length}
            </span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <ManagerCard className="mt-3" bodyClassName="p-4 sm:p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa09a]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference, customer, phone, package or venue…"
              aria-label="Search booking requests"
              className={`${MANAGER_STYLES.input} pl-10`}
            />
          </div>
          {tab === "all" ? (
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter bookings by status"
              className={`${MANAGER_STYLES.select} md:w-48`}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparation">Preparation</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
          ) : (
            <span className="hidden items-center gap-2 rounded-[10px] bg-[#FAF8F3] px-3.5 text-[12px] text-[#6f756e] md:inline-flex">
              <Clock3 className="h-3.5 w-3.5 text-[#D69A62]" />
              Newest requests first
            </span>
          )}
        </div>
      </ManagerCard>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            theme="manager"
            icon={tab === "pending" ? CheckCircle2 : Inbox}
            title={tab === "pending" ? "You're all caught up" : "No bookings found"}
            description={
              tab === "pending"
                ? bookings.length === 0
                  ? "No customer has requested a booking from your kitchen yet. Published packages with appealing menus help you get your first request."
                  : "Every booking request has been reviewed. Switch to All Bookings to look back at your history."
                : "No bookings match the current search and status filters."
            }
            action={
              tab === "pending" && bookings.length > 0 ? (
                <button type="button" className={MANAGER_STYLES.btnPrimarySm} onClick={() => setTab("all")}>
                  View all bookings
                </button>
              ) : tab === "all" ? (
                <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={clearFilters}>
                  Clear filters
                </button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {filtered.map((booking) => {
            const customer = state.users.find((user) => user.id === booking.customerId) ?? null;
            const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
            const pending = booking.status === "pending";
            return (
              <li
                key={booking.id}
                className="rounded-[14px] border border-[#E6E2D6] bg-white shadow-[0_1px_3px_rgba(37,61,50,0.06)]"
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element -- customer avatars come from the mock store */}
                      <img
                        src={customer?.avatar || "/images/people/rafiq.jpg"}
                        alt={customer?.name ?? "Customer"}
                        className="h-11 w-11 shrink-0 rounded-xl border border-[#E6E2D6] object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-manrope text-[15px] font-bold text-[#253D32]">
                            {customer?.name ?? "Unknown customer"}
                          </h2>
                          <span className="rounded-full bg-[#F1EEE6] px-2 py-0.5 text-[10.5px] font-semibold text-[#6f756e]">
                            {booking.reference}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6f756e]">
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-[#9aa09a]" />
                            <span className="max-w-[200px] truncate">{customer?.email ?? "No email"}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-[#9aa09a]" />
                            {customer?.phone || "No phone"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <StatusBadge theme="manager" kind="booking" value={booking.status} />
                      <StatusBadge theme="manager" kind="payment" value={booking.paymentStatus} />
                    </div>
                  </div>

                  {/* Package + event summary */}
                  <div className="grid gap-4 rounded-xl bg-[#FAF8F3] p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a8f88]">
                        {booking.eventType}
                      </p>
                      <p className="mt-0.5 truncate font-manrope text-[16px] font-bold text-[#253D32]">
                        {pkg?.title ?? "Package removed"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-[#5c625b]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-[#9aa09a]" />
                          {formatDate(booking.eventDate)} · {relativeDay(booking.eventDate)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#9aa09a]" />
                          {booking.guestCount} guests
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#9aa09a]" />
                          <span className="max-w-[220px] truncate">{booking.location}</span>
                        </span>
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a8f88]">Booking value</p>
                      <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#253D32]">
                        {formatMoney(booking.totalAmount)}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#8a8f88]">
                        {formatMoney(booking.pricePerPerson)} × {booking.guestCount} guests
                      </p>
                    </div>
                  </div>

                  {booking.specialRequirements ? (
                    <p className="rounded-xl border border-dashed border-[#DDD8CB] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#5c625b]">
                      <span className="font-semibold text-[#253D32]">Special requirements: </span>
                      {booking.specialRequirements}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEBE1] pt-4">
                    <p className="text-[11.5px] text-[#8a8f88]">Requested {formatDate(booking.createdAt)}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className={MANAGER_STYLES.btnOutlineSm}
                        onClick={() => setViewingId(booking.id)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View details
                      </button>
                      {pending ? (
                        <>
                          <button
                            type="button"
                            className={MANAGER_STYLES.btnDangerSm}
                            onClick={() => setDecisionTarget({ booking, decision: "rejected" })}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                          <button
                            type="button"
                            className={MANAGER_STYLES.btnPrimarySm}
                            onClick={() => setDecisionTarget({ booking, decision: "confirmed" })}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Accept booking
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ManagerBookingModal
        bookingId={viewingId}
        onClose={() => setViewingId(null)}
      />

      <ConfirmDialog
        theme="manager"
        open={decisionTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDecisionTarget(null);
        }}
        title={decisionTarget?.decision === "confirmed" ? "Accept this booking request?" : "Reject this booking request?"}
        description={
          decisionTarget ? (
            <>
              <span className="font-semibold text-[#253D32]">
                {state.users.find((user) => user.id === decisionTarget.booking.customerId)?.name ?? "The customer"}
              </span>{" "}
              requested <span className="font-semibold text-[#253D32]">{decisionTarget.booking.eventType}</span> for{" "}
              {decisionTarget.booking.guestCount} guests on {formatDate(decisionTarget.booking.eventDate)} at{" "}
              {decisionTarget.booking.location}.{" "}
              {decisionTarget.decision === "confirmed"
                ? "Accepting moves it to Confirmed and adds it to your Events schedule."
                : "Rejecting closes the request — the customer will see it as rejected and no event will take place."}
            </>
          ) : (
            ""
          )
        }
        confirmLabel={decisionTarget?.decision === "confirmed" ? "Accept booking" : "Reject request"}
        tone={decisionTarget?.decision === "confirmed" ? "primary" : "danger"}
        onConfirm={handleDecision}
      />
    </div>
  );
}
