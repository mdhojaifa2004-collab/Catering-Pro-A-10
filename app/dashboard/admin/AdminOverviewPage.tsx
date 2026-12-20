"use client";

import Link from "next/link";
import {
  Banknote,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  CircleDollarSign,
  CreditCard,
  Landmark,
  Package,
  Smartphone,
  TrendingUp,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  formatLongDate,
  greetingForNow,
  getAdminOverview,
  getUserById,
  getPackageById,
  getCategoryById,
  monthlyBookings,
} from "@/lib/dashboard";
import { daysUntil, formatDate, formatMoney, formatNumber, monthKey, toISODate } from "@/lib/utils";
import type { PaymentMethod } from "@/lib/types";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminStatCard } from "@/components/dashboard/admin/AdminUi";
import { BookingBarChart, RevenueAreaChart, StatusDonut } from "@/components/dashboard/admin/AdminCharts";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

const METHOD_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  Card: CreditCard,
  bKash: Smartphone,
  Nagad: Smartphone,
  "Bank Transfer": Landmark,
};

export default function AdminOverviewPage() {
  const { state, currentUser } = useStore();
  const overview = getAdminOverview(state);
  const { stats, summary } = overview;

  // Extra month-over-month context, all computed from the local mock store.
  const today = new Date();
  const currentMonth = monthKey(toISODate(today));
  const completedThisMonth = overview.bookings.filter(
    (booking) => booking.status === "completed" && monthKey(booking.eventDate) === currentMonth,
  ).length;
  const newCustomers30 = overview.customers.filter((user) => daysUntil(user.joinedAt) >= -30).length;
  const activeCustomers = overview.customers.filter((user) => user.status === "active").length;
  const thisMonthBookings = monthlyBookings(overview.bookings, 1)[0]?.value ?? 0;
  const pendingThisMonth = overview.bookings.filter(
    (booking) => booking.status === "pending" && monthKey(booking.createdAt) === currentMonth,
  ).length;
  const firstName = currentUser?.name.split(" ")[0] ?? "Admin";
  const totalRevenue6m = overview.revenueSeries.reduce((sum, point) => sum + point.value, 0);

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        subtitle={`${greetingForNow()}, ${firstName}. Here's the platform at a glance.`}
        actions={
          <>
            <span className="hidden items-center gap-2 rounded-lg border border-[#E4E8F0] bg-white px-3 py-2 text-[12px] text-[#6B7488] md:inline-flex">
              <CalendarDays className="h-3.5 w-3.5" />
              {formatLongDate()}
            </span>
            <Link href="/dashboard/admin/bookings" className={ADMIN_STYLES.btnSecondary}>
              <CalendarCheck className="h-4 w-4" />
              View bookings
            </Link>
            <Link href="/dashboard/admin/transactions" className={ADMIN_STYLES.btnPrimary}>
              <TrendingUp className="h-4 w-4" />
              View transactions
            </Link>
          </>
        }
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AdminStatCard
          label="Total Registered Customers"
          value={formatNumber(stats.customers)}
          hint={`${activeCustomers} active · ${newCustomers30} joined in the last 30 days`}
          icon={Users}
          tone="blue"
        />
        <AdminStatCard
          label="Total Catering Managers"
          value={formatNumber(stats.managers)}
          hint={`${summary.activeManagers} active partners · ${stats.managers - summary.activeManagers} inactive`}
          icon={ChefHat}
          tone="navy"
        />
        <AdminStatCard
          label="Total Catering Packages"
          value={formatNumber(stats.packages)}
          hint={`${summary.publishedPackages} published · ${stats.packages - summary.publishedPackages} draft or archived`}
          icon={Package}
          tone="blue"
        />
        <AdminStatCard
          label="Total Bookings"
          value={formatNumber(stats.totalBookings)}
          hint={`${pendingThisMonth} pending · ${thisMonthBookings} created this month`}
          icon={CalendarCheck}
          tone="amber"
        />
        <AdminStatCard
          label="Total Completed Events"
          value={formatNumber(stats.completedEvents)}
          hint={`${completedThisMonth} completed this month`}
          icon={CheckCircle2}
          tone="green"
        />
        <AdminStatCard
          label="Total Revenue Received"
          value={formatMoney(stats.revenueReceived)}
          hint={`${summary.successfulTransactions} successful payments · ${formatMoney(summary.averageBookingValue)} avg. booking`}
          icon={CircleDollarSign}
          tone="green"
        />
      </div>

      {/* Analytics */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <AdminCard
          className="lg:col-span-7"
          title="Booking analytics"
          subtitle="Bookings created per month"
          action={
            <span className="rounded-md bg-[#EEF1F8] px-2 py-1 text-[11px] font-medium text-[#4b5a86]">
              Last 6 months
            </span>
          }
        >
          <BookingBarChart data={overview.bookingSeries} />
        </AdminCard>

        <AdminCard className="lg:col-span-5" title="Bookings by status" subtitle="Current pipeline across all partners">
          <StatusDonut data={overview.statusDistribution} />
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <AdminCard
          className="lg:col-span-8"
          title="Monthly revenue"
          subtitle="Successful payments received per month"
          action={
            <div className="text-right">
              <p className="text-[11px] text-[#7a8499]">Last 6 months</p>
              <p className="text-[14px] font-bold text-[#20263A]">{formatMoney(totalRevenue6m)}</p>
            </div>
          }
        >
          <RevenueAreaChart data={overview.revenueSeries} />
        </AdminCard>

        <AdminCard className="lg:col-span-4" title="Most booked packages" subtitle="Top packages by total bookings">
          {overview.popularPackages.length === 0 ? (
            <p className="py-6 text-center text-[12.5px] text-[#6B7488]">No packages yet.</p>
          ) : (
            <ul className="space-y-3">
              {overview.popularPackages.map(({ pkg, bookingsCount, managerName }, index) => (
                <li key={pkg.id} className="flex items-center gap-3">
                  <span className="w-4 shrink-0 text-[11px] font-bold text-[#9aa3b5]">{index + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- package covers may be custom URLs from the mock store */}
                  <img src={pkg.image} alt={pkg.title} className="h-10 w-10 shrink-0 rounded-md border border-[#E4E8F0] object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-[#20263A]">{pkg.title}</p>
                    <p className="truncate text-[11px] text-[#6B7488]">{managerName}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#EEF1F8] px-2 py-0.5 text-[11px] font-semibold text-[#3a4f94]">
                    {bookingsCount} {bookingsCount === 1 ? "booking" : "bookings"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>

      {/* Tables */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <AdminCard
          className="lg:col-span-8"
          title="Recent bookings"
          subtitle="Latest requests across the platform"
          action={
            <Link href="/dashboard/admin/bookings" className={ADMIN_STYLES.btnGhost}>
              View all →
            </Link>
          }
          bodyClassName="px-0 pb-0 sm:px-0 sm:pb-0"
        >
          {overview.recentBookings.length === 0 ? (
            <div className="p-4 sm:p-5">
              <EmptyState theme="admin" icon={CalendarCheck} title="No bookings yet" description="New booking requests will appear here." />
            </div>
          ) : (
            <div className="dash-scroll overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead className={ADMIN_STYLES.tableHead}>
                  <tr>
                    <th className={ADMIN_STYLES.th}>Reference</th>
                    <th className={ADMIN_STYLES.th}>Customer</th>
                    <th className={ADMIN_STYLES.th}>Package / Event</th>
                    <th className={ADMIN_STYLES.th}>Event date</th>
                    <th className={ADMIN_STYLES.th}>Amount</th>
                    <th className={ADMIN_STYLES.th}>Booking</th>
                    <th className={ADMIN_STYLES.th}>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentBookings.map((booking) => {
                    const customer = getUserById(state, booking.customerId);
                    const pkg = getPackageById(state, booking.packageId);
                    return (
                      <tr key={booking.id} className="transition hover:bg-[#F8F9FC]">
                        <td className={`${ADMIN_STYLES.td} font-semibold`}>{booking.reference}</td>
                        <td className={ADMIN_STYLES.td}>
                          <span className="flex items-center gap-2">
                            <Avatar src={customer?.avatar} name={customer?.name ?? "Customer"} size={26} />
                            <span className="max-w-[130px] truncate">{customer?.name ?? "Unknown customer"}</span>
                          </span>
                        </td>
                        <td className={ADMIN_STYLES.td}>
                          <span className="block max-w-[170px] truncate font-medium">{pkg?.title ?? "Package removed"}</span>
                          <span className="block max-w-[170px] truncate text-[11px] text-[#7a8499]">
                            {booking.eventType} · {getCategoryById(state, pkg?.categoryId ?? "")?.name ?? "Uncategorised"}
                          </span>
                        </td>
                        <td className={ADMIN_STYLES.td}>{formatDate(booking.eventDate)}</td>
                        <td className={`${ADMIN_STYLES.td} font-semibold`}>{formatMoney(booking.totalAmount)}</td>
                        <td className={ADMIN_STYLES.td}>
                          <StatusBadge theme="admin" kind="booking" value={booking.status} />
                        </td>
                        <td className={ADMIN_STYLES.td}>
                          <StatusBadge theme="admin" kind="payment" value={booking.paymentStatus} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <AdminCard
          className="lg:col-span-4"
          title="Recent transactions"
          subtitle="Latest payment activity"
          action={
            <Link href="/dashboard/admin/transactions" className={ADMIN_STYLES.btnGhost}>
              View all →
            </Link>
          }
        >
          {overview.recentTransactions.length === 0 ? (
            <p className="py-6 text-center text-[12.5px] text-[#6B7488]">No transactions recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#EEF1F6]">
              {overview.recentTransactions.map((transaction) => {
                const Icon = METHOD_ICONS[transaction.method] ?? Banknote;
                const customer = getUserById(state, transaction.customerId);
                return (
                  <li key={transaction.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-[#EEF1F8] text-[#5269B0]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-[#20263A]">{transaction.packageName}</p>
                      <p className="mt-0.5 truncate text-[11px] text-[#6B7488]">
                        {transaction.id} · {customer?.name ?? "Customer"} · {formatDate(transaction.date)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[12.5px] font-bold text-[#20263A]">{formatMoney(transaction.amount)}</p>
                      <StatusBadge theme="admin" kind="transaction" value={transaction.status} className="mt-1" />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminCard>
      </div>

      {/* Awaiting payment footnote, only shown when something is outstanding */}
      {overview.awaitingPayment.length > 0 ? (
        <p className="mt-4 text-[12px] text-[#6B7488]">
          <span className="font-semibold text-[#9a5f0a]">
            {overview.awaitingPayment.length} completed {overview.awaitingPayment.length === 1 ? "event is" : "events are"} awaiting payment
          </span>{" "}
          totalling {formatMoney(overview.awaitingPayment.reduce((sum, booking) => sum + booking.totalAmount, 0))}. Customers pay from their own
          dashboard once an event is marked completed.
        </p>
      ) : null}
    </div>
  );
}
