"use client";

import { useMemo, useState } from "react";
import { Banknote, CircleDollarSign, CreditCard, Eye, Landmark, ReceiptText, Search, Smartphone } from "lucide-react";
import { useStore } from "@/lib/store";
import { sortTransactionsNewest } from "@/lib/dashboard";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import type { PaymentMethod } from "@/lib/types";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

const METHOD_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  Card: CreditCard,
  bKash: Smartphone,
  Nagad: Smartphone,
  "Bank Transfer": Landmark,
};

const METHODS: PaymentMethod[] = ["Card", "bKash", "Nagad", "Bank Transfer"];

export default function AdminTransactionsPage() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [viewingId, setViewingId] = useState<string | null>(null);

  const rows = useMemo(() => {
    return sortTransactionsNewest(state.transactions).map((transaction) => {
      const customer = state.users.find((user) => user.id === transaction.customerId) ?? null;
      const booking = state.bookings.find((item) => item.id === transaction.bookingId) ?? null;
      const manager = state.managers.find((item) => item.id === transaction.managerId) ?? null;
      return { transaction, customer, booking, manager };
    });
  }, [state.transactions, state.users, state.bookings, state.managers]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTerm =
        !term ||
        row.transaction.id.toLowerCase().includes(term) ||
        row.transaction.packageName.toLowerCase().includes(term) ||
        row.transaction.method.toLowerCase().includes(term) ||
        (row.customer?.name ?? "").toLowerCase().includes(term) ||
        (row.booking?.reference ?? "").toLowerCase().includes(term);
      const matchesStatus = statusFilter === "all" || row.transaction.status === statusFilter;
      const matchesMethod = methodFilter === "all" || row.transaction.method === methodFilter;
      return matchesTerm && matchesStatus && matchesMethod;
    });
  }, [rows, query, statusFilter, methodFilter]);

  const viewing = viewingId ? rows.find((row) => row.transaction.id === viewingId) ?? null : null;

  const successful = rows.filter((row) => row.transaction.status === "successful");
  const pending = rows.filter((row) => row.transaction.status === "pending");
  const failed = rows.filter((row) => row.transaction.status === "failed");
  const refunded = rows.filter((row) => row.transaction.status === "refunded");
  const totalReceived = successful.reduce((sum, row) => sum + row.transaction.amount, 0);
  const totalRefunded = refunded.reduce((sum, row) => sum + row.transaction.amount, 0);

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setMethodFilter("all");
  };

  return (
    <div>
      <AdminPageHeader
        title="Transactions"
        subtitle="Every payment attempt across the platform — successful, pending, failed and refunded."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryTile
          label="Total received"
          value={formatMoney(totalReceived)}
          hint={`${successful.length} successful ${successful.length === 1 ? "payment" : "payments"}`}
        />
        <AdminSummaryTile label="Pending clearance" value={formatMoney(pending.reduce((sum, row) => sum + row.transaction.amount, 0))} hint={`${pending.length} pending ${pending.length === 1 ? "record" : "records"}`} />
        <AdminSummaryTile label="Failed payments" value={formatNumber(failed.length)} hint="No amount was captured" />
        <AdminSummaryTile label="Refunded" value={formatMoney(totalRefunded)} hint={`${refunded.length} refunded ${refunded.length === 1 ? "record" : "records"}`} />
      </div>

      <AdminCard className="mt-4" bodyClassName="p-0 sm:p-0">
        <div className="grid gap-3 border-b border-[#E4E8F0] p-4 sm:px-5 md:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search transaction, booking ref, customer or package…"
              aria-label="Search transactions"
              className={`${ADMIN_STYLES.input} pl-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by transaction status"
            className={`${ADMIN_STYLES.select} md:w-44`}
          >
            <option value="all">All statuses</option>
            <option value="successful">Successful</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <select
            value={methodFilter}
            onChange={(event) => setMethodFilter(event.target.value)}
            aria-label="Filter by payment method"
            className={`${ADMIN_STYLES.select} md:w-44`}
          >
            <option value="all">All methods</option>
            {METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState
              theme="admin"
              icon={ReceiptText}
              title="No transactions found"
              description="No payment records match the current search and filters."
              action={
                <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="dash-scroll overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead className={ADMIN_STYLES.tableHead}>
                <tr>
                  <th className={ADMIN_STYLES.th}>Transaction ID</th>
                  <th className={ADMIN_STYLES.th}>Booking</th>
                  <th className={ADMIN_STYLES.th}>Customer</th>
                  <th className={ADMIN_STYLES.th}>Package</th>
                  <th className={ADMIN_STYLES.th}>Method</th>
                  <th className={ADMIN_STYLES.th}>Date</th>
                  <th className={ADMIN_STYLES.th}>Amount</th>
                  <th className={ADMIN_STYLES.th}>Status</th>
                  <th className={`${ADMIN_STYLES.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ transaction, customer, booking }) => {
                  const Icon = METHOD_ICONS[transaction.method] ?? Banknote;
                  return (
                    <tr key={transaction.id} className="transition hover:bg-[#F8F9FC]">
                      <td className={`${ADMIN_STYLES.td} font-semibold`}>{transaction.id}</td>
                      <td className={ADMIN_STYLES.td}>{booking?.reference ?? "—"}</td>
                      <td className={ADMIN_STYLES.td}>
                        <span className="block max-w-[140px] truncate">{customer?.name ?? "Unknown customer"}</span>
                      </td>
                      <td className={ADMIN_STYLES.td}>
                        <span className="block max-w-[190px] truncate">{transaction.packageName}</span>
                      </td>
                      <td className={ADMIN_STYLES.td}>
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="h-3.5 w-3.5 text-[#8a93a6]" />
                          {transaction.method}
                          {transaction.cardLast4 ? (
                            <span className="text-[11px] text-[#7a8499]">•• {transaction.cardLast4}</span>
                          ) : null}
                        </span>
                      </td>
                      <td className={ADMIN_STYLES.td}>{formatDate(transaction.date)}</td>
                      <td className={`${ADMIN_STYLES.td} font-semibold`}>{formatMoney(transaction.amount)}</td>
                      <td className={ADMIN_STYLES.td}>
                        <StatusBadge theme="admin" kind="transaction" value={transaction.status} />
                      </td>
                      <td className={`${ADMIN_STYLES.td} text-right`}>
                        <button
                          type="button"
                          onClick={() => setViewingId(transaction.id)}
                          className={ADMIN_STYLES.btnSecondarySm}
                          aria-label={`View transaction ${transaction.id}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <Modal
        theme="admin"
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
        title={viewing ? `Transaction ${viewing.transaction.id}` : "Transaction details"}
        description={viewing ? `${viewing.transaction.method} · ${formatDate(viewing.transaction.date)}` : undefined}
      >
        {viewing ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] p-4">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">Amount</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[24px] font-bold leading-none text-[#20263A]">
                  <CircleDollarSign className="h-5 w-5 text-[#5269B0]" />
                  {formatMoney(viewing.transaction.amount)}
                </p>
              </div>
              <StatusBadge theme="admin" kind="transaction" value={viewing.transaction.status} />
            </div>

            <dl className="divide-y divide-[#EEF1F6] rounded-lg border border-[#E4E8F0] text-[12.5px]">
              <Row label="Transaction ID" value={viewing.transaction.id} />
              <Row label="Booking reference" value={viewing.booking ? `${viewing.booking.reference} · ${viewing.booking.eventType}` : "Booking not found"} />
              <Row label="Customer" value={viewing.customer ? `${viewing.customer.name} · ${viewing.customer.email}` : "Unknown customer"} />
              <Row label="Catering partner" value={viewing.manager?.businessName ?? "Unknown partner"} />
              <Row label="Package" value={viewing.transaction.packageName} />
              <Row
                label="Payment method"
                value={`${viewing.transaction.method}${viewing.transaction.cardLast4 ? ` (ending ${viewing.transaction.cardLast4})` : ""}`}
              />
              <Row label="Date" value={formatDate(viewing.transaction.date)} />
              <Row
                label="Booking status"
                value={
                  viewing.booking
                    ? `${viewing.booking.status.replace("_", " ")} · payment ${viewing.booking.paymentStatus}`
                    : "—"
                }
              />
            </dl>

            {viewing.transaction.note ? (
              <div className="rounded-lg border border-[#E4E8F0] bg-white p-3.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">Gateway note</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#4b5466]">{viewing.transaction.note}</p>
              </div>
            ) : null}

            <div className="flex justify-end border-t border-[#E4E8F0] pt-4">
              <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={() => setViewingId(null)}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 px-3.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-[11.5px] font-medium text-[#7a8499]">{label}</dt>
      <dd className="break-words text-[12.5px] font-medium text-[#20263A] sm:max-w-[62%] sm:text-right">{value}</dd>
    </div>
  );
}
