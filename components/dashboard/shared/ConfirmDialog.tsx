"use client";

import type { ReactNode } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import type { DashboardTheme } from "@/lib/dashboard";
import { Modal } from "./Modal";
import { ADMIN_STYLES, CUSTOMER_STYLES, MANAGER_STYLES } from "./styles";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  theme: DashboardTheme;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  onConfirm: () => void;
}

const BUTTONS = {
  admin: {
    primary: ADMIN_STYLES.btnPrimary,
    danger: ADMIN_STYLES.btnPrimary.replace("bg-[#5269B0]", "bg-[#D0443B]").replace("hover:bg-[#43599b]", "hover:bg-[#b3362e]"),
    cancel: ADMIN_STYLES.btnSecondary,
    iconDanger: "bg-[#D0443B14] text-[#D0443B]",
    iconPrimary: "bg-[#EEF1F8] text-[#5269B0]",
    text: "text-[13px] leading-relaxed text-[#4b5466]",
    round: "rounded-lg",
  },
  customer: {
    primary: CUSTOMER_STYLES.btnAccentSm,
    danger: CUSTOMER_STYLES.btnAccentSm.replace("bg-[#C77B58]", "bg-[#a4543a]").replace("hover:bg-[#b46a49]", "hover:bg-[#8e462e]"),
    cancel: CUSTOMER_STYLES.btnOutlineSm,
    iconDanger: "bg-[#C77B5822] text-[#a4543a]",
    iconPrimary: "bg-[#727C5822] text-[#4f5a38]",
    text: "text-sm leading-relaxed text-[#4c4f47]",
    round: "rounded-full",
  },
  manager: {
    primary: MANAGER_STYLES.btnPrimarySm,
    danger: MANAGER_STYLES.btnAccentSm.replace("bg-[#D69A62]", "bg-[#C0392B]").replace("text-[#253D32]", "text-white").replace("hover:bg-[#c88950]", "hover:bg-[#a32f23]"),
    cancel: MANAGER_STYLES.btnOutlineSm,
    iconDanger: "bg-[#C0392B14] text-[#C0392B]",
    iconPrimary: "bg-[#FBF0E2] text-[#9a5f0a]",
    text: "text-[13px] leading-relaxed text-[#4c514b]",
    round: "rounded-[10px]",
  },
} as const;

/** Confirmation dialog for destructive or state-changing actions. */
export function ConfirmDialog({
  theme,
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  onConfirm,
}: ConfirmDialogProps) {
  const b = BUTTONS[theme];
  const Icon = tone === "danger" ? AlertTriangle : HelpCircle;

  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <Modal theme={theme} open={open} onOpenChange={onOpenChange} title={title} size="sm">
      <div className="flex items-start gap-3.5">
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center", b.round, tone === "danger" ? b.iconDanger : b.iconPrimary)}>
          <Icon className="h-5 w-5" />
        </span>
        <div className={b.text}>{description}</div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
        <button type="button" className={b.cancel} onClick={() => onOpenChange(false)}>
          {cancelLabel}
        </button>
        <button type="button" className={tone === "danger" ? b.danger : b.primary} onClick={handleConfirm} autoFocus>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
