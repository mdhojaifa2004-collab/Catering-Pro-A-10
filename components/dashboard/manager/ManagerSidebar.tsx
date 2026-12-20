"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ChefHat,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Package,
  Store,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { isNavActive } from "../shared/nav";

export const MANAGER_ROOT = "/dashboard/manager";

export interface ManagerNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  keywords: string;
}

export interface ManagerNavGroup {
  label: string;
  items: ManagerNavItem[];
}

/** Manager workspace navigation. Booking Requests carries a live pending badge. */
export const MANAGER_NAV_GROUPS: ManagerNavGroup[] = [
  {
    label: "Kitchen",
    items: [
      {
        href: "/dashboard/manager",
        label: "Overview",
        icon: LayoutDashboard,
        keywords: "dashboard home stats analytics overview",
      },
      {
        href: "/dashboard/manager/packages",
        label: "My Packages",
        icon: Package,
        keywords: "menus catering packages offerings",
      },
      {
        href: "/dashboard/manager/bookings",
        label: "Booking Requests",
        icon: ChefHat,
        keywords: "requests bookings accept reject customers",
      },
      {
        href: "/dashboard/manager/events",
        label: "Events",
        icon: CalendarClock,
        keywords: "confirmed preparation in progress completed events",
      },
      {
        href: "/dashboard/manager/payments",
        label: "Payments & Revenue",
        icon: HandCoins,
        keywords: "revenue payments transactions payouts earnings",
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        href: "/dashboard/manager/profile",
        label: "Business Profile",
        icon: Store,
        keywords: "business settings profile account",
      },
    ],
  },
];

export const MANAGER_NAV_ITEMS = MANAGER_NAV_GROUPS.flatMap((group) => group.items);

interface ManagerSidebarProps {
  open: boolean;
  onClose: () => void;
}

/** 248px forest sidebar with gold active accents; becomes a drawer below `lg`. */
export function ManagerSidebar({ open, onClose }: ManagerSidebarProps) {
  const pathname = usePathname();
  const { state, currentManager, logout } = useStore();

  const pendingCount = currentManager
    ? state.bookings.filter((booking) => booking.managerId === currentManager.id && booking.status === "pending").length
    : 0;

  const handleLogout = () => {
    logout();
    toast.success("Signed out of the manager studio.");
  };

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#16241d]/55 backdrop-blur-[2px] lg:hidden"
        />
      ) : null}

      <aside
        aria-label="Manager navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col bg-[#253D32] text-[#D9E0DA] transition-transform duration-200 ease-out lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="flex h-[72px] shrink-0 items-center justify-between px-5">
          <Link href={MANAGER_ROOT} onClick={onClose} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D69A62] text-[#253D32]">
              <ChefHat className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-manrope text-[17px] font-bold leading-none tracking-tight text-white">
                CaterPro
              </span>
              <span className="mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#D69A62]">
                Manager Studio
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-[#B9C4BC] transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Business mini-card */}
        {currentManager ? (
          <div className="mx-4 mb-2 rounded-xl border border-white/10 bg-white/[0.06] p-3">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- manager avatar comes from the mock store */}
              <img
                src={currentManager.avatar || "/images/people/nusrat.jpg"}
                alt={currentManager.name}
                className="h-9 w-9 shrink-0 rounded-lg border border-[#D69A62]/40 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-manrope text-[13px] font-bold leading-tight text-white">
                  {currentManager.businessName}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#A9B8AE]">{currentManager.name}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2.5">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-[#A9B8AE]">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    currentManager.status === "active" ? "bg-[#7BC896]" : "bg-[#C0392B]",
                  )}
                />
                {currentManager.status === "active" ? "Active partner" : "Deactivated"}
              </span>
              <span className="text-[10.5px] font-semibold text-[#D69A62]">
                {currentManager.rating > 0 ? `★ ${currentManager.rating.toFixed(1)}` : "New partner"}
              </span>
            </div>
          </div>
        ) : null}

        <nav className="dash-scroll flex-1 overflow-y-auto pb-4">
          {MANAGER_NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-5 pb-1.5 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8aa093]">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isNavActive(pathname, item.href, MANAGER_ROOT);
                  const Icon = item.icon;
                  const showBadge = item.href === "/dashboard/manager/bookings" && pendingCount > 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative mx-3 flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition",
                        active
                          ? "bg-[#D69A62]/15 text-white"
                          : "text-[#B9C4BC] hover:bg-white/[0.06] hover:text-white",
                      )}
                    >
                      {active ? (
                        <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-[#D69A62]" />
                      ) : null}
                      <Icon className={cn("h-[17px] w-[17px] shrink-0", active ? "text-[#D69A62]" : "text-[#8aa093]")} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {showBadge ? (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D69A62] px-1.5 text-[10.5px] font-bold leading-none text-[#253D32]">
                          {pendingCount}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-medium text-[#B9C4BC] transition hover:bg-white/[0.06] hover:text-white"
          >
            <LogOut className="h-[17px] w-[17px] text-[#8aa093]" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
