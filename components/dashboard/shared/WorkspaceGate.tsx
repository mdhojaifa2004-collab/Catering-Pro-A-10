"use client";

import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { useStore } from "@/lib/store";
import type { DashboardTheme } from "@/lib/dashboard";
import { ADMIN_STYLES, CUSTOMER_STYLES, MANAGER_STYLES } from "./styles";
import { GateLoader } from "./States";
import { cn } from "@/lib/utils";

const THEME = {
  admin: {
    bg: "bg-[#F3F5F9]",
    card: "rounded-lg border border-[#E4E8F0] bg-white",
    title: "text-[#20263A]",
    text: "text-[#6B7488]",
    button: ADMIN_STYLES.btnPrimary,
  },
  customer: {
    bg: "bg-[#F8F5EF]",
    card: "rounded-2xl border border-[#E8E2D6] bg-white",
    title: "text-[#242722]",
    text: "text-[#7a7d74]",
    button: CUSTOMER_STYLES.btnAccent,
  },
  manager: {
    bg: "bg-[#F5F3ED]",
    card: "rounded-2xl border border-[#E6E2D6] bg-white",
    title: "text-[#253D32]",
    text: "text-[#6f756e]",
    button: MANAGER_STYLES.btnPrimary,
  },
} as const;

/**
 * Keeps dashboard pages mounted only after the real workspace data has loaded
 * from the backend, so pages never render with an empty store.
 */
export function WorkspaceGate({ theme, children }: { theme: DashboardTheme; children: ReactNode }) {
  const { hydrated, loadError, refreshWorkspace } = useStore();
  const t = THEME[theme];

  if (!hydrated) {
    return <GateLoader theme={theme} label="Loading workspace data..." />;
  }

  if (loadError) {
    return (
      <div className={cn("flex min-h-screen items-center justify-center px-4", t.bg)}>
        <div className={cn("w-full max-w-md p-7 text-center", t.card)} role="alert">
          <AlertTriangle className={cn("mx-auto h-6 w-6", t.text)} />
          <h1 className={cn("mt-3 text-lg font-bold", t.title)}>Unable to load workspace data</h1>
          <p className={cn("mt-1.5 text-sm leading-relaxed", t.text)}>{loadError}</p>
          <button type="button" onClick={() => void refreshWorkspace()} className={cn(t.button, "mt-5")}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
