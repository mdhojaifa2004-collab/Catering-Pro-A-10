"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Soup,
  UserRound,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { isNavActive } from "../shared/nav";

export const CUSTOMER_ROOT = "/dashboard/customer";

export interface CustomerNavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  keywords: string;
}

export const CUSTOMER_NAV: CustomerNavItem[] = [
  {
    href: "/dashboard/customer",
    label: "Dashboard / Overview",
    shortLabel: "Overview",
    icon: LayoutDashboard,
    keywords: "home dashboard summary",
  },
  {
    href: "/dashboard/customer/packages",
    label: "Explore Packages",
    shortLabel: "Explore",
    icon: UtensilsCrossed,
    keywords: "menu browse book catering packages",
  },
  {
    href: "/dashboard/customer/bookings",
    label: "My Bookings",
    shortLabel: "Bookings",
    icon: CalendarDays,
    keywords: "events requests bookings",
  },
  {
    href: "/dashboard/customer/payments",
    label: "Payment History",
    shortLabel: "Payments",
    icon: Wallet,
    keywords: "transactions receipts invoices payments",
  },
  {
    href: "/dashboard/customer/profile",
    label: "My Profile",
    shortLabel: "Profile",
    icon: UserRound,
    keywords: "account settings profile",
  },
];

/**
 * Customer navigation: a narrow charcoal icon rail (92px) on desktop and a
 * five-item bottom bar on mobile — deliberately different from the admin
 * sidebar and the manager rail.
 */
export function CustomerSidebar() {
  const pathname = usePathname();
  const { logout } = useStore();

  const handleLogout = () => {
    logout();
    toast.success("Signed out. See you soon!");
  };

  return (
    <>
      {/* Desktop icon rail */}
      <aside
        aria-label="Customer navigation"
        className="fixed inset-y-0 left-0 z-40 hidden w-[92px] flex-col items-center bg-[#242722] py-5 text-[#F8F5EF] lg:flex"
      >
        <Link href={CUSTOMER_ROOT} aria-label="CaterPro customer portal" className="flex flex-col items-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C77B58] text-[#F8F5EF] shadow-[0_6px_16px_rgba(199,123,88,0.35)]">
            <Soup className="h-5 w-5" />
          </span>
          <span className="font-playfair text-[16px] leading-none tracking-wide text-[#F8F5EF]">CaterPro</span>
        </Link>

        <div className="mt-5 h-px w-8 bg-white/10" />

        <nav className="dash-scroll mt-4 flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto">
          {CUSTOMER_NAV.map((item) => {
            const active = isNavActive(pathname, item.href, CUSTOMER_ROOT);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-current={active ? "page" : undefined}
                className="group flex w-full flex-col items-center gap-1.5 px-1.5 py-2 text-center"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full transition",
                    active
                      ? "bg-[#C77B58] text-[#F8F5EF] shadow-[0_6px_16px_rgba(199,123,88,0.4)]"
                      : "text-[#9b9d94] group-hover:bg-white/[0.07] group-hover:text-[#F8F5EF]",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span
                  className={cn(
                    "text-[9.5px] font-medium leading-[1.2] tracking-wide transition",
                    active ? "text-[#F8F5EF]" : "text-[#8c8f86] group-hover:text-[#d7d5cc]",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          className="group mt-2 flex w-full flex-col items-center gap-1.5 px-1.5 py-2 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-[#9b9d94] transition group-hover:bg-[#C77B58]/20 group-hover:text-[#E9B79C]">
            <LogOut className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[9.5px] font-medium tracking-wide text-[#8c8f86] group-hover:text-[#d7d5cc]">Logout</span>
        </button>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Customer navigation mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8E2D6] bg-[#FDFBF7]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="grid grid-cols-5">
          {CUSTOMER_NAV.map((item) => {
            const active = isNavActive(pathname, item.href, CUSTOMER_ROOT);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition",
                  active ? "text-[#C77B58]" : "text-[#7a7d74]",
                )}
              >
                {active ? <span className="absolute inset-x-0 top-0 mx-auto h-[2.5px] w-8 rounded-b-full bg-[#C77B58]" /> : null}
                <Icon className="h-[19px] w-[19px]" />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
