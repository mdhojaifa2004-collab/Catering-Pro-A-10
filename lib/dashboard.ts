import type {
  Booking,
  BookingStatus,
  CateringPackage,
  Category,
  Manager,
  StoreState,
  Transaction,
  User,
} from "./types";
import {
  isActiveEvent,
  isAwaitingPayment,
  isUpcomingEvent,
  monthKey,
  monthLabel,
} from "./utils";

/**
 * Temporary dashboard selectors and analytics.
 *
 * There is no backend API yet in this project, so every number shown in the
 * dashboards is derived from the existing local mock store (`lib/store.tsx`).
 * When the Express + MongoDB API is connected, replace these helpers with
 * real aggregation responses instead of changing page components.
 */

export type DashboardTheme = "admin" | "customer" | "manager";

export interface MonthPoint {
  key: string;
  label: string;
  value: number;
}

export interface StatusSlice {
  key: string;
  label: string;
  value: number;
}

/** Simple time-of-day greeting used by the customer and manager overviews. */
export function greetingForNow() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function sortBookingsNewest(bookings: Booking[]) {
  return [...bookings].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
  );
}

export function sortTransactionsNewest(transactions: Transaction[]) {
  return [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  );
}

/** Last `count` calendar months, oldest first, ending with the current month. */
export function lastMonthBuckets(count = 6) {
  const now = new Date();
  const buckets: { key: string; label: string }[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    buckets.push({ key, label: monthLabel(key) });
  }
  return buckets;
}

export function monthlyBookings(bookings: Booking[], count = 6): MonthPoint[] {
  return lastMonthBuckets(count).map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    value: bookings.filter((booking) => monthKey(booking.createdAt) === bucket.key).length,
  }));
}

export function monthlyRevenue(transactions: Transaction[], count = 6): MonthPoint[] {
  return lastMonthBuckets(count).map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    value: transactions
      .filter((transaction) => transaction.status === "successful" && monthKey(transaction.date) === bucket.key)
      .reduce((total, transaction) => total + transaction.amount, 0),
  }));
}

export function getUserById(state: StoreState, userId?: string | null): User | null {
  if (!userId) return null;
  return state.users.find((user) => user.id === userId) ?? null;
}

export function getManagerById(state: StoreState, managerId?: string | null): Manager | null {
  if (!managerId) return null;
  return state.managers.find((manager) => manager.id === managerId) ?? null;
}

export function getPackageById(state: StoreState, packageId: string): CateringPackage | null {
  return state.packages.find((pkg) => pkg.id === packageId) ?? null;
}

export function getCategoryById(state: StoreState, categoryId: string): Category | null {
  return state.categories.find((category) => category.id === categoryId) ?? null;
}

export function dateParts(value: string) {
  const date = new Date(`${value.length === 10 ? `${value}T12:00:00` : value}`);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "--" };
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: date.toLocaleString("en-US", { month: "short" }),
  };
}

export function formatLongDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/* -------------------------------------------------------------------------- */
/*                               Customer view                                */
/* -------------------------------------------------------------------------- */

export interface CustomerOverview {
  bookings: Booking[];
  transactions: Transaction[];
  stats: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    totalPaid: number;
  };
  upcoming: Booking | null;
  awaitingPayment: Booking[];
  statusBreakdown: StatusSlice[];
}

export function getCustomerOverview(state: StoreState, userId: string): CustomerOverview {
  const bookings = sortBookingsNewest(state.bookings.filter((booking) => booking.customerId === userId));
  const transactions = sortTransactionsNewest(
    state.transactions.filter((transaction) => transaction.customerId === userId),
  );
  const successful = transactions.filter((transaction) => transaction.status === "successful");
  const upcoming = bookings
    .filter(isUpcomingEvent)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0] ?? null;

  const closed = bookings.filter((booking) => booking.status === "cancelled" || booking.status === "rejected").length;

  return {
    bookings,
    transactions,
    stats: {
      total: bookings.length,
      pending: bookings.filter((booking) => booking.status === "pending").length,
      confirmed: bookings.filter((booking) => isActiveEvent(booking.status)).length,
      completed: bookings.filter((booking) => booking.status === "completed").length,
      totalPaid: successful.reduce((sum, transaction) => sum + transaction.amount, 0),
    },
    upcoming,
    awaitingPayment: bookings.filter(isAwaitingPayment),
    statusBreakdown: [
      { key: "pending", label: "Pending", value: bookings.filter((b) => b.status === "pending").length },
      { key: "active", label: "Confirmed", value: bookings.filter((b) => isActiveEvent(b.status)).length },
      { key: "completed", label: "Completed", value: bookings.filter((b) => b.status === "completed").length },
      { key: "closed", label: "Cancelled / Rejected", value: closed },
    ],
  };
}

