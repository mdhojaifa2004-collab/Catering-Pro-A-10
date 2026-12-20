"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChefHat, Loader2, ShieldCheck, Soup } from "lucide-react";
import { useStore } from "@/lib/store";
import { DEMO_PASSWORD } from "@/lib/seed";
import { ROLE_HOME, ROLE_LABEL } from "@/components/dashboard/shared/nav";

const WORKSPACES = [
  {
    role: "admin" as const,
    icon: ShieldCheck,
    name: "Admin Console",
    tagline: "Run the marketplace",
    description:
      "Oversee customers, catering partners, packages, categories, every booking and all transactions from one enterprise view.",
    bullets: ["Live booking & revenue analytics", "Partner and package management", "Full transaction oversight"],
    demoEmail: "admin@caterpro.demo",
    card: "border-[#E4E8F0] bg-white hover:border-[#5269B0] hover:shadow-[0_20px_50px_rgba(32,42,68,0.14)]",
    band: "bg-[#202A44] text-white",
    iconBox: "bg-[#5269B0] text-white",
    eyebrow: "text-[#A5B4FC]",
    link: "bg-[#5269B0] text-white group-hover:bg-[#43599b]",
    bullet: "text-[#5269B0]",
    demo: "bg-[#F3F5F9] text-[#4b5466]",
    radius: "rounded-xl",
  },
  {
    role: "customer" as const,
    icon: Soup,
    name: "Customer Portal",
    tagline: "Plan your celebration",
    description:
      "Browse curated menus, send booking requests, follow every event stage and settle payment only after your event is completed.",
    bullets: ["Explore menus & request bookings", "Track progress in real time", "Pay securely after completion"],
    demoEmail: "rafiq@caterpro.demo",
    card: "border-[#E8E2D6] bg-[#FDFBF7] hover:border-[#C77B58] hover:shadow-[0_20px_50px_rgba(36,39,34,0.14)]",
    band: "bg-[#242722] text-[#F8F5EF]",
    iconBox: "bg-[#C77B58] text-white",
    eyebrow: "text-[#E9B79C]",
    link: "bg-[#242722] text-white group-hover:bg-black",
    bullet: "text-[#C77B58]",
    demo: "bg-[#F8F5EF] text-[#5c5f57]",
    radius: "rounded-[26px]",
  },
  {
    role: "manager" as const,
    icon: ChefHat,
    name: "Manager Studio",
    tagline: "Grow your kitchen",
    description:
      "Publish packages with full menus, respond to booking requests, move events through service and watch your revenue grow.",
    bullets: ["Create packages with menus", "Accept or decline requests", "Revenue & event pipeline"],
    demoEmail: "nusrat@saffronandsmoke.com",
    card: "border-[#E6E2D6] bg-white hover:border-[#D69A62] hover:shadow-[0_20px_50px_rgba(37,61,50,0.16)]",
    band: "bg-[#253D32] text-[#F5F3ED]",
    iconBox: "bg-[#D69A62] text-[#253D32]",
    eyebrow: "text-[#D69A62]",
    link: "bg-[#253D32] text-white group-hover:bg-[#1b2d25]",
    bullet: "text-[#D69A62]",
    demo: "bg-[#F5F3ED] text-[#5c625b]",
    radius: "rounded-2xl",
  },
];

/** Friendly launcher that sends signed-in users to their role dashboard. */
export default function DashboardLauncherPage() {
  const router = useRouter();
  const { hydrated, currentUser } = useStore();

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace(ROLE_HOME[currentUser.role]);
    }
  }, [hydrated, currentUser, router]);

  // Avoid flashing the launcher for signed-in users while redirecting.
  if (!hydrated || currentUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F3F1EC] px-4 font-sans">
        <Loader2 className="h-7 w-7 animate-spin text-[#253D32]" />
        <p className="text-sm text-[#6b6f68]">
          {currentUser ? `Taking you to your ${ROLE_LABEL[currentUser.role]} workspace…` : "Loading CaterPro dashboards…"}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F1EC] px-4 py-10 font-sans text-[#242722] sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-6xl">
        <header className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#727C58]">CaterPro workspaces</p>
          <h1 className="mt-3 font-playfair text-[36px] leading-[1.05] text-[#242722] sm:text-[46px]">
            Choose your dashboard.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#6b6f68] sm:text-[15px]">
            Three dedicated workspaces, each designed for a different role in the catering marketplace. Sign in with a
            demo account or pick a workspace below.
          </p>
        </header>

        <div className="mt-9 grid gap-6 lg:grid-cols-3">
          {WORKSPACES.map((workspace) => {
            const Icon = workspace.icon;
            return (
              <Link
                key={workspace.role}
                href={ROLE_HOME[workspace.role]}
                className={`group flex flex-col overflow-hidden border shadow-[0_10px_30px_rgba(36,39,34,0.06)] transition ${workspace.radius} ${workspace.card}`}
              >
                <div className={`px-5 py-5 sm:px-6 ${workspace.band}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className={`flex h-10 w-10 items-center justify-center ${workspace.radius} ${workspace.iconBox}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className={`text-[10.5px] font-semibold uppercase tracking-[0.18em] ${workspace.eyebrow}`}>
                      {workspace.tagline}
                    </span>
                  </div>
                  <h2 className="mt-4 font-manrope text-[22px] font-bold leading-tight">{workspace.name}</h2>
                  <p className="mt-1 text-[12.5px] opacity-80">Sign in as {ROLE_LABEL[workspace.role]}</p>
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-[13px] leading-relaxed text-[#5c605a]">{workspace.description}</p>
                  <ul className="mt-4 space-y-2">
                    {workspace.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2 text-[12.5px] text-[#4c5049]">
                        <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${workspace.bullet.replace("text-", "bg-")}`} />
                        {bullet}
                      </li>
                    ))}
                  </ul>

                  <p className={`mt-5 rounded-xl px-3 py-2.5 text-[11.5px] leading-relaxed ${workspace.demo}`}>
                    Demo: <span className="font-semibold">{workspace.demoEmail}</span> · password{" "}
                    <span className="font-semibold">{DEMO_PASSWORD}</span>
                  </p>

                  <span
                    className={`mt-5 inline-flex h-10 w-full items-center justify-center gap-2 text-[13px] font-semibold transition ${workspace.radius} ${workspace.link}`}
                  >
                    Open workspace
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[12px] leading-relaxed text-[#8a8d86]">
          Dashboards use the project&apos;s local demo data until the backend API and authentication are connected.{" "}
          <Link href="/" className="font-medium text-[#253D32] underline-offset-4 hover:underline">
            Back to CaterPro home
          </Link>
        </p>
      </div>
    </div>
  );
}
