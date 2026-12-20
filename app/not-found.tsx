import Link from "next/link";
import { PublicLogo } from "@/components/public/PublicLogo";
import { PUBLIC_BTN, PUBLIC_WRAP } from "@/components/public/styles";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FBF8F2] text-[#1C2321]">
      <main className="flex flex-1 items-center justify-center px-6 py-24 text-center">
        <div>
          <p
            aria-hidden="true"
            className="font-playfair text-[clamp(96px,18vw,180px)] leading-none text-[#0F3B3A]"
          >
            4<span className="text-[#E9A23B]">0</span>4
          </p>
          <h1 className="mb-2.5 mt-2 font-playfair text-[clamp(24px,3vw,34px)] leading-tight text-[#0F3B3A]">
            We could not find that page
          </h1>
          <p className="mx-auto mb-7 max-w-[440px] text-[15px] leading-relaxed text-[#6B726F]">
            The link may be broken or the page may have moved. Go back home or browse catering packages.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className={PUBLIC_BTN.primary}>
              Back to Home
            </Link>
            <Link href="/packages" className={PUBLIC_BTN.outline}>
              Explore Catering Services
            </Link>
          </div>
        </div>
      </main>

      <footer className="bg-[#092726] py-8 text-sm text-white/70">
        <div className={cn(PUBLIC_WRAP, "flex flex-wrap items-center justify-between gap-4")}>
          <PublicLogo variant="light" />
          <span>&copy; 2026 CaterPro. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
