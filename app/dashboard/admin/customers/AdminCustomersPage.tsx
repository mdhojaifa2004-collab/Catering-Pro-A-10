"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Eye, Mail, MapPin, Phone, Search, UserX, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { sortBookingsNewest, sortTransactionsNewest } from "@/lib/dashboard";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

export default function AdminCustomersPage() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo(() => {
    return state.users
      .filter((user) => user.role === "customer")
      .map((user) => {
        const bookings = state.bookings.filter((booking) => booking.customerId === user.id);
        const paid = state.transactions
          .filter((transaction) => transaction.customerId === user.id && transaction.status === "successful")
          .reduce((sum, transaction) => sum + transaction.amount, 0);
        return {
          user,
          bookingsCount: bookings.length,
          completedCount: bookings.filter((booking) => booking.status === "completed").length,
          totalPaid: paid,
        };
      })
      .sort((a, b) => b.user.joinedAt.localeCompare(a.user.joinedAt));
  }, [state.users, state.bookings, state.transactions]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTerm =
        !term ||
        row.user.name.toLowerCase().includes(term) ||
        row.user.email.toLowerCase().includes(term) ||
        row.user.phone.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "all" || row.user.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [rows, query, statusFilter]);

  const selected = selectedId ? rows.find((row) => row.user.id === selectedId) ?? null : null;
  const selectedBookings = selected
    ? sortBookingsNewest(state.bookings.filter((booking) => booking.customerId === selected.user.id))
    : [];
  const selectedTransactions = selected
    ? sortTransactionsNewest(state.transactions.filter((transaction) => transaction.customerId === selected.user.id))
    : [];

  const activeCount = rows.filter((row) => row.user.status === "active").length;
  const withBookings = rows.filter((row) => row.bookingsCount > 0).length;
  const totalPaidAll = rows.reduce((sum, row) => sum + row.totalPaid, 0);

  return (
    <div>
      <AdminPageHeader
        title="Customers"
        subtitle={`${rows.length} registered ${rows.length === 1 ? "customer" : "customers"} across CaterPro.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryTile label="Total customers" value={formatNumber(rows.length)} hint="Registered customer accounts" />
        <AdminSummaryTile label="Active accounts" value={formatNumber(activeCount)} hint={`${rows.length - activeCount} inactive`} />
        <AdminSummaryTile label="Customers with bookings" value={formatNumber(withBookings)} hint="At least one booking placed" />
        <AdminSummaryTile label="Lifetime payments" value={formatMoney(totalPaidAll)} hint="Successful transactions only" />
      </div>

      <AdminCard className="mt-4" bodyClassName="p-0 sm:p-0">
        <div className="flex flex-col gap-3 border-b border-[#E4E8F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email or phone…"
              aria-label="Search customers"
              className={`${ADMIN_STYLES.input} pl-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as "all" | "active" | "inactive")}
            aria-label="Filter by account status"
            className={`${ADMIN_STYLES.select} sm:w-44`}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState
              theme="admin"
              icon={UserX}
              title="No customers found"
              description="Try a different name, email or status filter."
              action={
                <button
                  type="button"
                  className={ADMIN_STYLES.btnSecondary}
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="dash-scroll overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead className={ADMIN_STYLES.tableHead}>
                <tr>
                  <th className={ADMIN_STYLES.th}>Customer</th>
                  <th className={ADMIN_STYLES.th}>Phone</th>
                  <th className={ADMIN_STYLES.th}>Joined</th>
                  <th className={ADMIN_STYLES.th}>Bookings</th>
                  <th className={ADMIN_STYLES.th}>Total paid</th>
                  <th className={ADMIN_STYLES.th}>Status</th>
                  <th className={`${ADMIN_STYLES.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.user.id} className="transition hover:bg-[#F8F9FC]">
                    <td className={ADMIN_STYLES.td}>
                      <span className="flex items-center gap-2.5">
                        <Avatar src={row.user.avatar} name={row.user.name} size={32} />
                        <span className="min-w-0">
                          <span className="block max-w-[190px] truncate text-[12.5px] font-semibold text-[#20263A]">
                            {row.user.name}
                          </span>
                          <span className="block max-w-[190px] truncate text-[11px] text-[#7a8499]">{row.user.email}</span>
                        </span>
                      </span>
                    </td>
                    <td className={ADMIN_STYLES.td}>{row.user.phone}</td>
                    <td className={ADMIN_STYLES.td}>{formatDate(row.user.joinedAt)}</td>
                    <td className={`${ADMIN_STYLES.td} font-semibold`}>{row.bookingsCount}</td>
                    <td className={`${ADMIN_STYLES.td} font-semibold`}>{formatMoney(row.totalPaid)}</td>
                    <td className={ADMIN_STYLES.td}>
                      <StatusBadge theme="admin" kind="manager" value={row.user.status} />
                    </td>
                    <td className={`${ADMIN_STYLES.td} text-right`}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(row.user.id)}
                        className={`${ADMIN_STYLES.btnSecondarySm}`}
                        aria-label={`View ${row.user.name}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <Modal
        theme="admin"
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        title="Customer details"
        description={selected ? `Account since ${formatDate(selected.user.joinedAt)}` : undefined}
        size="lg"
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3.5">
              <Avatar src={selected.user.avatar} name={selected.user.name} size={56} className="bg-[#202A44] text-white" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[16px] font-bold text-[#20263A]">{selected.user.name}</h3>
                  <StatusBadge theme="admin" kind="manager" value={selected.user.status} />
                </div>
                <p className="mt-0.5 text-[12.5px] text-[#6B7488]">{selected.user.email}</p>
              </div>
            </div>

            <div className="grid gap-3 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] p-4 sm:grid-cols-2">
              <DetailRow icon={Phone} label="Phone" value={selected.user.phone} />
              <DetailRow icon={Mail} label="Email" value={selected.user.email} />
              <DetailRow icon={CalendarCheck} label="Joined" value={formatDate(selected.user.joinedAt)} />
              <DetailRow icon={MapPin} label="Address" value={selected.user.address || "No address on file"} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <MiniStat label="Bookings" value={String(selected.bookingsCount)} />
              <MiniStat label="Completed events" value={String(selected.completedCount)} />
              <MiniStat label="Total paid" value={formatMoney(selected.totalPaid)} icon={Wallet} />
            </div>

            <div>
              <h4 className="mb-2 text-[12.5px] font-bold text-[#20263A]">Recent bookings</h4>
              {selectedBookings.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D6DCE8] px-4 py-4 text-center text-[12px] text-[#6B7488]">
                  This customer has not placed any bookings yet.
                </p>
              ) : (
                <ul className="divide-y divide-[#EEF1F6] rounded-lg border border-[#E4E8F0]">
                  {selectedBookings.slice(0, 4).map((booking) => {
                    const pkg = state.packages.find((item) => item.id === booking.packageId);
                    return (
                      <li key={booking.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-[12.5px] font-semibold text-[#20263A]">
                            {pkg?.title ?? "Package removed"} · {booking.reference}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6B7488]">
                            {booking.eventType} · {formatDate(booking.eventDate)} · {booking.guestCount} guests
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-semibold text-[#20263A]">{formatMoney(booking.totalAmount)}</span>
                          <StatusBadge theme="admin" kind="booking" value={booking.status} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {selectedTransactions.length > 0 ? (
              <p className="text-[11.5px] text-[#7a8499]">
                {selectedTransactions.length} payment {selectedTransactions.length === 1 ? "record" : "records"} on file ·{" "}
                {selectedTransactions.filter((transaction) => transaction.status === "successful").length} successful.
              </p>
            ) : null}

            <div className="flex justify-end">
              <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={() => setSelectedId(null)}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Phone;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a93a6]" />
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">{label}</p>
        <p className="mt-0.5 break-words text-[12.5px] text-[#20263A]">{value}</p>
      </div>
    </div>
  );
}

function MiniStat({ label, value, icon: Icon }: { label: string; value: string; icon?: typeof Wallet }) {
  return (
    <div className="rounded-lg border border-[#E4E8F0] bg-white px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">
        {Icon ? <Icon className="h-3 w-3" /> : null}
        {label}
      </p>
      <p className="mt-1 truncate text-[16px] font-bold text-[#20263A]">{value}</p>
    </div>
  );
}
