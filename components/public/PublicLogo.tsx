import Link from "next/link";
import { cn } from "@/lib/utils";

interface PublicLogoProps {
  variant?: "dark" | "light";
  /** Pass `null` to render the lockup without a link (for example inside another link). */
  href?: string | null;
  className?: string;
}

/** CaterPro brand lockup used by the public header, footer, auth screens and 404 page. */
export function PublicLogo({ variant = "dark", href = "/", className }: PublicLogoProps) {
  const content = (
    <>
      <span
        className={cn(
          "grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] font-playfair text-[18px] leading-none",
          variant === "light"
            ? "bg-white/10 text-[#E9A23B] ring-1 ring-white/20"
            : "bg-[#0F3B3A] text-[#E9A23B]",
        )}
      >
        C
      </span>
      <span
        className={cn(
          "font-playfair text-[22px] leading-none",
          variant === "light" ? "text-white" : "text-[#0F3B3A]",
        )}
      >
        CaterPro
      </span>
    </>
  );

  if (!href) {
    return <span className={cn("inline-flex items-center gap-2.5", className)}>{content}</span>;
  }

  return (
    <Link href={href} aria-label="CaterPro home" className={cn("inline-flex items-center gap-2.5", className)}>
      {content}
    </Link>
  );
}
