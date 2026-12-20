import { Check, XCircle } from "lucide-react";
import type { Booking } from "@/lib/types";
import { BOOKING_STEPS, bookingStatusLabel, bookingStepIndex, cn } from "@/lib/utils";

function isClosed(booking: Booking) {
  return booking.status === "cancelled" || booking.status === "rejected";
}

/** Compact segmented progress indicator for booking cards. */
export function BookingProgressMini({ booking }: { booking: Booking }) {
  if (isClosed(booking)) {
    return (
      <p className="flex items-center gap-1.5 text-[12px] text-[#8d9088]">
        <XCircle className="h-3.5 w-3.5 shrink-0 text-[#b0382c]" />
        {bookingStatusLabel(booking.status)} — this event will not take place.
      </p>
    );
  }

  const index = Math.max(0, bookingStepIndex(booking.status));
  const isComplete = booking.status === "completed";

  return (
    <div>
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {BOOKING_STEPS.map((step, stepIndex) => {
          const reached = stepIndex <= index;
          const current = stepIndex === index;
          return (
            <span
              key={step.key}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                !reached ? "bg-[#EFEAE0]" : isComplete || !current ? "bg-[#727C58]" : "bg-[#C77B58]",
              )}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11.5px]">
        <span className="font-medium text-[#242722]">{bookingStatusLabel(booking.status)}</span>
        <span className="text-[#8d9088]">
          Step {index + 1} of {BOOKING_STEPS.length}
        </span>
      </div>
    </div>
  );
}

/** Full five-step stepper used on the booking detail page. */
export function BookingStepper({ booking }: { booking: Booking }) {
  if (isClosed(booking)) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-[#e4c4b6] bg-[#C77B5812] px-4 py-3.5">
        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#a4543a]" />
        <div>
          <p className="text-sm font-medium text-[#8f3d26]">
            This booking request was {bookingStatusLabel(booking.status).toLowerCase()}.
          </p>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#7a5a4c]">
            No event has been scheduled and no payment is due. You can explore other packages to plan a new celebration.
          </p>
        </div>
      </div>
    );
  }

  const index = Math.max(0, bookingStepIndex(booking.status));
  const completed = booking.status === "completed";

  return (
    <div>
      {/* Horizontal stepper on tablet and desktop */}
      <ol className="relative hidden sm:grid sm:grid-cols-5">
        <span className="absolute left-[10%] right-[10%] top-4 h-[2px] bg-[#EFEAE0]" aria-hidden="true" />
        <span
          className="absolute left-[10%] top-4 h-[2px] bg-[#727C58] transition-all"
          style={{ width: `${(index / (BOOKING_STEPS.length - 1)) * 80}%` }}
          aria-hidden="true"
        />
        {BOOKING_STEPS.map((step, stepIndex) => {
          const done = stepIndex < index || (completed && stepIndex <= index);
          const current = stepIndex === index && !completed;
          return (
            <li key={step.key} className="relative flex flex-col items-center px-1 text-center">
              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-[12px] font-semibold transition",
                  done
                    ? "border-[#727C58] bg-[#727C58] text-white"
                    : current
                      ? "border-[#C77B58] bg-[#C77B58] text-white ring-4 ring-[#C77B58]/20"
                      : "border-[#E8E2D6] bg-white text-[#9a9d94]",
                )}
              >
                {done ? <Check className="h-4 w-4" /> : stepIndex + 1}
              </span>
              <p className={cn("mt-2 text-[13px] font-medium", done || current ? "text-[#242722]" : "text-[#8d9088]")}>
                {step.label}
              </p>
              <p className="mt-0.5 max-w-[150px] text-[11.5px] leading-snug text-[#8d9088]">{step.description}</p>
            </li>
          );
        })}
      </ol>

      {/* Vertical stepper on mobile */}
      <ol className="sm:hidden">
        {BOOKING_STEPS.map((step, stepIndex) => {
          const done = stepIndex < index || (completed && stepIndex <= index);
          const current = stepIndex === index && !completed;
          const last = stepIndex === BOOKING_STEPS.length - 1;
          return (
            <li key={step.key} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-semibold",
                    done
                      ? "border-[#727C58] bg-[#727C58] text-white"
                      : current
                        ? "border-[#C77B58] bg-[#C77B58] text-white ring-4 ring-[#C77B58]/20"
                        : "border-[#E8E2D6] bg-white text-[#9a9d94]",
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : stepIndex + 1}
                </span>
                {!last ? <span className={cn("my-1 w-[2px] flex-1", done ? "bg-[#727C58]" : "bg-[#EFEAE0]")} /> : null}
              </div>
              <div className={cn(last ? "pb-0" : "pb-4")}>
                <p className={cn("text-[13.5px] font-medium leading-tight", done || current ? "text-[#242722]" : "text-[#8d9088]")}>
                  {step.label}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-[#8d9088]">{step.description}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
