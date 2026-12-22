"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarHeart,
  CheckCircle2,
  Clock3,
  Hourglass,
  MapPin,
  PartyPopper,
  Users,
  Wallet,
} from "lucide-react";
import type { Booking, CateringPackage, Manager } from "@/lib/types";
import { greetingForNow, type StatusSlice } from "@/lib/dashboard";
import { isAwaitingPayment, formatDate, formatMoney, relativeDay, daysUntil } from "@/lib/utils";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { EmptyState } from "@/components/dashboard/shared/States";
import { CoverImage } from "@/components/dashboard/shared/CoverImage";
import { BookingProgressMini } from "@/components/dashboard/customer/BookingProgress";
import {
  CustomerPageHeader,
  CustomerPanel,
  CustomerStatCard,
} from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";
import { apiRequest, getAuthToken } from "@/lib/api";

const BREAKDOWN_COLORS: Record<string, string> = {
  pending: "#C77B58",
  active: "#727C58",
  completed: "#4f7a4a",
  closed: "#b9b3a7",
};

interface CustomerOverviewData {
  currentUser: { id: string; name: string; email: string; role: string } | null;
  stats: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    totalPaid: number;
  };
  bookings: Booking[];
  awaitingPayment: Booking[];
  upcoming: Booking | null;
  statusBreakdown?: StatusSlice[];
  packages: CateringPackage[];
  managers: Manager[];
}

