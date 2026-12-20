"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Landmark,
  ReceiptText,
  Search,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { Booking, PaymentMethod, Transaction } from "@/lib/types";
import { sortBookingsNewest, sortTransactionsNewest } from "@/lib/dashboard";
import { cn, formatDate, formatDateTime, formatMoney, isAwaitingPayment } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { PaymentModal } from "@/components/dashboard/customer/PaymentModal";
import { CustomerPageHeader, CustomerPanel, CustomerStatCard } from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

const METHOD_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  Card: CreditCard,
  bKash: Smartphone,
  Nagad: Smartphone,
  "Bank Transfer": Landmark,
};

export default function CustomerPaymentsPage() {
  const { state, currentUser } = useStore();
  const userId = currentUser?.id ?? "";
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const transactions = useMemo(
    () => sortTransactionsNewest(state.transactions.filter((transaction) => transaction.customerId === userId)),
    [state.transactions, userId],
  );

  const myBookings = useMemo(
    () => sortBookingsNewest(state.bookings.filter((booking) => booking.customerId === userId)),
    [state.bookings, userId],
  );

  // Only completed events with no settled payment appear in the "awaiting payment" list.
  const awaiting = useMemo(() => myBookings.filter(isAwaitingPayment), [myBookings]);

  const successful = transactions.filter((transaction) => transaction.status === "successful");
  const totalPaid = successful.reduce((sum, transaction) => sum + transaction.amount, 0);
  const awaitingTotal = awaiting.reduce((sum, booking) => sum + booking.totalAmount, 0);
  const unsettled = transactions.filter(
    (transaction) => transaction.status === "failed" || transaction.status === "pending",
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const matchesTerm =
        !term ||
        transaction.id.toLowerCase().includes(term) ||
        transaction.packageName.toLowerCase().includes(term) ||
        transaction.method.toLowerCase().includes(term) ||
        (transaction.cardLast4 ?? "").includes(term);
      const matchesStatus = statusFilter === "all" || transaction.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [transactions, query, statusFilter]);

  const payingBooking = payingId ? myBookings.find((booking) => booking.id === payingId) ?? null : null;
  const payingPackageTitle = payingBooking
    ? state.packages.find((pkg) => pkg.id === payingBooking.packageId)?.title ?? "Catering package"
    : "";

  return (
    <div>
      <CustomerPageHeader
        eyebrow="Payment history"
        title="Every receipt, in one place."
        subtitle="Payments unlock only after an event is completed. Here you can see what you have paid, what is due, and every attempt in between."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CustomerStatCard
          label="Total amount paid"
          value={formatMoney(totalPaid)}
          hint="Across successful payments"
          icon={Wallet}
          tone="green"
        />
        <CustomerStatCard
          label="Successful payments"
          value={successful.length}
          hint="Completed checkouts"
          icon={CheckCircle2}
          tone="olive"
        />
        <CustomerStatCard
          label="Awaiting payment"
          value={formatMoney(awaitingTotal)}
          hint={
            awaiting.length === 0
              ? "Nothing outstanding"
              : `${awaiting.length} completed event${awaiting.length === 1 ? "" : "s"} to pay`
          }
          icon={ReceiptText}
          tone="terra"
        />
        <CustomerStatCard
          label="Unsettled attempts"
          value={unsettled.length}
          hint="Declined or still pending"
          icon={CreditCard}
          tone="charcoal"
        />
      </div>

      {/* Completed events awaiting payment */}
      <CustomerPanel
        className="mt-6"
        title="Completed events awaiting payment"
        subtitle="These events are finished — pay now to settle your booking."
      >
        {awaiting.length === 0 ? (
          <div className="flex items-start gap-3 rounded-2xl bg-[#F8F5EF] px-4 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#727C5822] text-[#4f5a38]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13.5px] font-medium text-[#242722]">You are all caught up</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#7a7d74]">
                There are no completed events waiting for payment. Pay options appear automatically once a caterer
                completes an event.
              </p>
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {awaiting.map((booking) => {
              const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
              return (
                <li
                  key={booking.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#e4c4b6] bg-[#C77B5810] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element -- package covers may be custom URLs from the mock store */}
                    <img
                      src={pkg?.image ?? "/images/packages/grand-buffet.jpg"}
                      alt={pkg?.title ?? "Catering package"}
                      className="h-14 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-playfair text-[20px] leading-tight text-[#242722]">
                        {pkg?.title ?? "Package removed"}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#7a7d74]">
                        <span>{booking.reference}</span>
                        <span>·</span>
                        <span>{booking.eventType}</span>
                        <span>·</span>
                        <span>Completed {formatDate(booking.eventDate)}</span>
                      </p>
                      {booking.paymentStatus === "failed" ? (
                        <p className="mt-1 text-[11.5px] font-medium text-[#9a4f2f]">
                          Last payment attempt was declined — no amount captured.
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    <p className="mr-1 font-playfair text-[24px] leading-none text-[#242722]">
                      {formatMoney(booking.totalAmount)}
                    </p>
                    <Link
                      href={`/dashboard/customer/bookings/${booking.id}`}
                      className={CUSTOMER_STYLES.btnOutlineSm}
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      className={CUSTOMER_STYLES.btnAccentSm}
                      onClick={() => setPayingId(booking.id)}
                    >
                      <Wallet className="h-4 w-4" />
                      Pay now
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CustomerPanel>

      {/* Transaction history */}
      <CustomerPanel
        className="mt-6"
        title="Payment history"
        subtitle={`${transactions.length} payment ${transactions.length === 1 ? "record" : "records"} on file.`}
        bodyClassName="p-0 sm:p-0"
      >
        <div className="flex flex-col gap-3 border-b border-[#EFEAE0] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9d94]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search receipt, package or method…"
              aria-label="Search payments"
              className={`${CUSTOMER_STYLES.input} pl-11`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter payments by status"
            className={`${CUSTOMER_STYLES.select} sm:w-48`}
          >
            <option value="all">All statuses</option>
            <option value="successful">Successful</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              theme="customer"
              icon={transactions.length === 0 ? Wallet : ReceiptText}
              title={transactions.length === 0 ? "No payments yet" : "No payments match your filters"}
              description={
                transactions.length === 0
                  ? "Once an event is completed and you settle the bill, your receipt will be stored here."
                  : "Try a different search term or status filter to find the receipt you are looking for."
              }
              action={
                transactions.length === 0 ? (
                  <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnOutlineSm}>
                    View my bookings
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={CUSTOMER_STYLES.btnOutlineSm}
                    onClick={() => {
                      setQuery("");
                      setStatusFilter("all");
                    }}
                  >
                    Clear filters
                  </button>
                )
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-[#EFEAE0]">
            {filtered.map((transaction) => {
              const Icon = METHOD_ICONS[transaction.method] ?? Banknote;
              const booking = state.bookings.find((item) => item.id === transaction.bookingId) ?? null;
              return (
                <li key={transaction.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <span
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                        transaction.status === "successful"
                          ? "bg-[#4f7a4a22] text-[#2f5a2b]"
                          : transaction.status === "failed"
                            ? "bg-[#b0382c18] text-[#8f2a20]"
                            : "bg-[#EFEAE0] text-[#6f7269]",
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-[#242722]">{transaction.packageName}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#8d9088]">
                        <span>{transaction.id}</span>
                        <span>·</span>
                        <span>{formatDate(transaction.date)}</span>
                        <span>·</span>
                        <span>
                          {transaction.method}
                          {transaction.cardLast4 ? ` •• ${transaction.cardLast4}` : ""}
                        </span>
                        {booking ? (
                          <>
                            <span>·</span>
                            <span>{booking.reference}</span>
                          </>
                        ) : null}
                      </p>
                      {transaction.status !== "successful" && transaction.note ? (
                        <p className="mt-1 text-[11.5px] leading-relaxed text-[#8d9088]">{transaction.note}</p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5 pl-[58px] sm:justify-end sm:pl-0">
                    <div className="text-left sm:text-right">
                      <p className="font-playfair text-[22px] leading-none text-[#242722]">
                        {formatMoney(transaction.amount)}
                      </p>
                      <StatusBadge
                        theme="customer"
                        kind="transaction"
                        value={transaction.status}
                        className="mt-1.5"
                      />
                    </div>
                    <button
                      type="button"
                      className={CUSTOMER_STYLES.btnOutlineSm}
                      onClick={() => setReceipt(transaction)}
                    >
                      <ReceiptText className="h-3.5 w-3.5" />
                      Receipt
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CustomerPanel>

      {/* Awaiting-payment count hint for the sidebar callout */}
      {awaiting.length > 0 && transactions.length === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-[12.5px] text-[#7a7d74]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#727C58]" />
          Payments are processed in demo mode — no real charge is ever made.
        </p>
      ) : null}

      {/* Receipt modal */}
      <Modal
        theme="customer"
        open={receipt !== null}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
        title="Payment receipt"
        description={receipt ? `${receipt.id} · ${formatDate(receipt.date)}` : undefined}
        size="md"
        footer={
          receipt ? (
            <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={() => setReceipt(null)}>
              Close
            </button>
          ) : null
        }
      >
        {receipt ? <ReceiptBody transaction={receipt} booking={state.bookings.find((item) => item.id === receipt.bookingId) ?? null} /> : null}
      </Modal>

      {/* Payment modal only opens for completed, unpaid bookings */}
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
    </div>
  );
}

function ReceiptBody({ transaction, booking }: { transaction: Transaction; booking: Booking | null }) {
  const Icon = METHOD_ICONS[transaction.method] ?? Banknote;
  const rows: { label: string; value: string }[] = [
    { label: "Receipt number", value: transaction.id },
    { label: "Package", value: transaction.packageName },
    { label: "Booking reference", value: booking ? `${booking.reference} · ${booking.eventType}` : "Booking not found" },
    { label: "Payment method", value: `${transaction.method}${transaction.cardLast4 ? ` (ending ${transaction.cardLast4})` : ""}` },
    { label: "Date & time", value: formatDateTime(transaction.date) },
  ];

  return (
    <div>
      <div className="flex flex-col items-center rounded-2xl bg-[#242722] px-5 py-6 text-center text-[#F8F5EF]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
          <Icon className="h-5 w-5 text-[#E9B79C]" />
        </span>
        <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#B9B6AC]">
          {transaction.status === "successful" ? "Amount paid" : "Amount"}
        </p>
        <p className="mt-1 font-playfair text-[40px] leading-none">{formatMoney(transaction.amount)}</p>
        <StatusBadge
          theme="customer"
          kind="transaction"
          value={transaction.status}
          className="mt-3 !bg-white/10 !text-[#F8F5EF]"
        />
      </div>

      <dl className="mt-5 divide-y divide-[#EFEAE0] rounded-2xl border border-[#E8E2D6] bg-white px-4 text-[13px]">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <dt className="text-[12px] text-[#8d9088]">{row.label}</dt>
            <dd className="break-words font-medium text-[#242722] sm:max-w-[64%] sm:text-right">{row.value}</dd>
          </div>
        ))}
      </dl>

      {transaction.note ? (
        <p className="mt-4 rounded-2xl bg-[#F8F5EF] px-4 py-3 text-[12.5px] leading-relaxed text-[#6f7269]">
          <span className="font-medium text-[#242722]">Gateway note: </span>
          {transaction.note}
        </p>
      ) : null}

      <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-[#8d9088]">
        <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        This is a demo receipt generated from local browser data. Keep it for your records once real payments are
        enabled.
      </p>
    </div>
  );
}
