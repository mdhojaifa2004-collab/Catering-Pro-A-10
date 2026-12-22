"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Loader2, RotateCcw } from "lucide-react";
import type { DashboardTheme } from "@/lib/dashboard";
import { ROLE_HOME } from "./nav";
import { ADMIN_STYLES, CUSTOMER_STYLES, MANAGER_STYLES } from "./styles";
import { cn } from "@/lib/utils";

const THEME = {
  admin: {
    emptyWrap: "rounded-lg border border-dashed border-[#D6DCE8] bg-white px-6 py-10 text-center",
    bubble: "mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#EEF1F8] text-[#5269B0]",
    bubbleError: "mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#D0443B14] text-[#D0443B]",
    title: "mt-3 text-[15px] font-bold text-[#20263A]",
    desc: "mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-[#6B7488]",
    loaderBg: "bg-[#F3F5F9]",
    loaderText: "text-[#6B7488]",
    spinner: "text-[#5269B0]",
    card: "rounded-lg border border-[#E4E8F0] bg-white",
    line: "rounded bg-[#E7ECF4]",
    lineSoft: "rounded bg-[#F0F3F8]",
    primaryBtn: ADMIN_STYLES.btnPrimary,
    secondaryBtn: ADMIN_STYLES.btnSecondary,
    errorCard:
      "mx-auto w-full max-w-md rounded-lg border border-[#E4E8F0] bg-white p-6 text-center shadow-[0_16px_40px_rgba(32,42,68,0.08)]",
  },
  customer: {
    emptyWrap: "rounded-2xl border border-dashed border-[#DDD6C8] bg-white/60 px-6 py-12 text-center",
    bubble: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFEAE0] text-[#727C58]",
    bubbleError: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C77B5822] text-[#a4543a]",
    title: "mt-4 font-playfair text-[24px] leading-tight text-[#242722]",
    desc: "mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#7a7d74]",
    loaderBg: "bg-[#F8F5EF]",
    loaderText: "text-[#7a7d74]",
    spinner: "text-[#C77B58]",
    card: "rounded-2xl border border-[#E8E2D6] bg-white",
    line: "rounded-full bg-[#ECE6DA]",
    lineSoft: "rounded-full bg-[#F5F0E7]",
    primaryBtn: CUSTOMER_STYLES.btnAccent,
    secondaryBtn: CUSTOMER_STYLES.btnOutline,
    errorCard:
      "mx-auto w-full max-w-md rounded-[26px] border border-[#E8E2D6] bg-white p-7 text-center shadow-[0_20px_50px_rgba(36,39,34,0.08)]",
  },
  manager: {
    emptyWrap: "rounded-[14px] border border-dashed border-[#DAD5C7] bg-white/70 px-6 py-12 text-center",
    bubble: "mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8EFEA] text-[#253D32]",
    bubbleError: "mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#C0392B14] text-[#C0392B]",
    title: "mt-4 font-manrope text-lg font-bold text-[#253D32]",
    desc: "mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-[#6f756e]",
    loaderBg: "bg-[#F5F3ED]",
    loaderText: "text-[#6f756e]",
    spinner: "text-[#253D32]",
    card: "rounded-[14px] border border-[#E6E2D6] bg-white shadow-[0_1px_3px_rgba(37,61,50,0.06)]",
    line: "rounded bg-[#E9E5DA]",
    lineSoft: "rounded bg-[#F2EFE7]",
    primaryBtn: MANAGER_STYLES.btnPrimary,
    secondaryBtn: MANAGER_STYLES.btnOutline,
    errorCard:
      "mx-auto w-full max-w-md rounded-2xl border border-[#E6E2D6] bg-white p-7 text-center shadow-[0_20px_50px_rgba(37,61,50,0.10)]",
  },
} as const;

interface EmptyStateProps {
  theme: DashboardTheme;
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "default" | "error";
  className?: string;
}

/** Shared empty / not-found state card, styled per dashboard identity. */
export function EmptyState({ theme, icon: Icon, title, description, action, tone = "default", className }: EmptyStateProps) {
  const t = THEME[theme];
  return (
    <div className={cn(t.emptyWrap, className)}>
      <div className={tone === "error" ? t.bubbleError : t.bubble}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className={t.title}>{title}</h3>
      {description ? <p className={t.desc}>{description}</p> : null}
      {action ? <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">{action}</div> : null}
    </div>
  );
}

/** Full-screen loading view shown while the workspace store loads data. */
export function GateLoader({ theme, label = "Loading workspace…" }: { theme: DashboardTheme; label?: string }) {
  const t = THEME[theme];
  return (
    <div className={cn("flex min-h-screen flex-col items-center justify-center gap-3 px-4", t.loaderBg)}>
      <Loader2 className={cn("h-7 w-7 animate-spin", t.spinner)} />
      <p className={cn("text-sm", t.loaderText)}>{label}</p>
    </div>
  );
}

/** Route-level loading skeleton used by `loading.tsx` files. */
export function DashboardLoading({ theme }: { theme: DashboardTheme }) {
  const t = THEME[theme];
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading page">
      <div className={cn("h-7 w-48", t.line)} />
      <div className={cn("mt-2.5 h-3.5 w-72 max-w-full", t.lineSoft)} />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={cn("p-5", t.card)}>
            <div className="flex items-center justify-between">
              <div className={cn("h-3 w-20", t.lineSoft)} />
              <div className={cn("h-8 w-8 rounded-lg", t.lineSoft)} />
            </div>
            <div className={cn("mt-4 h-7 w-24", t.line)} />
            <div className={cn("mt-2 h-3 w-28", t.lineSoft)} />
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className={cn("h-72 p-5 lg:col-span-2", t.card)}>
          <div className={cn("h-4 w-36", t.line)} />
          <div className={cn("mt-2 h-3 w-52", t.lineSoft)} />
          <div className={cn("mt-6 h-48 w-full", t.lineSoft)} />
        </div>
        <div className={cn("h-72 p-5", t.card)}>
          <div className={cn("h-4 w-28", t.line)} />
          <div className={cn("mx-auto mt-6 h-36 w-36 rounded-full", t.lineSoft)} />
          <div className={cn("mx-auto mt-6 h-3 w-32", t.lineSoft)} />
        </div>
      </div>
      <div className={cn("mt-5 h-64 p-5", t.card)}>
        <div className={cn("h-4 w-40", t.line)} />
        <div className="mt-5 space-y-3">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className={cn("h-9 w-full", t.lineSoft)} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface DashboardErrorViewProps {
  theme: DashboardTheme;
  error?: Error & { digest?: string };
  reset?: () => void;
  title?: string;
  description?: string;
}

/** Shared error panel used by route-level `error.tsx` boundaries. */
export function DashboardErrorView({
  theme,
  error,
  reset,
  title = "Something went wrong",
  description,
}: DashboardErrorViewProps) {
  const t = THEME[theme];
  const message =
    description ??
    (error?.message
      ? `We couldn't load this view: ${error.message}`
      : "An unexpected error occurred while rendering this page. Your data is safe in local storage.");
  return (
    <div className={t.errorCard} role="alert">
      <div className={t.bubbleError}>
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className={t.title}>{title}</h2>
      <p className={t.desc}>{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {reset ? (
          <button type="button" onClick={reset} className={t.primaryBtn}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
        ) : null}
        <Link href={ROLE_HOME[theme]} className={t.secondaryBtn}>
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
