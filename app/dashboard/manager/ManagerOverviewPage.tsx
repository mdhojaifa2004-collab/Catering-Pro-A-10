"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChefHat,
  Clock3,
  HandCoins,
  Inbox,
  MapPin,
  Package,
  PartyPopper,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest, getAuthToken } from "@/lib/api";
import type { Booking, CateringPackage } from "@/lib/types";
import { dateParts, greetingForNow, type MonthPoint } from "@/lib/dashboard";
import { formatDate, formatMoney, formatNumber, relativeDay } from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { ManagerCard, ManagerPageHeader, ManagerStatCard } from "@/components/dashboard/manager/ManagerUi";
import { ManagerPipelineBars, ManagerRevenueChart } from "@/components/dashboard/manager/ManagerCharts";
import { MANAGER_STYLES } from "@/components/dashboard/shared/styles";

interface DecisionTarget {
  booking: Booking;
  decision: "confirmed" | "rejected";
}

interface ManagerPipelineStep {
  key: string;
  label: string;
  value: number;
}

interface ManagerOverviewData {
  currentManager: {
    id: string;
    name: string;
    businessName: string;
    avatar: string;
    status: string;
    rating: number;
  } | null;
  currentUser: { id: string; name: string; email: string; role: string } | null;
  stats: {
    packages: number;
    totalRequests: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenue: number;
    awaitingCount: number;
    awaitingAmount: number;
    successfulTransactions: number;
  };
  recentRequests: Booking[];
  upcomingEvents: Booking[];
  awaitingPayment: Booking[];
  revenueSeries: MonthPoint[];
  currentMonthRevenue: number;
  revenueGrowth: number | null;
  pipeline: ManagerPipelineStep[];
  packages: CateringPackage[];
}

