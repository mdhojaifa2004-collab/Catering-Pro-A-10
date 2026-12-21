import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PublicLogo } from "./PublicLogo";

interface AuthShellProps {
  image: string;
  headline: string;
  copy: string;
  caption: string;
  contentClassName?: string;
  children: ReactNode;
}

/**
 * Split-screen frame shared by the Login and Register screens (Figma screen 3).
 * The art panel sits on the left on desktop and collapses into a compact banner
 * above the form on small screens.
 */
export function AuthShell({ image, headline, copy, caption, contentClassName, children }: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-white text-[#1C2321] min-[961px]:grid-cols-2">
      <aside className="relative flex min-h-[240px] flex-col justify-between gap-6 overflow-hidden bg-[#0F3B3A] p-8 text-white min-[961px]:min-h-screen min-[961px]:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element -- local static asset from public/images */}
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0F3B3A]/85 via-[#0F3B3A]/55 to-[#092726]/95"
        />
        <div className="relative">
          <PublicLogo variant="light" />
        </div>
        <div className="relative py-2">
          <h2 className="max-w-[420px] font-playfair text-[clamp(26px,3vw,36px)] leading-[1.15] text-white">
            {headline}
          </h2>
          <p className="mt-2.5 max-w-[380px] text-[15px] leading-relaxed text-white/80">{copy}</p>
        </div>
        <p className="relative text-xs text-white/70">{caption}</p>
      </aside>

      <div
        className={cn("flex items-center justify-center px-6 py-12 min-[961px]:px-10", contentClassName)}
      >
        {children}
      </div>
    </div>
  );
}

/** Full-screen placeholder shown while an already signed-in visitor is redirected. */
export function AuthRedirecting() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#FBF8F2] px-6 text-center">
      <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin text-[#0F3B3A]" />
      <p className="text-sm text-[#6B726F]">Opening your dashboard…</p>
    </div>
  );
}
