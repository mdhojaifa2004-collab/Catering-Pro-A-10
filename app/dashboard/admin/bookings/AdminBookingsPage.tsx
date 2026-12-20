"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarX,
  CircleDollarSign,
  Clock,
  Eye,
  Mail,
  MapPin,
  Phone,
  Search,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { sortBookingsNewest } from "@/lib/dashboard";
import { formatDate, formatDateTime, formatMoney, isActiveEvent, relativeDay } from "@/lib/utils";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

export default function AdminBookingsPage() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [viewingId, setViewingId] = useState<string | null>(null);

  const rows = useMemo(() => {
    return sortBookingsNewest(state.bookings).map((booking) => {
      const customer = state.users.find((user) => user.id === booking.customerId) ?? null;
      const pkg = state.packages.find((item) => item.id === booking.packageId) ?? null;
      const manager = state.managers.find((item) => item.id === booking.managerId) ?? null;
      const category = pkg ? state.categories.find((item) => item.id === pkg.categoryId) ?? null : null;
      const transaction =
        state.transactions.find((item) => item.bookingId === booking.id && item.status === "successful") ??
        state.transactions.find((item) => item.id === booking.transactionId) ??
        state.transactions.find((item) => item.bookingId === booking.id) ??
        null;
      return { booking, customer, pkg, manager, category, transaction };
    });
  }, [state.bookings, state.users, state.packages, state.managers, state.categories, state.transactions]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTerm =
        !term ||
        row.booking.reference.toLowerCase().includes(term) ||
        (row.customer?.name ?? "").toLowerCase().includes(term) ||
        (row.customer?.email ?? "").toLowerCase().includes(term) ||
        (row.pkg?.title ?? "").toLowerCase().includes(term) ||
        row.booking.eventType.toLowerCase().includes(term) ||
        row.booking.location.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "all" || row.booking.status === statusFilter;
      const matchesPayment = paymentFilter === "all" || row.booking.paymentStatus === paymentFilter;
      return matchesTerm && matchesStatus && matchesPayment;
    });
  }, [rows, query, statusFilter, paymentFilter]);

  const viewing = viewingId ? rows.find((row) => row.booking.id === viewingId) ?? null : null;

  const pendingCount = rows.filter((row) => row.booking.status === "pending").length;
  const activeCount = rows.filter((row) => isActiveEvent(row.booking.status)).length;
  const completedCount = rows.filter((row) => row.booking.status === "completed").length;
  const closedCount = rows.filter((row) => row.booking.status === "rejected" || row.booking.status === "cancelled").length;

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setPaymentFilter("all");
  };

  return (
    <div>
      <AdminPageHeader
        title="All Bookings"
        subtitle={`${rows.length} bookings across every partner, with live status and payment visibility.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryTile label="Pending review" value={String(pendingCount)} hint="Waiting for the partner to respond" />
        <AdminSummaryTile label="Active events" value={String(activeCount)} hint="Confirmed, in preparation or in progress" />
        <AdminSummaryTile label="Completed events" value={String(completedCount)} hint="Delivered to the customer" />
        <AdminSummaryTile label="Rejected / cancelled" value={String(closedCount)} hint="Closed without an event" />
      </div>

      <AdminCard className="mt-4" bodyClassName="p-0 sm:p-0">
        <div className="grid gap-3 border-b border-[#E4E8F0] p-4 sm:px-5 md:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference, customer, package or venue…"
              aria-label="Search bookings"
              className={`${ADMIN_STYLES.input} pl-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by booking status"
            className={`${ADMIN_STYLES.select} md:w-44`}
          >
            <option value="all">All booking statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparation">Preparation</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            aria-label="Filter by payment status"
            className={`${ADMIN_STYLES.select} md:w-44`}
          >
            <option value="all">All payment statuses</option>
            <option value="unpaid">Unpaid</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState
              theme="admin"
              icon={CalendarX}
              title="No bookings found"
              description="No bookings match the current search and filters."
              action={
                <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="dash-scroll overflow-x-auto">
            <table className="w-full min-w-[1080px] border-collapse text-left">
              <thead className={ADMIN_STYLES.tableHead}>
                <tr>
                  <th className={ADMIN_STYLES.th}>Reference</th>
                  <th className={ADMIN_STYLES.th}>Customer</th>
                  <th className={ADMIN_STYLES.th}>Package / Event</th>
                  <th className={ADMIN_STYLES.th}>Manager</th>
                  <th className={ADMIN_STYLES.th}>Event date</th>
                  <th className={ADMIN_STYLES.th}>Guests</th>
                  <th className={ADMIN_STYLES.th}>Amount</th>
                  <th className={ADMIN_STYLES.th}>Booking</th>
                  <th className={ADMIN_STYLES.th}>Payment</th>
                  <th className={`${ADMIN_STYLES.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ booking, customer, pkg, manager }) => (
                  <tr key={booking.id} className="transition hover:bg-[#F8F9FC]">
                    <td className={`${ADMIN_STYLES.td} font-semibold`}>{booking.reference}</td>
                    <td className={ADMIN_STYLES.td}>
                      <span className="flex items-center gap-2">
                        <Avatar src={customer?.avatar} name={customer?.name ?? "Customer"} size={26} />
                        <span className="max-w-[130px] truncate">{customer?.name ?? "Unknown customer"}</span>
                      </span>
                    </td>
                    <td className={ADMIN_STYLES.td}>
                      <span className="block max-w-[180px] truncate font-medium">{pkg?.title ?? "Package removed"}</span>
                      <span className="block max-w-[180px] truncate text-[11px] text-[#7a8499]">{booking.eventType}</span>
                    </td>
                    <td className={ADMIN_STYLES.td}>
                      <span className="block max-w-[140px] truncate">{manager?.businessName ?? "Unknown partner"}</span>
                    </td>
                    <td className={ADMIN_STYLES.td}>{formatDate(booking.eventDate)}</td>
                    <td className={ADMIN_STYLES.td}>{booking.guestCount}</td>
                    <td className={`${ADMIN_STYLES.td} font-semibold`}>{formatMoney(booking.totalAmount)}</td>
                    <td className={ADMIN_STYLES.td}>
                      <StatusBadge theme="admin" kind="booking" value={booking.status} />
                    </td>
                    <td className={ADMIN_STYLES.td}>
                      <StatusBadge theme="admin" kind="payment" value={booking.paymentStatus} />
                    </td>
                    <td className={`${ADMIN_STYLES.td} text-right`}>
                      <button
                        type="button"
                        onClick={() => setViewingId(booking.id)}
                        className={ADMIN_STYLES.btnSecondarySm}
                        aria-label={`View booking ${booking.reference}`}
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
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
        title={viewing ? `Booking ${viewing.booking.reference}` : "Booking details"}
        description={viewing ? `${viewing.booking.eventType} · Created ${formatDate(viewing.booking.createdAt)}` : undefined}
        size="lg"
      >
        {viewing ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge theme="admin" kind="booking" value={viewing.booking.status} />
              <StatusBadge theme="admin" kind="payment" value={viewing.booking.paymentStatus} />
              {viewing.booking.status === "completed" && viewing.booking.paymentStatus !== "paid" && viewing.booking.paymentStatus !== "refunded" ? (
                <span className="text-[11.5px] text-[#9a5f0a]">Awaiting payment from the customer</span>
              ) : null}
            </div>

            <div className="rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">Total booking value</p>
                  <p className="mt-0.5 text-[22px] font-bold leading-none text-[#20263A]">
                    {formatMoney(viewing.booking.totalAmount)}
                  </p>
                </div>
                <p className="text-right text-[11.5px] text-[#6B7488]">
                  {formatMoney(viewing.booking.pricePerPerson)} / guest
                  <br />
                  {viewing.booking.guestCount} guests
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoBlock title="Customer">
                <InfoLine icon={Users} value={viewing.customer?.name ?? "Unknown customer"} />
                <InfoLine icon={Mail} value={viewing.customer?.email ?? "No email"} />
                <InfoLine icon={Phone} value={viewing.customer?.phone ?? "No phone"} />
              </InfoBlock>

              <InfoBlock title="Catering partner">
                <p className="text-[12.5px] font-semibold text-[#20263A]">{viewing.manager?.businessName ?? "Unknown partner"}</p>
                <p className="mt-0.5 text-[12px] text-[#6B7488]">{viewing.manager?.name ?? "—"}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#4b5466]">
                  <Phone className="h-3 w-3 text-[#8a93a6]" />
                  {viewing.manager?.contactNumber || viewing.manager?.phone || "No contact number"}
                </p>
              </InfoBlock>

              <InfoBlock title="Event">
                <InfoLine icon={CalendarCheck} value={`${formatDate(viewing.booking.eventDate)} · ${relativeDay(viewing.booking.eventDate)}`} />
                <InfoLine icon={Users} value={`${viewing.booking.guestCount} guests`} />
                <InfoLine icon={MapPin} value={viewing.booking.location} />
              </InfoBlock>

              <InfoBlock title="Package & payment">
                <p className="text-[12.5px] font-semibold text-[#20263A]">{viewing.pkg?.title ?? "Package removed"}</p>
                <p className="mt-0.5 text-[12px] text-[#6B7488]">
                  {viewing.category?.name ?? "Uncategorised"} · {viewing.booking.eventType}
                </p>
                {viewing.transaction ? (
                  <p className="mt-1.5 flex items-start gap-1.5 text-[12px] text-[#4b5466]">
                    <CircleDollarSign className="mt-0.5 h-3 w-3 shrink-0 text-[#8a93a6]" />
                    <span>
                      {viewing.transaction.id} · {viewing.transaction.method} · {formatDate(viewing.transaction.date)}
                    </span>
                  </p>
                ) : (
                  <p className="mt-1.5 text-[12px] text-[#6B7488]">No transaction record yet.</p>
                )}
              </InfoBlock>
            </div>

            <InfoBlock title="Special requirements">
              <p className="text-[12.5px] leading-relaxed text-[#4b5466]">
                {viewing.booking.specialRequirements || "No special requirements were added."}
              </p>
            </InfoBlock>

            <p className="flex items-center gap-1.5 text-[11.5px] text-[#8a93a6]">
              <Clock className="h-3 w-3" />
              Last updated {formatDateTime(viewing.booking.updatedAt)}
            </p>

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

function InfoBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[#E4E8F0] bg-white p-3.5">
      <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">{title}</p>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function InfoLine({ icon: Icon, value }: { icon: typeof Users; value: string }) {
  return (
    <p className="flex items-start gap-1.5 text-[12px] leading-snug text-[#4b5466]">
      <Icon className="mt-0.5 h-3 w-3 shrink-0 text-[#8a93a6]" />
      <span className="break-words">{value}</span>
    </p>
  );
}
