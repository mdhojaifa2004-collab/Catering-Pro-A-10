import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "olive" | "terra" | "charcoal" | "green" | "amber";

const TONES: Record<Tone, string> = {
  olive: "bg-[#727C5822] text-[#4f5a38]",
  terra: "bg-[#C77B5822] text-[#9a4f2f]",
  charcoal: "bg-[#24272212] text-[#242722]",
  green: "bg-[#4f7a4a1f] text-[#2f5a2b]",
  amber: "bg-[#C99A3B24] text-[#8a6414]",
};

interface CustomerPageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function CustomerPageHeader({ eyebrow, title, subtitle, actions }: CustomerPageHeaderProps) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        {eyebrow ? (
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#727C58]">{eyebrow}</p>
        ) : null}
        <h1 className="font-playfair text-[34px] font-normal leading-[1.05] text-[#242722] sm:text-[42px]">{title}</h1>
        {subtitle ? <p className="mt-2 text-[15px] leading-relaxed text-[#7a7d74]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}

interface CustomerStatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
  className?: string;
}

export function CustomerStatCard({ label, value, hint, icon: Icon, tone = "olive", className }: CustomerStatCardProps) {
  return (
    <div className={cn("rounded-2xl border border-[#E8E2D6] bg-white p-5", className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="pt-1 text-[10.5px] font-medium uppercase leading-snug tracking-[0.12em] text-[#7a7d74]">{label}</p>
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", TONES[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2.5 font-playfair text-[32px] leading-none text-[#242722]">{value}</p>
      {hint ? <p className="mt-2 text-[12px] leading-snug text-[#8d9088]">{hint}</p> : null}
    </div>
  );
}

/** Soft ivory panel used across the customer workspace. */
export function CustomerPanel({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-[#E8E2D6] bg-white", className)}>
      {title ? (
        <div className="flex flex-wrap items-end justify-between gap-2 px-5 pt-5 sm:px-6">
          <div>
            <h2 className="font-playfair text-[24px] font-normal leading-tight text-[#242722]">{title}</h2>
            {subtitle ? <p className="mt-1 text-[13px] text-[#7a7d74]">{subtitle}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={cn("p-5 sm:p-6", title && "pt-4 sm:pt-4", bodyClassName)}>{children}</div>
    </section>
  );
}
