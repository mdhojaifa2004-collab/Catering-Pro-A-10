import type { ReactNode } from "react";
import { PublicFooter } from "./PublicFooter";
import { PublicHeader } from "./PublicHeader";
import { CaterProAssistant } from "./CaterProAssistant";

/** Shared frame for every public page: sticky navbar, main content and footer. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1C2321]">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      <CaterProAssistant />
    </div>
  );
}
