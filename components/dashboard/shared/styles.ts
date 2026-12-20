/**
 * Per-dashboard Tailwind class recipes.
 * Each dashboard has its own palette, radius and typography scale so the three
 * workspaces feel like separate products instead of one recolored template.
 */

export const ADMIN_STYLES = {
  pageTitle: "text-[20px] font-bold tracking-tight text-[#20263A]",
  pageSubtitle: "mt-0.5 text-[13px] text-[#6B7488]",
  card: "rounded-lg border border-[#E4E8F0] bg-white",
  cardPad: "p-4 sm:p-5",
  cardTitle: "text-[14px] font-bold text-[#20263A]",
  sectionSub: "text-[12px] text-[#6B7488]",
  label: "mb-1 block text-[12px] font-semibold text-[#4b5466]",
  input:
    "h-9 w-full rounded-lg border border-[#E4E8F0] bg-white px-3 text-[13px] text-[#20263A] outline-none transition placeholder:text-[#9aa3b5] focus:border-[#5269B0] focus:ring-2 focus:ring-[#5269B0]/15",
  select:
    "h-9 w-full rounded-lg border border-[#E4E8F0] bg-white px-3 text-[13px] text-[#20263A] outline-none transition focus:border-[#5269B0] focus:ring-2 focus:ring-[#5269B0]/15",
  textarea:
    "min-h-24 w-full rounded-lg border border-[#E4E8F0] bg-white px-3 py-2 text-[13px] text-[#20263A] outline-none transition placeholder:text-[#9aa3b5] focus:border-[#5269B0] focus:ring-2 focus:ring-[#5269B0]/15",
  btnPrimary:
    "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#5269B0] px-3.5 text-[12px] font-semibold text-white transition hover:bg-[#43599b] disabled:cursor-not-allowed disabled:opacity-50",
  btnPrimarySm:
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#5269B0] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#43599b] disabled:cursor-not-allowed disabled:opacity-50",
  btnSecondary:
    "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#E4E8F0] bg-white px-3.5 text-[12px] font-semibold text-[#20263A] transition hover:bg-[#F3F5F9] disabled:cursor-not-allowed disabled:opacity-50",
  btnSecondarySm:
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#E4E8F0] bg-white px-2.5 text-[11px] font-semibold text-[#20263A] transition hover:bg-[#F3F5F9] disabled:cursor-not-allowed disabled:opacity-50",
  btnDanger:
    "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#f1c9c6] bg-white px-3.5 text-[12px] font-semibold text-[#D0443B] transition hover:bg-[#D0443B]/10 disabled:cursor-not-allowed disabled:opacity-50",
  btnDangerSm:
    "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#f1c9c6] bg-white px-2.5 text-[11px] font-semibold text-[#D0443B] transition hover:bg-[#D0443B]/10 disabled:cursor-not-allowed disabled:opacity-50",
  btnGhost:
    "inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#5269B0] transition hover:underline",
  muted: "text-[#6B7488]",
  th: "whitespace-nowrap px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-[#6B7488]",
  td: "whitespace-nowrap border-t border-[#E4E8F0] px-3 py-2.5 text-[12px] text-[#20263A]",
  tableWrap: "overflow-x-auto",
  tableHead: "bg-[#F8F9FC]",
};

export const CUSTOMER_STYLES = {
  pageTitle: "font-playfair text-3xl font-semibold leading-tight text-[#242722] sm:text-4xl",
  pageSubtitle: "mt-1.5 text-[15px] text-[#7a7d74]",
  card: "rounded-2xl border border-[#E8E2D6] bg-white",
  cardPad: "p-5 sm:p-6",
  cardTitle: "font-playfair text-[21px] font-semibold text-[#242722]",
  sectionSub: "text-[13px] text-[#7a7d74]",
  label: "mb-1.5 block text-[13px] font-medium text-[#242722]",
  input:
    "w-full rounded-full border border-[#E8E2D6] bg-white px-4 py-2.5 text-sm text-[#242722] outline-none transition placeholder:text-[#9a9d94] focus:border-[#C77B58] focus:ring-2 focus:ring-[#C77B58]/15",
  select:
    "w-full rounded-full border border-[#E8E2D6] bg-white px-4 py-2.5 text-sm text-[#242722] outline-none transition focus:border-[#C77B58] focus:ring-2 focus:ring-[#C77B58]/15",
  textarea:
    "min-h-24 w-full rounded-2xl border border-[#E8E2D6] bg-white px-4 py-3 text-sm text-[#242722] outline-none transition placeholder:text-[#9a9d94] focus:border-[#C77B58] focus:ring-2 focus:ring-[#C77B58]/15",
  btnPrimary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#242722] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50",
  btnPrimarySm:
    "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#242722] px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50",
  btnAccent:
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#C77B58] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b46a49] disabled:cursor-not-allowed disabled:opacity-50",
  btnAccentSm:
    "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C77B58] px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:bg-[#b46a49] disabled:cursor-not-allowed disabled:opacity-50",
  btnOutline:
    "inline-flex items-center justify-center gap-2 rounded-full border border-[#242722] bg-transparent px-5 py-2.5 text-sm font-medium text-[#242722] transition hover:bg-[#242722] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
  btnOutlineSm:
    "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#242722] bg-transparent px-3.5 py-1.5 text-[13px] font-medium text-[#242722] transition hover:bg-[#242722] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
  btnDanger:
    "inline-flex items-center justify-center gap-2 rounded-full border border-[#e4c4b6] bg-transparent px-5 py-2.5 text-sm font-medium text-[#a4543a] transition hover:bg-[#C77B58]/10 disabled:cursor-not-allowed disabled:opacity-50",
  btnDangerSm:
    "inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e4c4b6] bg-transparent px-3.5 py-1.5 text-[13px] font-medium text-[#a4543a] transition hover:bg-[#C77B58]/10 disabled:cursor-not-allowed disabled:opacity-50",
  btnGhost:
    "inline-flex items-center gap-1.5 text-[13px] font-medium text-[#C77B58] transition hover:text-[#a4543a] hover:underline",
  muted: "text-[#7a7d74]",
  th: "whitespace-nowrap px-4 py-3 text-left text-[12px] font-medium uppercase tracking-wide text-[#7a7d74]",
  td: "whitespace-nowrap border-t border-[#E8E2D6] px-4 py-3.5 text-sm text-[#242722]",
  tableWrap: "overflow-x-auto",
  tableHead: "bg-[#FBF8F2]",
};