/* -------------------------------------------------------------------------- */
/*                                Manager view                                */
/* -------------------------------------------------------------------------- */

export interface ManagerOverview {
  packages: CateringPackage[];
  bookings: Booking[];
  transactions: Transaction[];
  stats: {
    packages: number;
    totalRequests: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalRevenue: number;
    successfulTransactions: number;
    awaitingCount: number;
    awaitingAmount: number;
  };
  revenueSeries: MonthPoint[];
  currentMonthRevenue: number;
  previousMonthRevenue: number;
  revenueGrowth: number | null;
  pipeline: {
    confirmed: number;
    preparation: number;
    inProgress: number;
    completed: number;
  };
  statusDistribution: StatusSlice[];
  recentRequests: Booking[];
  upcomingEvents: Booking[];
  awaitingPayment: Booking[];
  nextEvent: Booking | null;
  eventsThisWeek: number;
}

export function getManagerOverview(state: StoreState, managerId: string): ManagerOverview {
  const packages = state.packages.filter((pkg) => pkg.managerId === managerId);
  const bookings = sortBookingsNewest(state.bookings.filter((booking) => booking.managerId === managerId));
  const bookingIds = new Set(bookings.map((booking) => booking.id));
  const transactions = sortTransactionsNewest(
    state.transactions.filter(
      (transaction) => transaction.managerId === managerId || bookingIds.has(transaction.bookingId),
    ),
  );
  const successful = transactions.filter((transaction) => transaction.status === "successful");
  const awaitingPayment = bookings.filter(isAwaitingPayment);
  const upcomingEvents = bookings
    .filter(isUpcomingEvent)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const revenueSeries = monthlyRevenue(transactions, 6);
  const currentMonthRevenue = revenueSeries[revenueSeries.length - 1]?.value ?? 0;
  const previousMonthRevenue = revenueSeries[revenueSeries.length - 2]?.value ?? 0;
  const confirmedBookings = bookings.filter((booking) => isActiveEvent(booking.status)).length;
  const weekAhead = new Date();
  weekAhead.setDate(weekAhead.getDate() + 7);
  const weekKey = `${weekAhead.getFullYear()}-${String(weekAhead.getMonth() + 1).padStart(2, "0")}-${String(weekAhead.getDate()).padStart(2, "0")}`;
  const todayKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;

  return {
    packages,
    bookings,
    transactions,
    stats: {
      packages: packages.length,
      totalRequests: bookings.length,
      pendingRequests: bookings.filter((booking) => booking.status === "pending").length,
      confirmedBookings,
      completedEvents: bookings.filter((booking) => booking.status === "completed").length,
      totalRevenue: successful.reduce((sum, transaction) => sum + transaction.amount, 0),
      successfulTransactions: successful.length,
      awaitingCount: awaitingPayment.length,
      awaitingAmount: awaitingPayment.reduce((sum, booking) => sum + booking.totalAmount, 0),
    },
    revenueSeries,
    currentMonthRevenue,
    previousMonthRevenue,
    revenueGrowth:
      previousMonthRevenue > 0
        ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
        : null,
    pipeline: {
      confirmed: bookings.filter((booking) => booking.status === "confirmed").length,
      preparation: bookings.filter((booking) => booking.status === "preparation").length,
      inProgress: bookings.filter((booking) => booking.status === "in_progress").length,
      completed: bookings.filter((booking) => booking.status === "completed").length,
    },
    statusDistribution: [
      { key: "completed", label: "Completed", value: bookings.filter((b) => b.status === "completed").length },
      { key: "active", label: "Confirmed", value: confirmedBookings },
      { key: "pending", label: "Pending", value: bookings.filter((b) => b.status === "pending").length },
      { key: "rejected", label: "Rejected", value: bookings.filter((b) => b.status === "rejected").length },
      { key: "cancelled", label: "Cancelled", value: bookings.filter((b) => b.status === "cancelled").length },
    ],
    recentRequests: bookings.filter((booking) => booking.status === "pending").slice(0, 3),
    upcomingEvents: upcomingEvents.slice(0, 4),
    awaitingPayment,
    nextEvent: upcomingEvents[0] ?? null,
    eventsThisWeek: upcomingEvents.filter(
      (booking) => booking.eventDate >= todayKey && booking.eventDate <= weekKey,
    ).length,
  };
}

