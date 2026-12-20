import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "blue" | "navy" | "green" | "amber" | "red" | "slate";

const TONES: Record<Tone, string> = {
  blue: "bg-[#EEF1F8] text-[#5269B0]",
  navy: "bg-[#E7EBF4] text-[#202A44]",
  green: "bg-[#1F9D6B14] text-[#12744e]",
  amber: "bg-[#D98A1F1a] text-[#9a5f0a]",
  red: "bg-[#D0443B14] text-[#a32f27]",
  slate: "bg-[#6B748814] text-[#4b5466]",
};

interface AdminPageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function AdminPageHeader({ title, subtitle, actions }: AdminPageHeaderProps) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[20px] font-bold tracking-tight text-[#20263A]">{title}</h1>
        {subtitle ? <p className="mt-0.5 text-[13px] text-[#6B7488]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

interface AdminStatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}

export function AdminStatCard({ label, value, hint, icon: Icon, tone = "blue" }: AdminStatCardProps) {
  return (
    <div className="rounded-lg border border-[#E4E8F0] bg-white p-4 sm:p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-0.5 text-[12px] font-medium text-[#6B7488]">{label}</p>
        <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px]", TONES[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 text-[24px] font-bold leading-none tracking-tight text-[#20263A]">{value}</p>
      {hint ? <p className="mt-2 text-[11.5px] text-[#7a8499]">{hint}</p> : null}
    </div>
  );
}

interface AdminCardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function AdminCard({ title, subtitle, action, children, className, bodyClassName }: AdminCardProps) {
  return (
    <section className={cn("rounded-lg border border-[#E4E8F0] bg-white", className)}>
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-2 px-4 pb-1 pt-4 sm:px-5">
          <div className="min-w-0">
            <h2 className="text-[14px] font-bold text-[#20263A]">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-[12px] text-[#6B7488]">{subtitle}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={cn("p-4 sm:p-5", title && "pt-3 sm:pt-3", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Small inline summary tile used above filterable tables. */
export function AdminSummaryTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-lg border border-[#E4E8F0] bg-white px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-[#7a8499]">{label}</p>
      <p className="mt-1 text-[19px] font-bold leading-tight tracking-tight text-[#20263A]">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-[#7a8499]">{hint}</p> : null}
    </div>
  );
}
