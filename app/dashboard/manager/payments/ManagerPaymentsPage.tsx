"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Banknote,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  HandCoins,
  Landmark,
  ReceiptText,
  Search,
  ShieldCheck,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { PaymentMethod, Transaction, TransactionStatus } from "@/lib/types";
import { getManagerOverview } from "@/lib/dashboard";
import { cn, formatDate, formatDateTime, formatMoney, formatNumber } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { ManagerCard, ManagerPageHeader, ManagerStatCard } from "@/components/dashboard/manager/ManagerUi";
import { ManagerMonthlyBars } from "@/components/dashboard/manager/ManagerCharts";
import { ManagerBookingModal } from "@/components/dashboard/manager/ManagerBookingModal";
import { MANAGER_STYLES } from "@/components/dashboard/shared/styles";

const METHOD_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  Card: CreditCard,
  bKash: Smartphone,
  Nagad: Smartphone,
  "Bank Transfer": Landmark,
};

const TX_STATUS_SLICES: {
  key: TransactionStatus;
  label: string;
  color: string;
  bar: string;
}[] = [
  { key: "successful", label: "Successful", color: "text-[#1F6B43]", bar: "bg-[#2E8B57]" },
  { key: "pending", label: "Pending", color: "text-[#8a5a1f]", bar: "bg-[#D69A62]" },
  { key: "failed", label: "Failed", color: "text-[#9a2c21]", bar: "bg-[#C0392B]" },
  { key: "refunded", label: "Refunded", color: "text-[#6f756e]", bar: "bg-[#B9B4A8]" },
];

