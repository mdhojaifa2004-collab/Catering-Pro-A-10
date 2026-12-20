"use client";

import {
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDate, formatDateTime, formatMoney, isAwaitingPayment, relativeDay } from "@/lib/utils";
import { Modal } from "../shared/Modal";
import { StatusBadge } from "../shared/StatusBadge";
import { MANAGER_STYLES } from "../shared/styles";

interface ManagerBookingModalProps {
  bookingId: string | null;
  onClose: () => void;
}

/** Read-only booking / event details for the signed-in manager. */
export function ManagerBookingModal({ bookingId, onClose }: ManagerBookingModalProps) {
  const { state, currentManager } = useStore();
  const booking =
    bookingId && currentManager
      ? state.bookings.find((item) => item.id === bookingId && item.managerId === currentManager.id) ?? null
      : null;

  const customer = booking ? state.users.find((user) => user.id === booking.customerId) ?? null : null;
  const pkg = booking ? state.packages.find((item) => item.id === booking.packageId) ?? null : null;
  const category = pkg ? state.categories.find((item) => item.id === pkg.categoryId) ?? null : null;
  const transaction =
    booking
      ? state.transactions.find((item) => item.bookingId === booking.id && item.status === "successful") ?? null
      : null;
  const latestAttempt =
    booking
      ? state.transactions
          .filter((item) => item.bookingId === booking.id)
          .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
      : null;

  return (
    <Modal
      theme="manager"
      open={booking !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={booking ? `Booking ${booking.reference}` : "Booking details"}
      description={booking ? `${booking.eventType} · Requested ${formatDate(booking.createdAt)}` : undefined}
      size="lg"
      footer={
        <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={onClose}>
          Close
        </button>
      }
    >
      {booking ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge theme="manager" kind="booking" value={booking.status} />
            <StatusBadge theme="manager" kind="payment" value={booking.paymentStatus} />
            {isAwaitingPayment(booking) ? (
              <span className="text-[11.5px] text-[#8a5a1f]">Awaiting payment from the customer</span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF8F3] px-4 py-3.5">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a8f88]">Booking value</p>
              <p className="mt-0.5 font-manrope text-[24px] font-bold leading-none text-[#253D32]">
                {formatMoney(booking.totalAmount)}
              </p>
            </div>
            <p className="text-right text-[12px] leading-relaxed text-[#6f756e]">
              {booking.guestCount} guests × {formatMoney(booking.pricePerPerson)} per guest
              <br />
              Event date {formatDate(booking.eventDate)}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoBox title="Customer" icon={UserRound}>
              <p className="text-[13px] font-semibold text-[#253D32]">{customer?.name ?? "Unknown customer"}</p>
              <p className="mt-1.5 flex items-center gap-2 text-[12.5px] text-[#4c514b]">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                <span className="truncate">{customer?.email ?? "No email on file"}</span>
              </p>
              <p className="mt-1 flex items-center gap-2 text-[12.5px] text-[#4c514b]">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                {customer?.phone || "No phone on file"}
              </p>
              {customer?.address ? (
                <p className="mt-1 flex items-start gap-2 text-[12.5px] leading-snug text-[#4c514b]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                  <span>{customer.address}</span>
                </p>
              ) : null}
            </InfoBox>

            <InfoBox title="Event" icon={CalendarDays}>
              <p className="flex items-center gap-2 text-[12.5px] text-[#4c514b]">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                {formatDate(booking.eventDate)} · {relativeDay(booking.eventDate)}
              </p>
              <p className="mt-1 flex items-center gap-2 text-[12.5px] text-[#4c514b]">
                <Users className="h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                {booking.guestCount} guests
              </p>
              <p className="mt-1 flex items-start gap-2 text-[12.5px] leading-snug text-[#4c514b]">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                <span>{booking.location}</span>
              </p>
              <p className="mt-1 flex items-center gap-2 text-[12.5px] text-[#4c514b]">
                <UtensilsCrossed className="h-3.5 w-3.5 shrink-0 text-[#9aa09a]" />
                {booking.eventType}
              </p>
            </InfoBox>

            <InfoBox title="Package" icon={UtensilsCrossed}>
              <p className="text-[13px] font-semibold text-[#253D32]">{pkg?.title ?? "Package removed"}</p>
              <p className="mt-1 text-[12.5px] text-[#6f756e]">{category?.name ?? "Uncategorised"}</p>
              <p className="mt-1 text-[12.5px] text-[#6f756e]">
                {pkg ? `${pkg.menu.length} menu items · ${pkg.minGuests}–${pkg.maxGuests} guests` : "Menu unavailable"}
              </p>
            </InfoBox>

            <InfoBox title="Payment status" icon={Wallet}>
              <p className="flex items-center gap-2 text-[12.5px] text-[#4c514b]">
                <StatusBadge theme="manager" kind="payment" value={booking.paymentStatus} />
              </p>
              {transaction ? (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4c514b]">
                  {transaction.id} · {transaction.method} · {formatDate(transaction.date)}
                </p>
              ) : (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6f756e]">
                  {latestAttempt
                    ? `Last attempt ${latestAttempt.status} (${latestAttempt.id}). Payment is collected from the customer dashboard.`
                    : "No successful payment yet. Customers pay after the event is completed."}
                </p>
              )}
            </InfoBox>
          </div>

          <InfoBox title="Special requirements" icon={ShieldCheck}>
            <p className="text-[12.5px] leading-relaxed text-[#4c514b]">
              {booking.specialRequirements || "The customer did not add any special requirements."}
            </p>
          </InfoBox>

          <p className="flex items-center gap-1.5 text-[11.5px] text-[#8a8f88]">
            <Clock3 className="h-3.5 w-3.5" />
            Last updated {formatDateTime(booking.updatedAt)}
          </p>
        </div>
      ) : null}
    </Modal>
  );
}

function InfoBox({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E6E2D6] bg-white p-3.5">
      <p className="mb-2 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#8a8f88]">
        <Icon className="h-3.5 w-3.5 text-[#D69A62]" />
        {title}
      </p>
      {children}
    </div>
  );
}
