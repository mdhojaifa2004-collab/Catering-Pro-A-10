"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CalendarCheck,
  ChevronDown,
  LogOut,
  Menu,
  ReceiptText,
  Search,
  UserCircle,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { getAdminOverview, getUserById } from "@/lib/dashboard";
import { CaterProAssistant } from "@/components/public/CaterProAssistant";
import { Avatar } from "../shared/Avatar";
import { RoleGate } from "../shared/RoleGate";
import { WorkspaceGate } from "../shared/WorkspaceGate";
import { ADMIN_NAV_ITEMS, ADMIN_ROOT, AdminSidebar } from "./AdminSidebar";

/** Enterprise admin shell: navy sidebar + top bar with global search, alerts and profile. */
export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate role="admin">
      <WorkspaceGate theme="admin">
        <AdminShell>{children}</AdminShell>
      </WorkspaceGate>
    </RoleGate>
  );
}

function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { state, currentUser, logout } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Ctrl/Cmd + K focuses the global page search.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const overview = useMemo(() => getAdminOverview(state), [state]);
  const pendingBookings = useMemo(() => state.bookings.filter((booking) => booking.status === "pending"), [state]);
  const alertCount = pendingBookings.length + overview.awaitingPayment.length;

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return ADMIN_NAV_ITEMS.filter(
      (item) => item.label.toLowerCase().includes(term) || item.keywords.includes(term),
    ).slice(0, 6);
  }, [query]);

  const closeMenus = () => {
    setBellOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = () => {
    closeMenus();
    logout();
    toast.success("Signed out of the admin console.");
  };

  const openResult = (href: string) => {
    setQuery("");
    router.push(href);
  };

  return (
    <div className="min-h-screen bg-[#F3F5F9] font-sans text-[#20263A]">
      <AdminSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[220px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[#E4E8F0] bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E8F0] text-[#4b5466] transition hover:bg-[#F3F5F9] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link href={ADMIN_ROOT} className="flex items-center gap-2 lg:hidden">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#202A44] text-[11px] font-bold text-white">
              CP
            </span>
            <span className="text-[13px] font-bold text-[#20263A]">Admin</span>
          </Link>

          {/* Global page search */}
          <div className="relative hidden w-full max-w-[320px] md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search pages, bookings, people…"
              aria-label="Search admin pages"
              className="h-9 w-full rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] pl-9 pr-14 text-[12.5px] text-[#20263A] outline-none transition placeholder:text-[#9aa3b5] focus:border-[#5269B0] focus:bg-white focus:ring-2 focus:ring-[#5269B0]/15"
            />
            <span className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-[#E4E8F0] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#8a93a6] lg:inline-block">
              Ctrl K
            </span>
            {query.trim() ? (
              <>
                <button
                  type="button"
                  aria-label="Close search results"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setQuery("")}
                />
                <div className="dash-scroll absolute left-0 right-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-lg border border-[#E4E8F0] bg-white p-1.5 shadow-[0_16px_40px_rgba(32,42,68,0.14)]">
                  {results.length > 0 ? (
                    results.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => openResult(item.href)}
                          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12.5px] font-medium text-[#20263A] transition hover:bg-[#F3F5F9]"
                        >
                          <Icon className="h-4 w-4 text-[#5269B0]" />
                          {item.label}
                        </button>
                      );
                    })
                  ) : (
                    <p className="px-2.5 py-3 text-[12px] text-[#6B7488]">
                      No pages match “{query.trim()}”. Try “bookings”, “packages” or “customers”.
                    </p>
                  )}
                </div>
              </>
            ) : null}
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setBellOpen((value) => !value);
                }}
                aria-label={`Notifications${alertCount ? ` (${alertCount} open)` : ""}`}
                aria-expanded={bellOpen}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E8F0] text-[#4b5466] transition hover:bg-[#F3F5F9]"
              >
                <Bell className="h-4 w-4" />
                {alertCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#D0443B] px-1 text-[10px] font-bold leading-none text-white">
                    {alertCount > 99 ? "99+" : alertCount}
                  </span>
                ) : null}
              </button>

              {bellOpen ? (
                <>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={closeMenus}
                  />
                  <div className="fixed left-4 right-4 top-[68px] z-50 overflow-hidden rounded-lg border border-[#E4E8F0] bg-white shadow-[0_16px_40px_rgba(32,42,68,0.16)] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[330px]">
                    <div className="flex items-center justify-between border-b border-[#E4E8F0] px-4 py-3">
                      <p className="text-[13px] font-bold text-[#20263A]">Needs attention</p>
                      <button type="button" onClick={closeMenus} className="rounded p-1 text-[#6B7488] hover:bg-[#F3F5F9]" aria-label="Close">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="dash-scroll max-h-[360px] overflow-y-auto">
                      <div className="border-b border-[#EEF1F6] px-4 pb-1.5 pt-3">
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">
                          Pending booking requests ({pendingBookings.length})
                        </p>
                      </div>
                      {pendingBookings.length === 0 ? (
                        <p className="px-4 py-2.5 text-[12px] text-[#6B7488]">No pending requests.</p>
                      ) : (
                        pendingBookings.slice(0, 3).map((booking) => (
                          <Link
                            key={booking.id}
                            href="/dashboard/admin/bookings"
                            onClick={closeMenus}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-[#F8F9FC]"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-[12.5px] font-medium text-[#20263A]">
                                {getUserById(state, booking.customerId)?.name ?? "Customer"} · {booking.reference}
                              </span>
                              <span className="block truncate text-[11px] text-[#6B7488]">
                                {booking.eventType} · {formatDate(booking.eventDate)}
                              </span>
                            </span>
                            <span className="shrink-0 text-[12px] font-semibold text-[#20263A]">
                              {formatMoney(booking.totalAmount)}
                            </span>
                          </Link>
                        ))
                      )}

                      <div className="border-b border-t border-[#EEF1F6] px-4 pb-1.5 pt-3">
                        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">
                          Completed events awaiting payment ({overview.awaitingPayment.length})
                        </p>
                      </div>
                      {overview.awaitingPayment.length === 0 ? (
                        <p className="px-4 py-2.5 text-[12px] text-[#6B7488]">No payments are outstanding.</p>
                      ) : (
                        overview.awaitingPayment.slice(0, 3).map((booking) => (
                          <Link
                            key={booking.id}
                            href="/dashboard/admin/bookings"
                            onClick={closeMenus}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-[#F8F9FC]"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-[12.5px] font-medium text-[#20263A]">
                                {getUserById(state, booking.customerId)?.name ?? "Customer"} · {booking.reference}
                              </span>
                              <span className="block truncate text-[11px] text-[#6B7488]">
                                Completed {formatDate(booking.eventDate)}
                              </span>
                            </span>
                            <span className="shrink-0 text-[12px] font-semibold text-[#9a5f0a]">
                              {formatMoney(booking.totalAmount)}
                            </span>
                          </Link>
                        ))
                      )}
                    </div>
                    <div className="border-t border-[#E4E8F0] bg-[#F8F9FC] px-4 py-2.5">
                      <Link
                        href="/dashboard/admin/bookings"
                        onClick={closeMenus}
                        className="text-[12px] font-semibold text-[#5269B0] hover:underline"
                      >
                        Open all bookings
                      </Link>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <span className="hidden h-7 w-px bg-[#E4E8F0] sm:block" />

            {/* Profile menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setBellOpen(false);
                  setProfileOpen((value) => !value);
                }}
                aria-expanded={profileOpen}
                aria-label="Open account menu"
                className="flex items-center gap-2.5 rounded-lg border border-transparent px-1.5 py-1 transition hover:border-[#E4E8F0] hover:bg-[#F8F9FC]"
              >
                <Avatar src={currentUser?.avatar} name={currentUser?.name ?? "Admin"} size={32} className="bg-[#202A44] text-white" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[140px] truncate text-[12.5px] font-semibold leading-tight text-[#20263A]">
                    {currentUser?.name ?? "Administrator"}
                  </span>
                  <span className="block text-[10.5px] leading-tight text-[#6B7488]">Administrator</span>
                </span>
                <ChevronDown className={cn("hidden h-3.5 w-3.5 text-[#8a93a6] transition sm:block", profileOpen && "rotate-180")} />
              </button>

              {profileOpen ? (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={closeMenus}
                  />
                  <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-lg border border-[#E4E8F0] bg-white py-1.5 shadow-[0_16px_40px_rgba(32,42,68,0.16)]">
                    <div className="border-b border-[#EEF1F6] px-3.5 pb-2.5 pt-1">
                      <p className="truncate text-[12.5px] font-semibold text-[#20263A]">{currentUser?.name}</p>
                      <p className="truncate text-[11px] text-[#6B7488]">{currentUser?.email}</p>
                    </div>
                    <Link
                      href="/dashboard/admin/profile"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-[12.5px] font-medium text-[#20263A] transition hover:bg-[#F3F5F9]"
                    >
                      <UserCircle className="h-4 w-4 text-[#5269B0]" />
                      My Profile
                    </Link>
                    <Link
                      href="/dashboard/admin/bookings"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-[12.5px] font-medium text-[#20263A] transition hover:bg-[#F3F5F9]"
                    >
                      <CalendarCheck className="h-4 w-4 text-[#5269B0]" />
                      Bookings
                    </Link>
                    <Link
                      href="/dashboard/admin/transactions"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-[12.5px] font-medium text-[#20263A] transition hover:bg-[#F3F5F9]"
                    >
                      <ReceiptText className="h-4 w-4 text-[#5269B0]" />
                      Transactions
                    </Link>
                    <div className="my-1.5 border-t border-[#EEF1F6]" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[12.5px] font-medium text-[#D0443B] transition hover:bg-[#D0443B0d]"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-5 sm:px-6 sm:py-6">{children}</main>

        <footer className="mx-auto w-full max-w-[1320px] px-4 pb-5 sm:px-6">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#E4E8F0] pt-4 text-[11px] text-[#8a93a6]">
            &copy; {new Date().getFullYear()} CaterPro Inc. All rights reserved.
          </p>
        </footer>
      </div>
      <CaterProAssistant role="admin" />
    </div>
  );
}