export default function ManagerPaymentsPage() {
  const { state, currentManager } = useStore();
  const managerId = currentManager?.id ?? "";
  const overview = getManagerOverview(state, managerId);
  const { stats, transactions, revenueSeries } = overview;

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const [viewingBookingId, setViewingBookingId] = useState<string | null>(null);

  const successful = transactions.filter((transaction) => transaction.status === "successful");
  const unsettled = transactions.filter(
    (transaction) => transaction.status === "failed" || transaction.status === "pending",
  );

  const statusBreakdown = TX_STATUS_SLICES.map((slice) => {
    const items = transactions.filter((transaction) => transaction.status === slice.key);
    return {
      ...slice,
      count: items.length,
      amount: items.reduce((sum, transaction) => sum + transaction.amount, 0),
    };
  });
  const maxStatusCount = Math.max(1, ...statusBreakdown.map((slice) => slice.count));

  const term = query.trim().toLowerCase();
  const filtered = transactions.filter((transaction) => {
    const customer = state.users.find((user) => user.id === transaction.customerId);
    const booking = state.bookings.find((item) => item.id === transaction.bookingId);
    const matchesTerm =
      !term ||
      transaction.id.toLowerCase().includes(term) ||
      transaction.packageName.toLowerCase().includes(term) ||
      transaction.method.toLowerCase().includes(term) ||
      (transaction.cardLast4 ?? "").includes(term) ||
      (customer?.name ?? "").toLowerCase().includes(term) ||
      (booking?.reference ?? "").toLowerCase().includes(term);
    const matchesStatus = statusFilter === "all" || transaction.status === statusFilter;
    return matchesTerm && matchesStatus;
  });

  const growth = overview.revenueGrowth;
  const last6m = revenueSeries.reduce((sum, point) => sum + point.value, 0);
  const receiptCustomer = receipt ? state.users.find((user) => user.id === receipt.customerId) ?? null : null;
  const receiptBooking = receipt ? state.bookings.find((item) => item.id === receipt.bookingId) ?? null : null;

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
  };

  return (
    <div>
      <ManagerPageHeader
        title="Payments & Revenue"
        subtitle="Track the payments customers have settled for completed events. Caterers never mark payments paid manually — the platform records every checkout."
        actions={
          <>
            <Link href="/dashboard/manager/events" className={MANAGER_STYLES.btnOutlineSm}>
              <CalendarClock className="h-4 w-4" />
              Event schedule
            </Link>
            <Link href="/dashboard/manager/bookings" className={MANAGER_STYLES.btnAccentSm}>
              <ReceiptText className="h-4 w-4" />
              Booking requests
            </Link>
          </>
        }
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ManagerStatCard
          label="Total revenue"
          value={formatMoney(stats.totalRevenue)}
          hint={`${successful.length} successful payment${successful.length === 1 ? "" : "s"} received`}
          icon={HandCoins}
          tone="green"
        />
        <ManagerStatCard
          label="This month"
          value={formatMoney(overview.currentMonthRevenue)}
          hint={
            growth === null
              ? `${formatMoney(last6m)} over the last 6 months`
              : growth >= 0
                ? `${growth.toFixed(1)}% ahead of last month`
                : `${Math.abs(growth).toFixed(1)}% behind last month`
          }
          icon={growth !== null && growth < 0 ? TrendingDown : TrendingUp}
          tone="forest"
        />
        <ManagerStatCard
          label="Awaiting payment"
          value={formatMoney(stats.awaitingAmount)}
          hint={
            stats.awaitingCount === 0
              ? "Nothing outstanding from customers"
              : `${stats.awaitingCount} completed event${stats.awaitingCount === 1 ? "" : "s"} to settle`
          }
          icon={Wallet}
          tone={stats.awaitingCount > 0 ? "gold" : "slate"}
        />
        <ManagerStatCard
          label="Unsettled attempts"
          value={formatNumber(unsettled.length)}
          hint="Pending or declined checkouts — not counted as revenue"
          icon={CreditCard}
          tone="slate"
        />
      </div>

      {/* Charts */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <ManagerCard
          className="lg:col-span-7"
          title="Monthly revenue"
          subtitle="Successful customer payments received per month"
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
                "No prior month data"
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
              <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#253D32]">
                {formatMoney(last6m)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8f88]">This month</p>
              <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#253D32]">
                {formatMoney(overview.currentMonthRevenue)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#8a8f88]">Outstanding</p>
              <p className="mt-0.5 font-manrope text-[22px] font-bold leading-none text-[#9a5f0a]">
                {formatMoney(stats.awaitingAmount)}
              </p>
            </div>
          </div>
          {transactions.length === 0 ? (
            <p className="rounded-xl bg-[#FAF8F3] px-4 py-12 text-center text-[12.5px] text-[#6f756e]">
              No payments have been recorded for your kitchen yet. Revenue appears here once customers settle
              completed events.
            </p>
          ) : (
            <ManagerMonthlyBars data={revenueSeries} />
          )}
        </ManagerCard>

        <ManagerCard className="lg:col-span-5" title="Payment status" subtitle="All checkout attempts on your bookings">
          <div className="space-y-4">
            {statusBreakdown.map((slice) => (
              <div key={slice.key}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="font-medium text-[#4c514b]">{slice.label}</span>
                  <span className="text-right">
                    <span className={cn("font-semibold", slice.color)}>
                      {slice.count} record{slice.count === 1 ? "" : "s"}
                    </span>
                    <span className="ml-1.5 text-[11.5px] text-[#8a8f88]">{formatMoney(slice.amount, true)}</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1EEE6]">
                  <div
                    className={cn("h-full rounded-full transition-all", slice.bar)}
                    style={{
                      width: `${(slice.count / maxStatusCount) * 100}%`,
                      minWidth: slice.count > 0 ? 10 : 0,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#FAF8F3] px-3.5 py-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#253D32]" />
            <p className="text-[11.5px] leading-relaxed text-[#6f756e]">
              A booking is counted as revenue only when its payment succeeds. Pending, failed and refunded records
              are shown for transparency and are never treated as earnings.
            </p>
          </div>
        </ManagerCard>
      </div>

      {/* Completed events awaiting payment — read-only */}
      <ManagerCard
        className="mt-5"
        title="Completed events awaiting payment"
        subtitle="Read-only — customers settle these from their own dashboard"
      >
        {overview.awaitingPayment.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl bg-[#FAF8F3] px-4 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2E8B571c] text-[#1F6B43]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="font-manrope text-[13.5px] font-bold text-[#253D32]">Every completed event is settled</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#6f756e]">
                There are no completed bookings waiting for payment. When a customer pays an outstanding event, the
                payment appears in the list below automatically.
              </p>
            </div>
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {overview.awaitingPayment.map((booking) => {
                const customer = state.users.find((user) => user.id === booking.customerId) ?? null;
                const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
                return (
                  <li
                    key={booking.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#f0dcc0] bg-[#FBF0E2]/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-manrope text-[14px] font-bold text-[#253D32]">
                          {customer?.name ?? "Unknown customer"}
                        </p>
                        <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10.5px] font-semibold text-[#8a6a3f]">
                          {booking.reference}
                        </span>
                        <StatusBadge theme="manager" kind="payment" value={booking.paymentStatus} />
                      </div>
                      <p className="mt-1 truncate text-[12.5px] text-[#6f756e]">
                        {pkg?.title ?? "Package removed"} · {booking.eventType} · Completed{" "}
                        {formatDate(booking.eventDate)}
                      </p>
                      {booking.paymentStatus === "failed" ? (
                        <p className="mt-1 text-[11.5px] font-medium text-[#9a4f2f]">
                          The customer&apos;s last payment attempt was declined — no amount was captured.
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <p className="mr-1 font-manrope text-[19px] font-bold leading-none text-[#9a5f0a]">
                        {formatMoney(booking.totalAmount)}
                      </p>
                      <button
                        type="button"
                        className={MANAGER_STYLES.btnOutlineSm}
                        onClick={() => setViewingBookingId(booking.id)}
                      >
                        View booking
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-3 text-[11.5px] leading-relaxed text-[#6f756e]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#253D32]" />
              Customers pay completed events from their own dashboard. Payment status is recorded by the platform and
              cannot be marked paid manually in the manager studio.
            </p>
          </>
        )}
      </ManagerCard>

      {/* Transactions */}
      <ManagerCard
        className="mt-5"
        title="Transactions"
        subtitle={`${transactions.length} payment attempt${transactions.length === 1 ? "" : "s"} linked to your bookings`}
        bodyClassName="p-0"
      >
        <div className="flex flex-col gap-3 border-b border-[#EFEBE1] px-5 pb-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa09a]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search receipt, customer, booking or method…"
              aria-label="Search transactions"
              className={`${MANAGER_STYLES.input} pl-10`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter transactions by status"
            className={`${MANAGER_STYLES.select} sm:w-44`}
          >
            <option value="all">All statuses</option>
            <option value="successful">Successful</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-5">
            <EmptyState
              theme="manager"
              icon={transactions.length === 0 ? Banknote : ReceiptText}
              title={transactions.length === 0 ? "No transactions yet" : "No transactions match your filters"}
              description={
                transactions.length === 0
                  ? "Payments appear here as soon as a customer settles one of your completed events. No revenue has been recorded for this kitchen yet."
                  : "Try a different search term or payment status — or clear the filters to see every transaction."
              }
              action={
                transactions.length === 0 ? (
                  <Link href="/dashboard/manager/events" className={MANAGER_STYLES.btnPrimarySm}>
                    <CalendarClock className="h-3.5 w-3.5" />
                    Open event schedule
                  </Link>
                ) : (
                  <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={clearFilters}>
                    Clear filters
                  </button>
                )
              }
            />
          </div>
        ) : (
          <div className={MANAGER_STYLES.tableWrap}>
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead className={MANAGER_STYLES.tableHead}>
                <tr>
                  <th className={MANAGER_STYLES.th}>Receipt</th>
                  <th className={MANAGER_STYLES.th}>Customer</th>
                  <th className={MANAGER_STYLES.th}>Package &amp; booking</th>
                  <th className={MANAGER_STYLES.th}>Method</th>
                  <th className={MANAGER_STYLES.th}>Date</th>
                  <th className={`${MANAGER_STYLES.th} text-right`}>Amount</th>
                  <th className={MANAGER_STYLES.th}>Status</th>
                  <th className={`${MANAGER_STYLES.th} text-right`}>Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((transaction) => {
                  const customer = state.users.find((user) => user.id === transaction.customerId) ?? null;
                  const booking = state.bookings.find((item) => item.id === transaction.bookingId) ?? null;
                  const Icon = METHOD_ICONS[transaction.method] ?? Banknote;
                  return (
                    <tr key={transaction.id} className="transition hover:bg-[#FDFBF6]">
                      <td className={MANAGER_STYLES.td}>
                        <span className="font-semibold text-[#253D32]">{transaction.id}</span>
                      </td>
                      <td className={MANAGER_STYLES.td}>
                        <div className="flex items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element -- customer avatars come from the mock store */}
                          <img
                            src={customer?.avatar || "/images/people/rafiq.jpg"}
                            alt={customer?.name ?? "Customer"}
                            className="h-8 w-8 shrink-0 rounded-lg border border-[#E6E2D6] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="font-medium leading-tight text-[#252923]">
                              {customer?.name ?? "Unknown customer"}
                            </p>
                            <p className="mt-0.5 text-[11.5px] leading-tight text-[#8a8f88]">
                              {customer?.email ?? "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={MANAGER_STYLES.td}>
                        <p className="max-w-[210px] truncate font-medium text-[#252923]">
                          {transaction.packageName}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[#8a8f88]">
                          {booking ? `${booking.reference} · ${booking.eventType}` : "Booking not found"}
                        </p>
                      </td>
                      <td className={MANAGER_STYLES.td}>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="h-3.5 w-3.5 text-[#9aa09a]" />
                          {transaction.method}
                          {transaction.cardLast4 ? ` •• ${transaction.cardLast4}` : ""}
                        </span>
                      </td>
                      <td className={MANAGER_STYLES.td}>
                        <span className="inline-flex items-center gap-1.5 text-[#5c625b]">
                          <CalendarDays className="h-3.5 w-3.5 text-[#9aa09a]" />
                          {formatDate(transaction.date)}
                        </span>
                      </td>
                      <td className={`${MANAGER_STYLES.td} text-right font-manrope font-bold text-[#253D32]`}>
                        {formatMoney(transaction.amount)}
                      </td>
                      <td className={MANAGER_STYLES.td}>
                        <StatusBadge theme="manager" kind="transaction" value={transaction.status} />
                      </td>
                      <td className={`${MANAGER_STYLES.td} text-right`}>
                        <button
                          type="button"
                          onClick={() => setReceipt(transaction)}
                          className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E6E2D6] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#253D32] transition hover:bg-[#FAF8F3]"
                        >
                          <ReceiptText className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </ManagerCard>

      {/* Receipt modal */}
      <Modal
        theme="manager"
        open={receipt !== null}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
        title="Payment receipt"
        description={receipt ? `${receipt.id} · ${formatDate(receipt.date)}` : undefined}
        size="md"
        footer={
          receipt ? (
            <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={() => setReceipt(null)}>
              Close
            </button>
          ) : null
        }
      >
        {receipt ? (
          <div>
            <div className="flex flex-col items-center rounded-xl bg-[#253D32] px-5 py-6 text-center text-[#F5F3ED]">
              <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-white/10">
                <ReceiptText className="h-5 w-5 text-[#D69A62]" />
              </span>
              <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#A9B8AE]">
                {receipt.status === "successful" ? "Amount received" : "Amount"}
              </p>
              <p className="mt-1 font-manrope text-[36px] font-bold leading-none">
                {formatMoney(receipt.amount)}
              </p>
              <StatusBadge
                theme="manager"
                kind="transaction"
                value={receipt.status}
                className="mt-3 !bg-white/10 !text-[#F5F3ED]"
              />
            </div>

            <dl className="mt-4 divide-y divide-[#EFEBE1] rounded-xl border border-[#E6E2D6] bg-white px-4 text-[13px]">
              <ReceiptRow label="Receipt number" value={receipt.id} />
              <ReceiptRow label="Customer" value={receiptCustomer ? `${receiptCustomer.name} · ${receiptCustomer.email}` : "Unknown customer"} />
              <ReceiptRow label="Package" value={receipt.packageName} />
              <ReceiptRow
                label="Booking"
                value={
                  receiptBooking
                    ? `${receiptBooking.reference} · ${receiptBooking.eventType} on ${formatDate(receiptBooking.eventDate)}`
                    : "Booking not found"
                }
              />
              <ReceiptRow
                label="Payment method"
                value={`${receipt.method}${receipt.cardLast4 ? ` (ending ${receipt.cardLast4})` : ""}`}
              />
              <ReceiptRow label="Date & time" value={formatDateTime(receipt.date)} />
            </dl>

            {receipt.note ? (
              <p className="mt-4 rounded-xl bg-[#FAF8F3] px-4 py-3 text-[12.5px] leading-relaxed text-[#5c625b]">
                <span className="font-semibold text-[#253D32]">Gateway note: </span>
                {receipt.note}
              </p>
            ) : null}

            <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-[#8a8f88]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              This receipt is generated from local demo data. Settlement, refunds and payouts will connect to the
              platform payment API in production.
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Booking details modal (opened from awaiting-payment rows) */}
      <ManagerBookingModal bookingId={viewingBookingId} onClose={() => setViewingBookingId(null)} />
    </div>
  );
}

function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-[12px] text-[#8a8f88]">{label}</dt>
      <dd className="break-words font-medium text-[#253D32] sm:max-w-[64%] sm:text-right">{value}</dd>
    </div>
  );
}
