import type {
  BookingStatus,
  ManagerStatus,
  PackageStatus,
  PaymentStatus,
  TransactionStatus,
} from "@/lib/types";
import {
  bookingStatusLabel,
  cn,
  managerStatusLabel,
  packageStatusLabel,
  paymentStatusLabel,
  transactionStatusLabel,
} from "@/lib/utils";
import type { DashboardTheme } from "@/lib/dashboard";

type BadgeKind = "booking" | "payment" | "transaction" | "package" | "manager";

interface StatusBadgeProps {
  theme: DashboardTheme;
  kind: BadgeKind;
  value: string;
  className?: string;
}

function labelFor(kind: BadgeKind, value: string) {
  switch (kind) {
    case "booking":
      return bookingStatusLabel(value as BookingStatus);
    case "payment":
      return paymentStatusLabel(value as PaymentStatus);
    case "transaction":
      return transactionStatusLabel(value as TransactionStatus);
    case "package":
      return packageStatusLabel(value as PackageStatus);
    case "manager":
      return managerStatusLabel(value as ManagerStatus);
    default:
      return value;
  }
}

function classesFor(theme: DashboardTheme, kind: BadgeKind, value: string) {
  if (theme === "admin") {
    const map: Record<BadgeKind, Record<string, string>> = {
      booking: {
        pending: "bg-[#D98A1F22] text-[#9a5f0a]",
        confirmed: "bg-[#5269B01f] text-[#3a4f94]",
        preparation: "bg-[#5269B026] text-[#3a4f94]",
        in_progress: "bg-[#202A441f] text-[#202A44]",
        completed: "bg-[#1F9D6B1c] text-[#12744e]",
        rejected: "bg-[#D0443B1c] text-[#a32f27]",
        cancelled: "bg-[#6B748822] text-[#4b5466]",
      },
      payment: {
        paid: "bg-[#1F9D6B1c] text-[#12744e]",
        pending: "bg-[#D98A1F22] text-[#9a5f0a]",
        unpaid: "bg-[#D98A1F1c] text-[#9a5f0a]",
        failed: "bg-[#D0443B1c] text-[#a32f27]",
        refunded: "bg-[#6B748822] text-[#4b5466]",
      },
      transaction: {
        successful: "bg-[#1F9D6B1c] text-[#12744e]",
        pending: "bg-[#D98A1F22] text-[#9a5f0a]",
        failed: "bg-[#D0443B1c] text-[#a32f27]",
        refunded: "bg-[#6B748822] text-[#4b5466]",
      },
      package: {
        published: "bg-[#1F9D6B1c] text-[#12744e]",
        draft: "bg-[#D98A1F22] text-[#9a5f0a]",
        archived: "bg-[#6B748822] text-[#4b5466]",
      },
      manager: {
        active: "bg-[#1F9D6B1c] text-[#12744e]",
        inactive: "bg-[#6B748822] text-[#4b5466]",
      },
    };
    return map[kind][value] ?? "bg-[#6B748822] text-[#4b5466]";
  }

  if (theme === "customer") {
    const map: Record<BadgeKind, Record<string, string>> = {
      booking: {
        pending: "bg-[#C77B5826] text-[#9a4f2f]",
        confirmed: "bg-[#727C5826] text-[#4f5a38]",
        preparation: "bg-[#C77B5840] text-[#7a3f24]",
        in_progress: "bg-[#727C5845] text-[#38421f]",
        completed: "bg-[#4f7a4a24] text-[#2f5a2b]",
        rejected: "bg-[#b0382c1c] text-[#8f2a20]",
        cancelled: "bg-[#24272214] text-[#6a6d64]",
      },
      payment: {
        paid: "bg-[#4f7a4a24] text-[#2f5a2b]",
        pending: "bg-[#C77B5826] text-[#9a4f2f]",
        unpaid: "bg-[#C77B5826] text-[#9a4f2f]",
        failed: "bg-[#b0382c1c] text-[#8f2a20]",
        refunded: "bg-[#24272214] text-[#6a6d64]",
      },
      transaction: {
        successful: "bg-[#4f7a4a24] text-[#2f5a2b]",
        pending: "bg-[#C77B5826] text-[#9a4f2f]",
        failed: "bg-[#b0382c1c] text-[#8f2a20]",
        refunded: "bg-[#24272214] text-[#6a6d64]",
      },
      package: {
        published: "bg-[#4f7a4a24] text-[#2f5a2b]",
        draft: "bg-[#C77B5826] text-[#9a4f2f]",
        archived: "bg-[#24272214] text-[#6a6d64]",
      },
      manager: {
        active: "bg-[#4f7a4a24] text-[#2f5a2b]",
        inactive: "bg-[#24272214] text-[#6a6d64]",
      },
    };
    return map[kind][value] ?? "bg-[#24272214] text-[#6a6d64]";
  }

  const map: Record<BadgeKind, Record<string, string>> = {
    booking: {
      pending: "bg-[#D69A6233] text-[#8a5a1f]",
      confirmed: "bg-[#25392e18] text-[#253D32]",
      preparation: "bg-[#D69A6240] text-[#8a5a1f]",
      in_progress: "bg-[#b6743a30] text-[#6e3f12]",
      completed: "bg-[#2E8B571f] text-[#1F6B43]",
      rejected: "bg-[#C0392B1a] text-[#9a2c21]",
      cancelled: "bg-[#25292314] text-[#6f756e]",
    },
    payment: {
      paid: "bg-[#2E8B571f] text-[#1F6B43]",
      pending: "bg-[#D69A6233] text-[#8a5a1f]",
      unpaid: "bg-[#D69A6233] text-[#8a5a1f]",
      failed: "bg-[#C0392B1a] text-[#9a2c21]",
      refunded: "bg-[#25292314] text-[#6f756e]",
    },
    transaction: {
      successful: "bg-[#2E8B571f] text-[#1F6B43]",
      pending: "bg-[#D69A6233] text-[#8a5a1f]",
      failed: "bg-[#C0392B1a] text-[#9a2c21]",
      refunded: "bg-[#25292314] text-[#6f756e]",
    },
    package: {
      published: "bg-[#2E8B571f] text-[#1F6B43]",
      draft: "bg-[#D69A6233] text-[#8a5a1f]",
      archived: "bg-[#25292314] text-[#6f756e]",
    },
    manager: {
      active: "bg-[#2E8B571f] text-[#1F6B43]",
      inactive: "bg-[#25292314] text-[#6f756e]",
    },
  };
  return map[kind][value] ?? "bg-[#25292314] text-[#6f756e]";
}

export function StatusBadge({ theme, kind, value, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap px-2.5 py-0.5 text-[11px] font-semibold",
        theme === "admin" ? "rounded-[5px]" : "rounded-full",
        classesFor(theme, kind, value),
        className,
      )}
    >
      {labelFor(kind, value)}
    </span>
  );
}