export default function CustomerOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overviewData, setOverviewData] = useState<CustomerOverviewData | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const token = await getAuthToken();
        const result = await apiRequest<CustomerOverviewData>("/api/customer/overview", { token });
        if (!result.ok || !result.data) {
          throw new Error(result.message || "Failed to load customer overview");
        }
        setOverviewData(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load customer overview");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-sm text-[#7a7d74]">Loading your dashboard overview...</p>
      </div>
    );
  }

  if (error || !overviewData) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="font-semibold">Unable to load dashboard overview</p>
        <p className="mt-1 text-sm">{error || "Please check your connection and try again."}</p>
      </div>
    );
  }

  const { stats, bookings, awaitingPayment, upcoming, currentUser, packages, managers, statusBreakdown } = overviewData;
  const firstName = currentUser?.name?.split(" ")[0] ?? "there";

  const recentBookings = bookings.slice(0, 3);
  const awaitingTotal = awaitingPayment.reduce((sum, booking) => sum + booking.totalAmount, 0);
  const breakdownSlices = statusBreakdown ?? [];
  const breakdownTotal = breakdownSlices.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <div>
      <CustomerPageHeader
        eyebrow="Overview"
        title={`${greetingForNow()}, ${firstName}.`}
        subtitle="A calm view of every celebration you have planned with CaterPro."
        actions={
          <>
            <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnOutlineSm}>
              <CalendarDays className="h-4 w-4" />
              My bookings
            </Link>
            <Link href="/dashboard/customer/packages" className={CUSTOMER_STYLES.btnAccentSm}>
              Explore packages
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {/* Awaiting payment callout — links only to completed events. */}
      {awaitingPayment.length > 0 ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e4c4b6] bg-[#C77B5814] px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C77B58] text-white">
              <Wallet className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="text-[14px] font-semibold text-[#7a3f24]">
                {awaitingPayment.length === 1
                  ? "1 completed event is awaiting payment"
                  : `${awaitingPayment.length} completed events are awaiting payment`}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#8a6452]">
                {formatMoney(awaitingTotal)} total due. Payment unlocks once the caterer marks an event as completed.
              </p>
            </div>
          </div>
          <Link
            href={`/dashboard/customer/bookings/${awaitingPayment[0].id}`}
            className={CUSTOMER_STYLES.btnAccentSm}
          >
            Pay {formatMoney(awaitingPayment[0].totalAmount)}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : null}

      {/* Five key stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <CustomerStatCard
          label="Total Bookings"
          value={stats.total}
          hint="Every request you have placed"
          icon={CalendarDays}
          tone="charcoal"
        />
        <CustomerStatCard
          label="Pending Requests"
          value={stats.pending}
          hint="Waiting for the caterer to respond"
          icon={Hourglass}
          tone="terra"
        />
        <CustomerStatCard
          label="Confirmed Bookings"
          value={stats.confirmed}
          hint="Accepted and being prepared"
          icon={CheckCircle2}
          tone="olive"
        />
        <CustomerStatCard
          label="Completed Events"
          value={stats.completed}
          hint="Delivered celebrations"
          icon={PartyPopper}
          tone="green"
        />
        <CustomerStatCard
          label="Total Amount Paid"
          value={formatMoney(stats.totalPaid)}
          hint="Successful payments only"
          icon={Wallet}
          tone="amber"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Recent bookings */}
        <div className="space-y-6 lg:col-span-8">
          <CustomerPanel
            title="Recent bookings"
            subtitle="Your latest requests and how far along each one is."
            action={
              <Link href="/dashboard/customer/bookings" className={CUSTOMER_STYLES.btnGhost}>
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {recentBookings.length === 0 ? (
              <EmptyState
                theme="customer"
                icon={CalendarHeart}
                title="No celebrations planned yet"
                description="Browse curated menus from trusted caterers and send your first booking request."
                action={
                  <Link href="/dashboard/customer/packages" className={CUSTOMER_STYLES.btnAccentSm}>
                    Explore packages
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-4">
                {recentBookings.map((booking) => {
                  const pkg = packages.find((item) => item.id === booking.packageId) ?? null;
                  const manager = managers.find((item) => item.id === booking.managerId) ?? null;
                  const awaiting = isAwaitingPayment(booking);
                  return (
                    <li
                      key={booking.id}
                      className="rounded-2xl border border-[#E8E2D6] bg-[#FDFBF7] p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <CoverImage
                          src={pkg?.image}
                          alt={pkg?.title ?? "Catering package"}
                          className="h-36 w-full shrink-0 rounded-xl object-cover sm:h-[104px] sm:w-[136px]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#9a9d94]">
                                {booking.reference}
                              </p>
                              <h3 className="mt-0.5 truncate font-playfair text-[21px] leading-tight text-[#242722]">
                                {pkg?.title ?? "Package removed"}
                              </h3>
                              <p className="mt-0.5 truncate text-[12.5px] text-[#7a7d74]">
                                {manager?.businessName ?? "Catering partner"} · {booking.eventType}
                              </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                              <StatusBadge theme="customer" kind="booking" value={booking.status} />
                              <StatusBadge theme="customer" kind="payment" value={booking.paymentStatus} />
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#6f7269]">
                            <span className="inline-flex items-center gap-1.5">
                              <CalendarDays className="h-3.5 w-3.5 text-[#9a9d94]" />
                              {formatDate(booking.eventDate)}
                              <span className="text-[#9a9d94]">· {relativeDay(booking.eventDate)}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-[#9a9d94]" />
                              {booking.guestCount} guests
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-[#9a9d94]" />
                              <span className="max-w-[160px] truncate">{booking.location}</span>
                            </span>
                          </div>

                          <div className="mt-4">
                            <BookingProgressMini booking={booking} />
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                            <p className="text-[15px] font-semibold text-[#242722]">
                              {formatMoney(booking.totalAmount)}
                              {awaiting ? (
                                <span className="ml-2 text-[11.5px] font-normal text-[#9a4f2f]">payment now due</span>
                              ) : null}
                            </p>
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/dashboard/customer/bookings/${booking.id}`}
                                className={CUSTOMER_STYLES.btnOutlineSm}
                              >
                                View details
                              </Link>
                              {awaiting ? (
                                <Link
                                  href={`/dashboard/customer/bookings/${booking.id}`}
                                  className={CUSTOMER_STYLES.btnAccentSm}
                                >
                                  <Wallet className="h-3.5 w-3.5" />
                                  Pay now
                                </Link>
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
          </CustomerPanel>
        </div>

        {/* Side rail: upcoming event + status breakdown */}
        <div className="space-y-6 lg:col-span-4">
          <CustomerPanel title="Upcoming event" subtitle="The next celebration on your calendar.">
            {upcoming ? (
              <UpcomingCard
                booking={upcoming}
                packageTitle={packages.find((item) => item.id === upcoming.packageId)?.title ?? "Package removed"}
                managerName={managers.find((item) => item.id === upcoming.managerId)?.businessName ?? "Catering partner"}
              />
            ) : (
              <div className="rounded-2xl bg-[#F8F5EF] px-4 py-6 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#727C58]">
                  <Clock3 className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-medium text-[#242722]">Nothing on the calendar yet</p>
                <p className="mx-auto mt-1 max-w-[220px] text-[12.5px] leading-relaxed text-[#7a7d74]">
                  Once a caterer confirms your request, the event will show up here.
                </p>
              </div>
            )}
          </CustomerPanel>

          <CustomerPanel title="Booking mix" subtitle="Where your requests stand today.">
            {breakdownTotal === 0 ? (
              <p className="text-[13px] text-[#7a7d74]">Your booking breakdown will appear after your first request.</p>
            ) : (
              <>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#EFEAE0]" aria-hidden="true">
                  {breakdownSlices.map((slice) =>
                    slice.value > 0 ? (
                      <span
                        key={slice.key}
                        className="h-full"
                        style={{
                          width: `${(slice.value / breakdownTotal) * 100}%`,
                          backgroundColor: BREAKDOWN_COLORS[slice.key] ?? "#b9b3a7",
                        }}
                      />
                    ) : null,
                  )}
                </div>
                <ul className="mt-4 space-y-2.5">
                  {breakdownSlices.map((slice) => (
                    <li key={slice.key} className="flex items-center justify-between text-[13px]">
                      <span className="flex items-center gap-2 text-[#5c5f57]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: BREAKDOWN_COLORS[slice.key] ?? "#b9b3a7" }}
                        />
                        {slice.label}
                      </span>
                      <span className="font-semibold text-[#242722]">{slice.value}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </CustomerPanel>
        </div>
      </div>
    </div>
  );
}

function UpcomingCard({
  booking,
  packageTitle,
  managerName,
}: {
  booking: Booking;
  packageTitle: string;
  managerName: string;
}) {
  const days = daysUntil(booking.eventDate);
  const date = new Date(`${booking.eventDate}T12:00:00`);
  const dayNumber = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });

  return (
    <div className="overflow-hidden rounded-2xl bg-[#242722] text-[#F8F5EF]">
      <div className="flex items-start gap-4 p-5">
        <div className="flex h-[62px] w-[58px] shrink-0 flex-col items-center justify-center rounded-2xl bg-[#C77B58] text-white">
          <span className="font-playfair text-[26px] leading-none">{dayNumber}</span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em]">{month}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#C9C6BC]">
            {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}
          </p>
          <h3 className="mt-1 truncate font-playfair text-[22px] leading-tight">{packageTitle}</h3>
          <p className="mt-0.5 truncate text-[12.5px] text-[#B9B6AC]">
            {booking.eventType} · {managerName}
          </p>
        </div>
      </div>
      <div className="space-y-2 border-t border-white/10 px-5 py-4 text-[12.5px] text-[#D7D5CC]">
        <p className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-[#C77B58]" />
          <span className="truncate">{booking.location}</span>
        </p>
        <p className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-[#C77B58]" />
          {booking.guestCount} guests · {relativeDay(booking.eventDate)}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5">
        <StatusBadge
          theme="customer"
          kind="booking"
          value={booking.status}
          className="!bg-white/10 !text-[#F8F5EF]"
        />
        <Link
          href={`/dashboard/customer/bookings/${booking.id}`}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#E9B79C] transition hover:text-white"
        >
          View booking
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