/* -------------------------------------------------------------------------- */
/*                                 Admin view                                 */
/* -------------------------------------------------------------------------- */

export interface AdminOverview {
  customers: User[];
  managers: Manager[];
  packages: CateringPackage[];
  bookings: Booking[];
  transactions: Transaction[];
  stats: {
    customers: number;
    managers: number;
    packages: number;
    totalBookings: number;
    completedEvents: number;
    revenueReceived: number;
  };
  revenueSeries: MonthPoint[];
  bookingSeries: MonthPoint[];
  statusDistribution: StatusSlice[];
  popularPackages: { pkg: CateringPackage; bookingsCount: number; managerName: string }[];
  recentBookings: Booking[];
  recentTransactions: Transaction[];
  awaitingPayment: Booking[];
  summary: {
    successfulTransactions: number;
    pendingTransactions: number;
    failedTransactions: number;
    refundedTransactions: number;
    averageBookingValue: number;
    activeManagers: number;
    publishedPackages: number;
  };
}

export function getAdminOverview(state: StoreState): AdminOverview {
  const customers = state.users.filter((user) => user.role === "customer");
  const managers = state.managers;
  const packages = state.packages;
  const bookings = state.bookings;
  const transactions = state.transactions;
  const successful = transactions.filter((transaction) => transaction.status === "successful");
  const validBookings = bookings.filter(
    (booking) => booking.status !== "rejected" && booking.status !== "cancelled",
  );
  const bookingStatuses: BookingStatus[] = [
    "pending",
    "confirmed",
    "preparation",
    "in_progress",
    "completed",
    "rejected",
    "cancelled",
  ];

  return {
    customers,
    managers,
    packages,
    bookings,
    transactions,
    stats: {
      customers: customers.length,
      managers: managers.length,
      packages: packages.length,
      totalBookings: bookings.length,
      completedEvents: bookings.filter((booking) => booking.status === "completed").length,
      revenueReceived: successful.reduce((sum, transaction) => sum + transaction.amount, 0),
    },
    revenueSeries: monthlyRevenue(transactions, 6),
    bookingSeries: monthlyBookings(bookings, 6),
    statusDistribution: bookingStatuses.map((status) => ({
      key: status,
      label: status === "in_progress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1),
      value: bookings.filter((booking) => booking.status === status).length,
    })),
    popularPackages: packages
      .map((pkg) => ({
        pkg,
        bookingsCount: bookings.filter((booking) => booking.packageId === pkg.id).length,
        managerName: managers.find((manager) => manager.id === pkg.managerId)?.businessName ?? "Unknown partner",
      }))
      .sort((a, b) => b.bookingsCount - a.bookingsCount)
      .slice(0, 5),
    recentBookings: sortBookingsNewest(bookings).slice(0, 5),
    recentTransactions: sortTransactionsNewest(transactions).slice(0, 5),
    awaitingPayment: bookings.filter(isAwaitingPayment),
    summary: {
      successfulTransactions: successful.length,
      pendingTransactions: transactions.filter((transaction) => transaction.status === "pending").length,
      failedTransactions: transactions.filter((transaction) => transaction.status === "failed").length,
      refundedTransactions: transactions.filter((transaction) => transaction.status === "refunded").length,
      averageBookingValue:
        validBookings.length > 0
          ? Math.round(
              validBookings.reduce((sum, booking) => sum + booking.totalAmount, 0) / validBookings.length,
            )
          : 0,
      activeManagers: managers.filter((manager) => manager.status === "active").length,
      publishedPackages: packages.filter((pkg) => pkg.status === "published").length,
    },
  };
}

/* -------------------------------------------------------------------------- */
/*                             Small lookup helpers                           */
/* -------------------------------------------------------------------------- */

export function customerStatsFor(state: StoreState, userId: string) {
  const bookings = state.bookings.filter((booking) => booking.customerId === userId);
  const paid = state.transactions
    .filter((transaction) => transaction.customerId === userId && transaction.status === "successful")
    .reduce((sum, transaction) => sum + transaction.amount, 0);
  return { bookingsCount: bookings.length, totalPaid: paid };
}

export function managerStatsFor(state: StoreState, managerId: string) {
  const packages = state.packages.filter((pkg) => pkg.managerId === managerId);
  const bookings = state.bookings.filter((booking) => booking.managerId === managerId);
  return { packagesCount: packages.length, bookingsCount: bookings.length };
}
