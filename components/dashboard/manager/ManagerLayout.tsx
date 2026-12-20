"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ChevronRight, LogOut, Menu, Package, Search } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatLongDate } from "@/lib/dashboard";
import { MANAGER_STYLES } from "../shared/styles";
import { RoleGate } from "../shared/RoleGate";
import { EmptyState } from "../shared/States";
import { MANAGER_NAV_ITEMS, MANAGER_ROOT, ManagerSidebar } from "./ManagerSidebar";

/** Forest + cream manager shell with a sticky contextual header. */
export function ManagerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate role="manager">
      <ManagerShell>{children}</ManagerShell>
    </RoleGate>
  );
}

function useCurrentPageLabel(pathname: string | null) {
  const path = (pathname ?? "").replace(/\/+$/, "") || "/";
  // Pick the most specific matching nav item.
  const matches = MANAGER_NAV_ITEMS.filter((item) => path === item.href || path.startsWith(`${item.href}/`));
  matches.sort((a, b) => b.href.length - a.href.length);
  return matches[0]?.label ?? "Manager Studio";
}

function ManagerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, currentManager, currentUser, logout } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pageLabel = useCurrentPageLabel(pathname);

  const pendingCount = useMemo(
    () =>
      currentManager
        ? state.bookings.filter((booking) => booking.managerId === currentManager.id && booking.status === "pending").length
        : 0,
    [state.bookings, currentManager],
  );

  const handleLogout = () => {
    logout();
    toast.success("Signed out of the manager studio.");
  };

  if (!currentManager) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F3ED] px-4 py-10 font-sans">
        <div className="w-full max-w-md">
          <EmptyState
            theme="manager"
            icon={Package}
            tone="error"
            title="No catering business linked"
            description={`Your account (${currentUser?.email ?? "manager"}) is not linked to a catering business yet. Ask a platform admin to re-authorize your partner profile, or sign out and use the demo manager account.`}
            action={
              <button type="button" className={MANAGER_STYLES.btnPrimary} onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3ED] font-sans text-[#252923]">
      <ManagerSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-[#E6E2D6] bg-[#F5F3ED]/92 backdrop-blur">
          <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center gap-3 px-4 sm:px-7">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E6E2D6] bg-white text-[#253D32] transition hover:bg-[#FAF8F3] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href={MANAGER_ROOT} className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#253D32] font-manrope text-[11px] font-bold text-[#D69A62]">
                CP
              </span>
            </Link>

            <div className="hidden min-w-0 lg:block">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#9a8f7f]">
                {currentManager.businessName}
              </p>
              <h2 className="truncate font-manrope text-[17px] font-bold leading-tight text-[#253D32]">{pageLabel}</h2>
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-[10px] border border-[#E6E2D6] bg-white px-3 py-2 text-[12px] text-[#6f756e] xl:inline-flex">
                <CalendarDays className="h-3.5 w-3.5 text-[#D69A62]" />
                {formatLongDate()}
              </span>

              {pendingCount > 0 ? (
                <Link
                  href="/dashboard/manager/bookings"
                  className="hidden items-center gap-1.5 rounded-[10px] bg-[#FBF0E2] px-3 py-2 text-[12px] font-semibold text-[#8a5a1f] transition hover:bg-[#f6e4cd] sm:inline-flex"
                >
                  <Search className="h-3.5 w-3.5" />
                  {pendingCount} new request{pendingCount === 1 ? "" : "s"}
                </Link>
              ) : null}

              <Link
                href="/dashboard/manager/packages"
                className={`${MANAGER_STYLES.btnAccentSm} hidden sm:inline-flex`}
              >
                <Package className="h-3.5 w-3.5" />
                Packages
              </Link>

              <span className="hidden h-8 w-px bg-[#E0DBCF] sm:block" />

              <Link
                href="/dashboard/manager/profile"
                className="group flex items-center gap-2.5 rounded-[10px] border border-transparent py-1 pl-1 pr-1 transition hover:border-[#E6E2D6] hover:bg-white sm:pr-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- manager avatar comes from the mock store */}
                <img
                  src={currentManager.avatar || "/images/people/nusrat.jpg"}
                  alt={currentManager.name}
                  className="h-9 w-9 rounded-[10px] border border-[#E6E2D6] object-cover"
                />
                <span className="hidden text-left md:block">
                  <span className="block max-w-[140px] truncate font-manrope text-[12.5px] font-bold leading-tight text-[#253D32]">
                    {currentManager.name}
                  </span>
                  <span className="block text-[10.5px] leading-tight text-[#8a8f88]">Catering Manager</span>
                </span>
                <ChevronRight className="hidden h-3.5 w-3.5 text-[#9aa09a] transition group-hover:translate-x-0.5 md:block" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-10 pt-6 sm:px-7 sm:pt-7">{children}</main>

        <footer className="mx-auto w-full max-w-[1280px] px-4 pb-6 sm:px-7">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#E6E2D6] pt-4 text-[11.5px] text-[#8a8f88]">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#E8EFEA] px-1.5 py-0.5 font-semibold text-[#3c5a4a]">
              Demo workspace
            </span>
            Revenue, events and requests are calculated from local sample data until the CaterPro API is connected.
          </p>
        </footer>
      </div>
    </div>
  );
}
