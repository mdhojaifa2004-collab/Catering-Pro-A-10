"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import type { DashboardTheme } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

type ModalSize = "sm" | "md" | "lg" | "xl";

const SIZES: Record<ModalSize, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-3xl",
};

const THEME = {
  admin: {
    overlay: "bg-[#101728]/55 backdrop-blur-[2px]",
    content:
      "rounded-t-xl border border-[#E4E8F0] bg-white text-[#20263A] shadow-[0_24px_60px_rgba(16,23,40,0.28)] sm:rounded-lg",
    header: "border-b border-[#E4E8F0] px-5 py-4",
    body: "px-5 py-4",
    footer: "border-t border-[#E4E8F0] bg-[#F8F9FC] px-5 py-3.5",
    title: "text-[15px] font-bold tracking-tight text-[#20263A]",
    description: "mt-1 text-[12.5px] leading-relaxed text-[#6B7488]",
    close: "rounded-md p-1.5 text-[#6B7488] transition hover:bg-[#F3F5F9] hover:text-[#20263A]",
  },
  customer: {
    overlay: "bg-[#242722]/40 backdrop-blur-[3px]",
    content:
      "rounded-t-[26px] border border-[#E8E2D6] bg-[#FDFBF7] text-[#242722] shadow-[0_28px_70px_rgba(36,39,34,0.26)] sm:rounded-[26px]",
    header: "border-b border-[#E8E2D6] px-6 py-5",
    body: "px-6 py-5",
    footer: "border-t border-[#E8E2D6] bg-white/70 px-6 py-4",
    title: "font-playfair text-[27px] font-normal leading-tight text-[#242722]",
    description: "mt-1 text-sm leading-relaxed text-[#7a7d74]",
    close: "rounded-full p-2 text-[#7a7d74] transition hover:bg-[#EFEAE0] hover:text-[#242722]",
  },
  manager: {
    overlay: "bg-[#16241d]/50 backdrop-blur-[2px]",
    content:
      "rounded-t-2xl border border-[#E6E2D6] bg-white text-[#252923] shadow-[0_28px_70px_rgba(22,36,29,0.30)] sm:rounded-2xl",
    header: "border-b border-[#E6E2D6] px-6 py-4",
    body: "px-6 py-5",
    footer: "border-t border-[#E6E2D6] bg-[#FAF8F3] px-6 py-4",
    title: "font-manrope text-lg font-bold leading-snug text-[#253D32]",
    description: "mt-1 text-[13px] leading-relaxed text-[#6f756e]",
    close: "rounded-full p-2 text-[#6f756e] transition hover:bg-[#F1EEE6] hover:text-[#253D32]",
  },
} as const;

interface ModalProps {
  theme: DashboardTheme;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  size?: ModalSize;
  children: ReactNode;
  footer?: ReactNode;
}

/** Theme-aware dialog built on Radix Dialog (focus trap, Esc, scroll lock). */
export function Modal({ theme, open, onOpenChange, title, description, size = "md", children, footer }: ModalProps) {
  const t = THEME[theme];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={cn("fixed inset-0 z-[80]", t.overlay)} />
        <div className="fixed inset-0 z-[90] flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-4">
          <Dialog.Content
            className={cn(
              "relative flex max-h-[92dvh] w-full flex-col outline-none sm:max-h-[88vh]",
              SIZES[size],
              t.content,
            )}
          >
            <div className={cn("flex shrink-0 items-start justify-between gap-4", t.header)}>
              <div className="min-w-0">
                <Dialog.Title className={t.title}>{title}</Dialog.Title>
                {description ? <Dialog.Description className={t.description}>{description}</Dialog.Description> : null}
              </div>
              <Dialog.Close className={cn("shrink-0", t.close)} aria-label="Close dialog">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <div className={cn("min-h-0 flex-1 overflow-y-auto", t.body)}>{children}</div>
            {footer ? (
              <div className={cn("flex shrink-0 flex-wrap items-center justify-end gap-2.5", t.footer)}>{footer}</div>
            ) : null}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
