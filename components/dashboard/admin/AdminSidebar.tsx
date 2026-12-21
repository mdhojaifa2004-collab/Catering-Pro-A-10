"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ChefHat,
  LayoutDashboard,
  LogOut,
  Package,
  ReceiptText,
  ShieldCheck,
  Tags,
  UserCircle,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { isNavActive } from "../shared/nav";

export const ADMIN_ROOT = "/dashboard/admin";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  keywords: string;
}

export interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
}

/** Required admin navigation, grouped the way the console sidebar presents it. */
export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: "Platform",
    items: [
      {
        href: "/dashboard/admin",
        label: "Overview",
        icon: LayoutDashboard,
        keywords: "dashboard home stats analytics overview",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        href: "/dashboard/admin/customers",
        label: "Customers",
        icon: Users,
        keywords: "users accounts clients customers",
      },
      {
        href: "/dashboard/admin/roles",
        label: "Role Management",
        icon: UserCog,
        keywords: "roles permissions access admin manager customer users",
      },
      {
        href: "/dashboard/admin/managers",
        label: "Catering Managers",
        icon: ChefHat,
        keywords: "partners caterers kitchens managers",
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        href: "/dashboard/admin/packages",
        label: "All Packages",
        icon: Package,
        keywords: "menus catering packages catalog",
      },
      {
        href: "/dashboard/admin/categories",
        label: "Categories",
        icon: Tags,
        keywords: "wedding corporate birthday outdoor family categories",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        href: "/dashboard/admin/bookings",
        label: "All Bookings",
        icon: CalendarCheck,
        keywords: "events orders requests bookings",
      },
      {
        href: "/dashboard/admin/transactions",
        label: "Transactions",
        icon: ReceiptText,
        keywords: "payments revenue invoices transactions",
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        href: "/dashboard/admin/profile",
        label: "My Profile",
        icon: UserCircle,
        keywords: "account settings admin profile",
      },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
}

/** Navy enterprise sidebar (220px) that becomes an off-canvas drawer below `lg`. */
export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const { logout, currentUser } = useStore();

  const handleLogout = () => {
    logout();
    toast.success("Signed out of the admin console.");
  };

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#101728]/60 backdrop-blur-[2px] lg:hidden"
        />
      ) : null}

      <aside
        aria-label="Admin navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[220px] flex-col bg-[#202A44] text-[#B9C2D8] transition-transform duration-200 ease-out lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link href={ADMIN_ROOT} onClick={onClose} className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[7px] bg-[#5269B0] text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-[14px] font-bold leading-none tracking-tight text-white">CaterPro</span>
              <span className="mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f9bb8]">
                Admin Console
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-[#B9C2D8] transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="dash-scroll flex-1 overflow-y-auto pb-4">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-5 pb-1.5 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7d89a8]">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isNavActive(pathname, item.href, ADMIN_ROOT);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "mx-2.5 flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-[12.5px] font-medium transition",
                        active
                          ? "bg-[#5269B0] text-white shadow-[0_4px_12px_rgba(82,105,176,0.35)]"
                          : "text-[#B9C2D8] hover:bg-white/[0.06] hover:text-white",
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-[#8794b3]")} />
                      <span className="truncate">{item.label}</span>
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
            className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 text-[12.5px] font-medium text-[#B9C2D8] transition hover:bg-white/[0.06] hover:text-white"
          >
            <LogOut className="h-4 w-4 text-[#8794b3]" />
            Logout
          </button>
          {currentUser ? (
            <p className="mt-2 truncate px-3 text-[10.5px] text-[#6f7c9c]">Signed in as {currentUser.name}</p>
          ) : null}
        </div>
      </aside>
    </>
  );
}
