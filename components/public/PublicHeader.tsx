"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";
import { resolveRole } from "@/lib/auth-user";
import { ROLE_HOME } from "@/components/dashboard/shared/nav";
import { cn } from "@/lib/utils";
import { PublicLogo } from "./PublicLogo";
import { PUBLIC_BTN, PUBLIC_WRAP } from "./styles";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sticky public navigation with auth buttons and a collapsible mobile menu. */
export function PublicHeader() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { data: session } = useSession();
  const currentUser = session?.user;
  const homePath = currentUser ? ROLE_HOME[resolveRole(currentUser)] : null;
  // The open menu remembers which route it was opened on, so navigating anywhere
  // closes it automatically without a state-syncing effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;

  const closeMenu = () => setOpenPath(null);

  const handleLogout = async () => {
    closeMenu();
    await authClient.signOut().catch(() => undefined);
    toast.success("Signed out.");
    router.replace("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E1D6] bg-white">
      <div className={cn(PUBLIC_WRAP, "flex h-[72px] items-center justify-between gap-4")}>
        <PublicLogo />

        <nav aria-label="Main" className="hidden items-center gap-[30px] text-[15px] font-medium min-[961px]:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn("transition hover:text-[#E9A23B]", active ? "text-[#9a5f0a]" : "text-[#1C2321]")}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 min-[961px]:flex">
          {homePath ? (
            <>
              <Link href={homePath} className={cn(PUBLIC_BTN.outline, PUBLIC_BTN.sm)}>
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.sm)}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={cn(PUBLIC_BTN.outline, PUBLIC_BTN.sm)}>
                Login
              </Link>
              <Link href="/register" className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.sm)}>
                Register
              </Link>
            </>
          )}
        </div>

        {/* Compact mobile CTA stays visible next to the menu button, matching the design. */}
        <div className="flex items-center gap-2 min-[961px]:hidden">
          {homePath ? (
            <Link href={homePath} className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.sm)}>
              Dashboard
            </Link>
          ) : (
            <Link href="/register" className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.sm)}>
              Register
            </Link>
          )}
          <button
            type="button"
            onClick={() => setOpenPath(menuOpen ? null : pathname)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            className="grid h-[42px] w-[42px] place-items-center rounded-[10px] border border-[#E6E1D6] text-[#0F3B3A] transition hover:bg-[#FBF8F2]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="public-mobile-menu" className="border-t border-[#E6E1D6] bg-white min-[961px]:hidden">
          <div className={cn(PUBLIC_WRAP, "flex flex-col gap-1 py-4")}>
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-[10px] px-3 py-3 text-[15px] font-medium transition",
                      active ? "bg-[#FFF3DC] text-[#9a5f0a]" : "text-[#1C2321] hover:bg-[#FBF8F2]",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 flex flex-col gap-2.5 border-t border-[#E6E1D6] pt-4">
              {homePath ? (
                <>
                  <Link
                    href={homePath}
                    onClick={closeMenu}
                    className={cn(PUBLIC_BTN.outline, PUBLIC_BTN.block)}
                  >
                    Go to dashboard
                  </Link>
                  <button type="button" onClick={handleLogout} className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.block)}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={closeMenu} className={cn(PUBLIC_BTN.outline, PUBLIC_BTN.block)}>
                    Login
                  </Link>
                  <Link href="/register" onClick={closeMenu} className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.block)}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
