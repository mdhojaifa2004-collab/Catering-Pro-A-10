"use client";

import { useMemo, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, LogOut, Soup, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatLongDate } from "@/lib/dashboard";
import { isAwaitingPayment } from "@/lib/utils";
import { CaterProAssistant } from "@/components/public/CaterProAssistant";
import { Avatar } from "../shared/Avatar";
import { RoleGate } from "../shared/RoleGate";
import { WorkspaceGate } from "../shared/WorkspaceGate";
import { CUSTOMER_ROOT, CustomerSidebar } from "./CustomerSidebar";

/** Warm ivory customer shell: icon rail, slim header and centred reading column. */
export function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate role="customer">
      <WorkspaceGate theme="customer">
        <CustomerShell>{children}</CustomerShell>
      </WorkspaceGate>
    </RoleGate>
  );
}

function CustomerShell({ children }: { children: ReactNode }) {
  const { state, currentUser, logout } = useStore();
  const userId = currentUser?.id ?? "";

  const awaitingCount = useMemo(
    () => state.bookings.filter((booking) => booking.customerId === userId && isAwaitingPayment(booking)).length,
    [state.bookings, userId],
  );

  const handleLogout = () => {
    logout();
    toast.success("Signed out. See you soon!");
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] font-sans text-[#242722] lg:pl-[92px]">
      <CustomerSidebar />

      <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
        <header className="sticky top-0 z-30 border-b border-[#E8E2D6]/80 bg-[#F8F5EF]/90 backdrop-blur">
          <div className="mx-auto flex h-[68px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
            <Link href={CUSTOMER_ROOT} className="flex items-center gap-2 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#727C58] text-[#F8F5EF]">
                <Soup className="h-4 w-4" />
              </span>
              <span className="font-playfair text-[24px] leading-none text-[#242722]">
                CaterPro<span className="text-[#C77B58]">.</span>
              </span>
            </Link>

            <p className="hidden items-center gap-2 text-[13px] text-[#7a7d74] lg:flex">
              <Sparkles className="h-3.5 w-3.5 text-[#C77B58]" />
              {formatLongDate()}
            </p>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {awaitingCount > 0 ? (
                <Link
                  href="/dashboard/customer/bookings"
                  className="hidden items-center gap-2 rounded-full bg-[#C77B58]/15 px-3.5 py-1.5 text-[12px] font-medium text-[#9a4f2f] transition hover:bg-[#C77B58]/25 sm:inline-flex"
                >
                  <Wallet className="h-3.5 w-3.5" />
                  {awaitingCount} payment{awaitingCount === 1 ? "" : "s"} due
                </Link>
              ) : null}

              <Link
                href="/dashboard/customer/profile"
                className="group flex items-center gap-2.5 rounded-full border border-transparent py-1 pl-1 pr-1 transition hover:border-[#E8E2D6] hover:bg-white/70 sm:pr-3"
              >
                <Avatar src={currentUser?.avatar} name={currentUser?.name ?? "Customer"} size={36} className="bg-[#727C58] text-[#F8F5EF]" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[130px] truncate text-[13px] font-medium leading-tight text-[#242722]">
                    {currentUser?.name ?? "Customer"}
                  </span>
                  <span className="block text-[11px] leading-tight text-[#7a7d74]">Customer</span>
                </span>
                <ChevronRight className="hidden h-3.5 w-3.5 text-[#9a9d94] transition group-hover:translate-x-0.5 sm:block" />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E2D6] bg-white/60 text-[#7a7d74] transition hover:border-[#C77B58]/50 hover:text-[#a4543a] lg:hidden"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 pb-10 pt-7 sm:px-8 sm:pt-9">{children}</main>

        <footer className="mx-auto w-full max-w-[1180px] px-5 pb-6 sm:px-8">
          <div className="flex flex-col gap-1.5 border-t border-[#E8E2D6] pt-5 text-[12px] text-[#8d9088] sm:flex-row sm:items-center sm:justify-between">
            <span>CaterPro Customer Portal</span>
            <span>Live workspace data is loaded securely from the CaterPro API.</span>
          </div>
        </footer>
      </div>
      <CaterProAssistant role="customer" />
    </div>
  );
}