export const MANAGER_STYLES = {
  pageTitle: "font-manrope text-[26px] font-bold leading-tight text-[#253D32]",
  pageSubtitle: "mt-1 text-sm text-[#6f756e]",
  card: "rounded-[14px] border border-[#E6E2D6] bg-white shadow-[0_1px_3px_rgba(37,61,50,0.06)]",
  cardPad: "p-5",
  cardTitle: "font-manrope text-base font-bold text-[#253D32]",
  sectionSub: "text-xs text-[#6f756e]",
  label: "mb-1.5 block text-[13px] font-medium text-[#252923]",
  input:
    "w-full rounded-[10px] border border-[#E6E2D6] bg-white px-3.5 py-2.5 text-sm text-[#252923] outline-none transition placeholder:text-[#9aa09a] focus:border-[#253D32] focus:ring-2 focus:ring-[#253D32]/10",
  select:
    "w-full rounded-[10px] border border-[#E6E2D6] bg-white px-3.5 py-2.5 text-sm text-[#252923] outline-none transition focus:border-[#253D32] focus:ring-2 focus:ring-[#253D32]/10",
  textarea:
    "min-h-24 w-full rounded-[10px] border border-[#E6E2D6] bg-white px-3.5 py-2.5 text-sm text-[#252923] outline-none transition placeholder:text-[#9aa09a] focus:border-[#253D32] focus:ring-2 focus:ring-[#253D32]/10",
  btnPrimary:
    "inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#253D32] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#1b2d25] disabled:cursor-not-allowed disabled:opacity-50",
  btnPrimarySm:
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#253D32] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1b2d25] disabled:cursor-not-allowed disabled:opacity-50",
  btnAccent:
    "inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#D69A62] px-4 py-2.5 text-[13px] font-semibold text-[#253D32] transition hover:bg-[#c88950] disabled:cursor-not-allowed disabled:opacity-50",
  btnAccentSm:
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#D69A62] px-3 py-1.5 text-xs font-semibold text-[#253D32] transition hover:bg-[#c88950] disabled:cursor-not-allowed disabled:opacity-50",
  btnOutline:
    "inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#253D32] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#253D32] transition hover:bg-[#253D32] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
  btnOutlineSm:
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#253D32] bg-white px-3 py-1.5 text-xs font-semibold text-[#253D32] transition hover:bg-[#253D32] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
  btnDanger:
    "inline-flex items-center justify-center gap-2 rounded-[10px] border border-[#e7c3be] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#C0392B] transition hover:bg-[#C0392B]/5 disabled:cursor-not-allowed disabled:opacity-50",
  btnDangerSm:
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#e7c3be] bg-white px-3 py-1.5 text-xs font-semibold text-[#C0392B] transition hover:bg-[#C0392B]/5 disabled:cursor-not-allowed disabled:opacity-50",
  btnGhost:
    "inline-flex items-center gap-1.5 text-xs font-semibold text-[#9a5f0a] transition hover:underline",
  muted: "text-[#6f756e]",
  th: "whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-[#6f756e]",
  td: "whitespace-nowrap border-t border-[#E6E2D6] px-4 py-3.5 text-[13px] text-[#252923]",
  tableWrap: "overflow-x-auto",
  tableHead: "bg-[#FAF8F3]",
};
