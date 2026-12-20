import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "forest" | "gold" | "green" | "red" | "slate";

const TONES: Record<Tone, string> = {
  forest: "bg-[#E8EFEA] text-[#253D32]",
  gold: "bg-[#FBF0E2] text-[#9a5f0a]",
  green: "bg-[#2E8B571c] text-[#1F6B43]",
  red: "bg-[#C0392B14] text-[#a32f23]",
  slate: "bg-[#25292310] text-[#5c625b]",
};

interface ManagerPageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function ManagerPageHeader({ title, subtitle, actions }: ManagerPageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-manrope text-[26px] font-bold leading-tight tracking-tight text-[#253D32] sm:text-[28px]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1 text-sm leading-relaxed text-[#6f756e]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}

interface ManagerStatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}

export function ManagerStatCard({ label, value, hint, icon: Icon, tone = "forest" }: ManagerStatCardProps) {
  return (
    <div className="rounded-[14px] border border-[#E6E2D6] bg-white p-4 shadow-[0_1px_3px_rgba(37,61,50,0.06)] sm:p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-[12px] font-medium text-[#6f756e]">{label}</p>
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]", TONES[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2.5 font-manrope text-[25px] font-bold leading-none tracking-tight text-[#253D32]">{value}</p>
      {hint ? <p className="mt-2 text-[11.5px] leading-snug text-[#8a8f88]">{hint}</p> : null}
    </div>
  );
}

interface ManagerCardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function ManagerCard({ title, subtitle, action, children, className, bodyClassName }: ManagerCardProps) {
  return (
    <section
      className={cn(
        "rounded-[14px] border border-[#E6E2D6] bg-white shadow-[0_1px_3px_rgba(37,61,50,0.06)]",
        className,
      )}
    >
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-2 px-5 pb-1 pt-5">
          <div className="min-w-0">
            <h2 className="font-manrope text-[16px] font-bold text-[#253D32]">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-[12px] text-[#6f756e]">{subtitle}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={cn("p-5", title && "pt-3.5", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Compact metric tile used above filterable lists. */
export function ManagerSummaryTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-[14px] border border-[#E6E2D6] bg-white px-4 py-3.5 shadow-[0_1px_3px_rgba(37,61,50,0.06)]">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#8a8f88]">{label}</p>
      <p className="mt-1 font-manrope text-[20px] font-bold leading-tight tracking-tight text-[#253D32]">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-[#8a8f88]">{hint}</p> : null}
    </div>
  );
}
