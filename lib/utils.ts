import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  Booking,
  BookingStatus,
  ManagerStatus,
  PackageStatus,
  PaymentStatus,
  TransactionStatus,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(value: number, compact = false) {
  if (compact && value >= 100000) {
    return `৳${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L`;
  }
  return `৳${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)}`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatDate(value: string | Date, opts?: Intl.DateTimeFormatOptions) {
  const date = typeof value === "string" ? new Date(`${value.length === 10 ? `${value}T12:00:00` : value}`) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", opts ?? { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function formatShortDate(value: string | Date) {
  return formatDate(value, { day: "2-digit", month: "short" });
}

export function formatDateTime(value: string) {
  return formatDate(value, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function daysUntil(dateStr: string) {
  const target = new Date(`${dateStr}T12:00:00`).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime();
  return Math.round((target - today) / 86400000);
}

export function relativeDay(dateStr: string) {
  const diff = daysUntil(dateStr);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1) return `In ${diff} days`;
  return `${Math.abs(diff)} days ago`;
}

export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isoDaysFromNow(offset: number) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return toISODate(d);
}

export function monthKey(dateStr: string) {
  const d = new Date(`${dateStr.length === 10 ? `${dateStr}T12:00:00` : dateStr}`);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(y, m - 1, 1));
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function bookingStatusLabel(status: BookingStatus) {
  return {
    pending: "Pending",
    confirmed: "Confirmed",
    preparation: "Preparation",
    in_progress: "In Progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
  }[status];
}

export function paymentStatusLabel(status: PaymentStatus) {
  return {
    unpaid: "Unpaid",
    pending: "Pending",
    paid: "Paid",
    refunded: "Refunded",
    failed: "Failed",
  }[status];
}

export function packageStatusLabel(status: PackageStatus) {
  return { published: "Published", draft: "Draft", archived: "Archived" }[status];
}

export function transactionStatusLabel(status: TransactionStatus) {
  return { successful: "Successful", pending: "Pending", failed: "Failed", refunded: "Refunded" }[status];
}

export function managerStatusLabel(status: ManagerStatus) {
  return { active: "Active", inactive: "Inactive" }[status];
}

export const BOOKING_STEPS: { key: BookingStatus; label: string; description: string }[] = [
  { key: "pending", label: "Pending", description: "Request sent to the caterer" },
  { key: "confirmed", label: "Confirmed", description: "Caterer accepted your booking" },
  { key: "preparation", label: "Preparation", description: "Menu planning & kitchen prep" },
  { key: "in_progress", label: "In Progress", description: "Service is underway at your venue" },
  { key: "completed", label: "Completed", description: "Event delivered — payment now due" },
];

export function bookingStepIndex(status: BookingStatus) {
  const index = BOOKING_STEPS.findIndex((s) => s.key === status);
  return index === -1 ? -1 : index;
}

export function isAwaitingPayment(booking: Booking) {
  return booking.status === "completed" && booking.paymentStatus !== "paid" && booking.paymentStatus !== "refunded";
}

export function isActiveEvent(status: BookingStatus) {
  return status === "confirmed" || status === "preparation" || status === "in_progress";
}

export function isUpcomingEvent(booking: Booking) {
  return isActiveEvent(booking.status) && daysUntil(booking.eventDate) >= 0;
}

export function nextEventStatus(status: BookingStatus): BookingStatus | null {
  if (status === "confirmed") return "preparation";
  if (status === "preparation") return "in_progress";
  if (status === "in_progress") return "completed";
  return null;
}

export function nextEventLabel(status: BookingStatus) {
  const next = nextEventStatus(status);
  if (!next) return null;
  return { preparation: "Start Preparation", in_progress: "Start Event Service", completed: "Mark Event Completed" }[next as "preparation" | "in_progress" | "completed"];
}

export function slugify(text: string) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}
