"use client";

import { useState, useEffect } from "react";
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
  Loader2,
} from "lucide-react";
import type { MonthPoint, StatusSlice } from "@/lib/dashboard";
import {
  formatLongDate,
  greetingForNow,
} from "@/lib/dashboard";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import type { Booking, PackageStatus, PaymentMethod, Transaction } from "@/lib/types";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { CoverImage } from "@/components/dashboard/shared/CoverImage";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminStatCard } from "@/components/dashboard/admin/AdminUi";
import { BookingBarChart, RevenueAreaChart, StatusDonut } from "@/components/dashboard/admin/AdminCharts";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";
import { apiRequest, getAuthToken } from "@/lib/api";

const METHOD_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  Card: CreditCard,
  bKash: Smartphone,
  Nagad: Smartphone,
  "Bank Transfer": Landmark,
};

interface OverviewCustomer {
  id: string;
  name: string;
  email: string;
  avatar: string;
  status: string;
  joinedAt: string;
}

interface OverviewManager {
  id: string;
  businessName: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
}

interface OverviewPackage {
  id: string;
  title: string;
  categoryId: string;
  pricePerPerson: number;
  image: string;
  status: PackageStatus;
}

interface PopularPackageRow {
  pkg: { id: string; title: string; image: string; categoryId: string };
  bookingsCount: number;
  managerName: string;
}

interface OverviewSummary {
  successfulTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  refundedTransactions: number;
  averageBookingValue: number;
  activeManagers: number;
  publishedPackages: number;
}

interface AdminOverviewResponse {
  stats: {
    customers: number;
    managers: number;
    packages: number;
    totalBookings: number;
    completedEvents: number;
    revenueReceived: number;
  };
  customers?: OverviewCustomer[];
  managers?: OverviewManager[];
  packages?: OverviewPackage[];
  bookings?: Booking[];
  transactions?: Transaction[];
  recentTransactions?: Transaction[];
  revenueSeries?: MonthPoint[];
  bookingSeries?: MonthPoint[];
  statusCounts?: Record<string, number>;
  popularPackages?: PopularPackageRow[];
  summary?: OverviewSummary;
}

interface AdminOverviewData {
  stats: AdminOverviewResponse["stats"];
  customers: OverviewCustomer[];
  managers: OverviewManager[];
  packages: OverviewPackage[];
  bookings: Booking[];
  transactions: Transaction[];
  revenueSeries: MonthPoint[];
  bookingSeries: MonthPoint[];
  statusDistribution: StatusSlice[];
  popularPackages: PopularPackageRow[];
  recentBookings: Booking[];
  recentTransactions: Transaction[];
  awaitingPayment: Booking[];
  summary: OverviewSummary;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const token = await getAuthToken();
        const result = await apiRequest<AdminOverviewResponse>("/api/admin/overview", { token });
        if (!result.ok || !result.data) {
          throw new Error(result.message || "Failed to load admin overview");
        }
        const json = result.data;
        const bookings = json.bookings ?? [];

        const overview: AdminOverviewData = {
          stats: json.stats,
          customers: json.customers ?? [],
          managers: json.managers ?? [],
          packages: json.packages ?? [],
          bookings,
          transactions: json.transactions ?? [],
          revenueSeries: json.revenueSeries ?? [],
          bookingSeries: json.bookingSeries ?? [],
          statusDistribution: Object.entries(json.statusCounts ?? {}).map(([key, value]) => ({
            key,
            label:
              key === "in_progress"
                ? "In Progress"
                : key.charAt(0).toUpperCase() + key.slice(1),
            value,
          })),
          popularPackages: json.popularPackages ?? [],
          recentBookings: bookings,
          recentTransactions: json.recentTransactions ?? [],
          awaitingPayment: bookings.filter((booking) => booking.paymentStatus === "unpaid"),
          summary: json.summary ?? {
            successfulTransactions: 0,
            pendingTransactions: 0,
            failedTransactions: 0,
            refundedTransactions: 0,
            averageBookingValue: 0,
            activeManagers: 0,
            publishedPackages: 0,
          },
        };