export default function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [decisionTarget, setDecisionTarget] = useState<DecisionTarget | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const token = await getAuthToken();

        if (!token) {
          setError("No authentication token found.");
          setLoading(false);
          return;
        }

        const result = await apiRequest<ManagerOverviewData>("/api/manager/overview", { token });
        if (!result.ok || !result.data) {
          throw new Error(result.message || "Failed to fetch manager overview");
        }

        setData(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-[14px] text-[#6f756e]">Loading manager overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <p className="text-[14px] text-[#C0392B]">Error: {error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className={MANAGER_STYLES.btnOutlineSm}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { stats, recentRequests, upcomingEvents, awaitingPayment, revenueSeries, pipeline, currentManager, currentUser } = data;
  const firstName = (currentManager?.name || currentUser?.name || "Chef").split(" ")[0];
  const revenue6m = revenueSeries.reduce((sum, point) => sum + point.value, 0);
  const growth = data.revenueGrowth ?? null;
  // The API returns pipeline steps as an array; the chart component expects keyed totals.
  const pipelineStep = (key: string) => pipeline.find((step) => step.key === key)?.value ?? 0;
  const pipelineCounts = {
    confirmed: pipelineStep("confirmed"),
    preparation: pipelineStep("preparation"),
    inProgress: pipelineStep("in_progress"),
    completed: pipelineStep("completed"),
  };

  const handleDecision = async () => {
    if (!decisionTarget) return;
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const result = await apiRequest(`/api/manager/bookings/${decisionTarget.booking.id}/decision`, {
        method: "POST",
        token,
        body: { decision: decisionTarget.decision },
      });

      if (!result.ok) {
        throw new Error(result.message || "Failed to update booking status");
      }

      toast.success(decisionTarget.decision === "confirmed" ? "Booking accepted." : "Booking rejected.");
      setDecisionTarget(null);

      // Refresh data
      window.location.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update request.");
    }
  };

  return (
    <div>
      <ManagerPageHeader
        title={`${greetingForNow()}, ${firstName}`}
        subtitle={`Here is how ${currentManager?.businessName ?? "your kitchen"} is performing. Every number is calculated from your live backend data.`}
        actions={
          <>
            <Link href="/dashboard/manager/events" className={MANAGER_STYLES.btnOutlineSm}>
              <CalendarClock className="h-4 w-4" />
              Event schedule
            </Link>
            <Link href="/dashboard/manager/packages" className={MANAGER_STYLES.btnAccentSm}>
              <CalendarPlus className="h-4 w-4" />
              Manage packages
            </Link>
          </>
        }
      />

      {/* Pending requests callout */}
      {stats.pendingRequests > 0 ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#f0dcc0] bg-[#FBF0E2] px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#D69A62] text-[#253D32]">
              <Inbox className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="font-manrope text-[14px] font-bold text-[#6e4a16]">
                {stats.pendingRequests} booking request{stats.pendingRequests === 1 ? "" : "s"} waiting for your reply
              </p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#8a6a3f]">
                Respond quickly to keep your response time strong and secure the event.
              </p>
            </div>
          </div>
          <Link href="/dashboard/manager/bookings" className={MANAGER_STYLES.btnPrimarySm}>
            Review requests
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      {/* Six KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <ManagerStatCard
          label="Total Catering Packages"
          value={formatNumber(stats.packages)}
          hint="Active packages available"
          icon={Package}
          tone="forest"
        />
        <ManagerStatCard
          label="Total Booking Requests"
          value={formatNumber(stats.totalRequests)}
          hint={`${stats.pendingRequests} pending · ${stats.confirmedBookings} confirmed`}
          icon={Inbox}
          tone="gold"
        />
        <ManagerStatCard
          label="Confirmed Bookings"
          value={formatNumber(stats.confirmedBookings)}
          hint="Accepted events not yet completed"
          icon={CalendarDays}
          tone="forest"
        />
        <ManagerStatCard
          label="Completed Events"
          value={formatNumber(stats.completedEvents)}
          hint={`${stats.completedEvents - stats.awaitingCount} settled · ${stats.awaitingCount} awaiting payment`}
          icon={PartyPopper}
          tone="green"
        />
        <ManagerStatCard
          label="Total Revenue"
          value={formatMoney(stats.totalRevenue)}
          hint={`${stats.successfulTransactions} successful payment${stats.successfulTransactions === 1 ? "" : "s"} received`}
          icon={HandCoins}
          tone="green"
        />
        <ManagerStatCard
          label="Completed Events Awaiting Payment"
          value={formatNumber(stats.awaitingCount)}
          hint={
            stats.awaitingCount > 0
              ? `${formatMoney(stats.awaitingAmount)} pending from customers`
              : "Every completed event is settled"
          }
          icon={Wallet}
          tone={stats.awaitingCount > 0 ? "gold" : "slate"}
        />
      </div>

      {/* Revenue analytics + pipeline */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <ManagerCard
          className="lg:col-span-7"
          title="Revenue analytics"
          subtitle="Successful payments received per month"
          action={
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                growth === null
                  ? "bg-[#F1EEE6] text-[#6f756e]"
                  : growth >= 0
                    ? "bg-[#2E8B571c] text-[#1F6B43]"
                    : "bg-[#C0392B14] text-[#a32f23]"
              }`}
            >
              {growth === null ? (
                <>
                  <Clock3 className="h-3.5 w-3.5" />
                  No prior month data
                </>
              ) : growth >= 0 ? (
                <>
                  <TrendingUp className="h-3.5 w-3.5" />
                  {growth.toFixed(1)}% vs last month
                </>
              ) : (
                <>
                  <TrendingDown className="h-3.5 w-3.5" />
                  {Math.abs(growth).toFixed(1)}% vs last month
                </>
              )}
            </span>
          }
        >
          <div className="mb-3 flex flex-wrap items-end gap-x-6 gap-y-1">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8f88]">Last 6 months</p>
              <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#253D32]">{formatMoney(revenue6m)}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8f88]">This month</p>
              <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#253D32]">
                {formatMoney(data.currentMonthRevenue || 0)}
              </p>
            </div>
            {stats.awaitingAmount > 0 ? (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8f88]">Outstanding</p>
                <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#9a5f0a]">
                  {formatMoney(stats.awaitingAmount)}
                </p>
              </div>
            ) : null}
          </div>
          <ManagerRevenueChart data={revenueSeries} />
        </ManagerCard>

        <ManagerCard className="lg:col-span-5" title="Event pipeline" subtitle="Accepted events by current stage">
          <ManagerPipelineBars pipeline={pipelineCounts} />
          <Link
            href="/dashboard/manager/events"
            className={`${MANAGER_STYLES.btnGhost} mt-4 inline-flex`}
          >
            Open event schedule
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </ManagerCard>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Recent booking requests */}
        <ManagerCard
          className="lg:col-span-7"
          title="Recent booking requests"
          subtitle="Newest pending requests that need a decision"
          action={
            <Link href="/dashboard/manager/bookings" className={MANAGER_STYLES.btnGhost}>
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {recentRequests.length === 0 ? (
            <EmptyState
              theme="manager"
              icon={CheckCircle2}
              title="No pending requests"
              description="Every booking request has been reviewed. New requests will appear here as soon as customers send them."
              action={
                <Link href="/dashboard/manager/bookings" className={MANAGER_STYLES.btnOutlineSm}>
                  See all bookings
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {recentRequests.map((booking) => {
                return (
                  <li key={booking.id} className="rounded-xl border border-[#E6E2D6] bg-[#FAF8F3] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-manrope text-[14px] font-bold text-[#253D32]">
                            {booking.customerEmail || "Customer"}
                          </p>
                          <span className="text-[11.5px] text-[#8a8f88]">{booking.reference || `BK-${booking.id.slice(-6)}`}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[12.5px] text-[#6f756e]">
                          {booking.packageName || "Catering Package"} · {booking.eventType || "Event"}
                        </p>
                      </div>
                      <StatusBadge theme="manager" kind="booking" value={booking.status} />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#6f756e]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-[#9aa09a]" />
                        {booking.eventDate ? formatDate(booking.eventDate) : "TBD"} · {booking.eventDate ? relativeDay(booking.eventDate) : ""}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#9aa09a]" />
                        {booking.guestCount} guests
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#9aa09a]" />
                        <span className="max-w-[160px] truncate">{booking.location || "Main Venue"}</span>
                      </span>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E9E5DA] pt-3.5">
                      <p className="font-manrope text-[17px] font-bold text-[#253D32]">
                        {formatMoney(booking.totalAmount)}
                      </p>
                      <div className="flex items-center gap-2">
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
                          Accept
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </ManagerCard>

        {/* Upcoming events + awaiting payment list (read-only) */}
        <div className="space-y-5 lg:col-span-5">
          <ManagerCard
            title="Upcoming events"
            subtitle={`Events scheduled`}
            action={
              <Link href="/dashboard/manager/events" className={MANAGER_STYLES.btnGhost}>
                All events
              </Link>
            }
          >
            {upcomingEvents.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F3] px-4 py-5 text-center text-[12.5px] text-[#6f756e]">
                No accepted events are coming up yet. Accept a pending request to add it to your schedule.
              </p>
            ) : (
              <ul className="space-y-3">
                {upcomingEvents.map((booking) => {
                  const parts = dateParts(booking.eventDate || new Date().toISOString());
                  return (
                    <li key={booking.id} className="flex items-start gap-3">
                      <span className="flex h-[52px] w-[48px] shrink-0 flex-col items-center justify-center rounded-xl bg-[#253D32] text-white">
                        <span className="font-manrope text-[19px] font-bold leading-none">{parts.day}</span>
                        <span className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#D69A62]">
                          {parts.month}
                        </span>
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-manrope text-[13px] font-bold text-[#253D32]">
                          {booking.packageName || "Catering Package"}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-[#6f756e]">
                          {booking.customerEmail} · {booking.guestCount} guests
                        </p>
                        <p className="mt-0.5 truncate text-[11.5px] text-[#8a8f88]">
                          {booking.eventDate ? relativeDay(booking.eventDate) : ""} · {booking.eventType || "Event"}
                        </p>
                      </div>
                      <StatusBadge theme="manager" kind="booking" value={booking.status} />
                    </li>
                  );
                })}
              </ul>
            )}
          </ManagerCard>

          <ManagerCard
            title="Awaiting payment"
            subtitle="Completed events the customer has not paid yet"
          >
            {awaitingPayment.length === 0 ? (
              <p className="rounded-xl bg-[#FAF8F3] px-4 py-4 text-[12.5px] leading-relaxed text-[#6f756e]">
                All completed events are settled. Nothing is outstanding.
              </p>
            ) : (
              <>
                <ul className="space-y-2.5">
                  {awaitingPayment.slice(0, 4).map((booking) => (
                    <li
                      key={booking.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#f0dcc0] bg-[#FBF0E2]/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-[#253D32]">
                          {booking.customerEmail} · {booking.reference || `BK-${booking.id.slice(-6)}`}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[#8a6a3f]">
                          Completed {booking.eventDate ? formatDate(booking.eventDate) : ""}
                        </p>
                      </div>
                      <span className="shrink-0 font-manrope text-[13px] font-bold text-[#9a5f0a]">
                        {formatMoney(booking.totalAmount)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#FAF8F3] px-3.5 py-3">
                  <ChefHat className="mt-0.5 h-4 w-4 shrink-0 text-[#253D32]" />
                  <p className="text-[11.5px] leading-relaxed text-[#6f756e]">
                    Customers settle completed events from their own dashboard. Payment status is recorded by the
                    platform and cannot be marked paid manually here.
                  </p>
                </div>
              </>
            )}
          </ManagerCard>
        </div>
      </div>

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
                {decisionTarget.booking.customerId || "The customer"}
              </span>{" "}
              requested <span className="font-semibold text-[#253D32]">{decisionTarget.booking.eventType || "event"}</span> for{" "}
              {decisionTarget.booking.guestCount} guests on {decisionTarget.booking.eventDate ? formatDate(decisionTarget.booking.eventDate) : "TBD"} at{" "}
              {decisionTarget.booking.location || "Venue"}.{" "}
              {decisionTarget.decision === "confirmed"
                ? "Accepting adds the event to your schedule with status Confirmed."
                : "Rejecting closes the request and the customer will see it as rejected."}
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
