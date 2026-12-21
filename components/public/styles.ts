/**
 * Shared Tailwind recipes for the public (teal & saffron) website.
 * Mirrors the Figma design tokens: primary #0F3B3A, cream #FFF3DC,
 * paper #FBF8F2, accent #E9A23B, ink #1C2321, line #E6E1D6.
 */

export const PUBLIC_WRAP = "mx-auto w-full max-w-[1180px] px-6";

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-[10px] border font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9A23B] disabled:cursor-not-allowed disabled:opacity-50";

export const PUBLIC_BTN = {
    primary: `${BTN_BASE} border-transparent bg-[#0F3B3A] px-6 py-[13px] text-[15px] text-white hover:bg-[#092726]`,
    accent: `${BTN_BASE} border-transparent bg-[#E9A23B] px-6 py-[13px] text-[15px] text-[#1C2321] hover:bg-[#D8921F]`,
    outline: `${BTN_BASE} border-[#0F3B3A] bg-white px-6 py-[13px] text-[15px] text-[#0F3B3A] hover:bg-[#0F3B3A] hover:text-white`,
    secondary: `${BTN_BASE} border-[#0F3B3A]/20 bg-[#FFF3DC] px-6 py-[13px] text-[15px] text-[#0F3B3A] hover:bg-[#FCECD0]`,
    google: `${BTN_BASE} border-[#E6E1D6] bg-white px-6 py-[13px] text-[15px] text-[#1C2321] hover:bg-[#FBF8F2]`,
    sm: "px-4 py-[9px] text-sm",
    block: "w-full",
};

export const PUBLIC_STYLES = {
  sectionHead: "font-playfair text-[clamp(28px,3.4vw,40px)] leading-[1.15] text-[#0F3B3A]",
  sectionCopy: "mt-2 max-w-[520px] text-[15px] leading-relaxed text-[#6B726F]",
  input:
    "w-full rounded-[10px] border border-[#E6E1D6] bg-white px-3.5 py-3 text-[15px] text-[#1C2321] outline-none transition placeholder:text-[#9a9d94] focus:border-[#0F3B3A] focus:ring-2 focus:ring-[#E9A23B]/30",
  textarea:
    "min-h-[110px] w-full resize-y rounded-[10px] border border-[#E6E1D6] bg-white px-3.5 py-3 text-[15px] text-[#1C2321] outline-none transition placeholder:text-[#9a9d94] focus:border-[#0F3B3A] focus:ring-2 focus:ring-[#E9A23B]/30",
  label: "grid gap-1.5 text-sm font-medium text-[#1C2321]",
  errorText: "text-xs font-normal not-italic text-[#C0392B]",
  card: "rounded-[18px] border border-[#E6E1D6] bg-white shadow-[0_2px_12px_rgba(15,59,58,0.06)]",
  breadcrumb: "mb-3.5 text-[13px] text-[#6B726F]",
  alertError:
    "flex items-start gap-2.5 rounded-[10px] border border-[#e7c3be] bg-[#C0392B0d] px-3.5 py-3 text-sm leading-relaxed text-[#9a2c21]",
  note: "rounded-[10px] bg-[#FFF3DC] px-3.5 py-3 text-[13px] leading-relaxed text-[#6B726F]",
};