        setData(overview);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Error loading dashboard data.");
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#5269B0]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500 font-semibold">{error ?? "Error loading dashboard data."}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded bg-[#5269B0] px-4 py-2 text-white text-sm font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats, summary } = data;
  const firstName = "Admin";
  const totalRevenue6m = stats.revenueReceived;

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
          hint={`${data.customers.filter((u) => u.status === 'active').length} active`}
          icon={Users}
          tone="blue"
        />
        <AdminStatCard
          label="Total Catering Managers"
          value={formatNumber(stats.managers)}
          hint={`${summary.activeManagers} active partners`}
          icon={ChefHat}
          tone="navy"
        />
        <AdminStatCard
          label="Total Catering Packages"
          value={formatNumber(stats.packages)}
          hint={`${summary.publishedPackages} published`}
          icon={Package}
          tone="blue"
        />
        <AdminStatCard
          label="Total Bookings"
          value={formatNumber(stats.totalBookings)}
          hint={`${data.recentBookings.filter((b) => b.status === 'pending').length} pending`}
          icon={CalendarCheck}
          tone="amber"
        />
        <AdminStatCard
          label="Total Completed Events"
          value={formatNumber(stats.completedEvents)}
          hint=""
          icon={CheckCircle2}
          tone="green"
        />
        <AdminStatCard
          label="Total Revenue Received"
          value={formatMoney(stats.revenueReceived)}
          hint={`${summary.successfulTransactions} successful payments`}
          icon={CircleDollarSign}
          tone="green"
        />
      </div>

      {/* Analytics */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <AdminCard
          className="lg:col-span-7"
          title="Booking analytics"
          subtitle="Bookings created across platform"
          action={
            <span className="rounded-md bg-[#EEF1F8] px-2 py-1 text-[11px] font-medium text-[#4b5a86]">
              All time
            </span>
          }
        >
          <BookingBarChart data={data.bookingSeries} />
        </AdminCard>

        <AdminCard className="lg:col-span-5" title="Bookings by status" subtitle="Current pipeline across all partners">
          <StatusDonut data={data.statusDistribution} />
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <AdminCard
          className="lg:col-span-8"
          title="Monthly revenue"
          subtitle="Successful payments received"
          action={
            <div className="text-right">
              <p className="text-[11px] text-[#7a8499]">Total</p>
              <p className="text-[14px] font-bold text-[#20263A]">{formatMoney(totalRevenue6m)}</p>
            </div>
          }
        >
          <RevenueAreaChart data={data.revenueSeries} />
        </AdminCard>

        <AdminCard className="lg:col-span-4" title="Most booked packages" subtitle="Top packages by total bookings">
          {data.popularPackages.length === 0 ? (
            <p className="py-6 text-center text-[12.5px] text-[#6B7488]">No packages yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.popularPackages.map(({ pkg, bookingsCount, managerName }, index: number) => (
                <li key={pkg.id || index} className="flex items-center gap-3">
                  <span className="w-4 shrink-0 text-[11px] font-bold text-[#9aa3b5]">{index + 1}</span>
                  <CoverImage
                    src={pkg.image}
                    alt={pkg.title}
                    className="h-10 w-10 shrink-0 rounded-md border border-[#E4E8F0] object-cover"
                  />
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
          {data.recentBookings.length === 0 ? (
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
                  {data.recentBookings.map((booking) => {
                    const customer = data.customers.find((c) => c.id === booking.customerId || c.email === booking.customerId);
                    const pkg = data.packages.find((p) => p.id === booking.packageId);
                    return (
                      <tr key={booking.id} className="transition hover:bg-[#F8F9FC]">
                        <td className={`${ADMIN_STYLES.td} font-semibold`}>{booking.reference}</td>
                        <td className={ADMIN_STYLES.td}>
                          <span className="flex items-center gap-2">
                            <Avatar src={customer?.avatar} name={customer?.name ?? booking.customerId} size={26} />
                            <span className="max-w-[130px] truncate">{customer?.name ?? booking.customerId}</span>
                          </span>
                        </td>
                        <td className={ADMIN_STYLES.td}>
                          <span className="block max-w-[170px] truncate font-medium">{pkg?.title ?? booking.packageName ?? "Package"}</span>
                          <span className="block max-w-[170px] truncate text-[11px] text-[#7a8499]">
                            {booking.eventType}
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
          {data.recentTransactions.length === 0 ? (
            <p className="py-6 text-center text-[12.5px] text-[#6B7488]">No transactions recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#EEF1F6]">
              {data.recentTransactions.map((transaction) => {
                const Icon = METHOD_ICONS[transaction.method as PaymentMethod] ?? Banknote;
                const customer = data.customers.find((c) => c.id === transaction.customerId);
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

      {/* Awaiting payment footnote */}
      {data.awaitingPayment.length > 0 ? (
        <p className="mt-4 text-[12px] text-[#6B7488]">
          <span className="font-semibold text-[#9a5f0a]">
            {data.awaitingPayment.length} {data.awaitingPayment.length === 1 ? "booking is" : "bookings are"} awaiting payment
          </span>{" "}
          totalling {formatMoney(data.awaitingPayment.reduce((sum, booking) => sum + booking.totalAmount, 0))}.
        </p>
      ) : null}
    </div>
  );
}
