"use client";

import Link from "next/link";
import { AlertTriangle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PUBLIC_BTN, PUBLIC_WRAP } from "./styles";

/** Centered loader used by public route-level loading files and Suspense fallbacks. */
export function PublicLoading({ label = "Loading CaterPro…" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 bg-[#FBF8F2] px-4 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#0F3B3A]" />
      <p className="text-sm text-[#6B726F]">{label}</p>
    </div>
  );
}

/** Friendly error panel for the public route group. */
export function PublicErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="bg-[#FBF8F2] px-6 py-24">
      <div className={cn(PUBLIC_WRAP, "max-w-xl text-center")}>
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#C0392B14] text-[#C0392B]">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-playfair text-[34px] leading-tight text-[#0F3B3A]">Something went wrong</h1>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#6B726F]">
          We couldn&apos;t load this page just now. Please try again, or head back to the homepage.
        </p>
        {error.digest ? <p className="mt-2 text-xs text-[#9a9d94]">Reference: {error.digest}</p> : null}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className={PUBLIC_BTN.primary}>
            Try again
          </button>
          <Link href="/" className={PUBLIC_BTN.outline}>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
