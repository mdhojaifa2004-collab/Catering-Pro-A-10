import { CheckCircle2, MapPin, Star, Users, UtensilsCrossed } from "lucide-react";
import type { CateringPackage } from "@/lib/types";
import type { DashboardTheme } from "@/lib/dashboard";
import { cn, formatMoney } from "@/lib/utils";

const T = {
  admin: {
    image: "h-44 w-full rounded-lg border border-[#E4E8F0] object-cover sm:h-52",
    eyebrow: "text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#5269B0]",
    title: "mt-1 text-[19px] font-bold leading-snug tracking-tight text-[#20263A]",
    desc: "mt-2 text-[13px] leading-relaxed text-[#4b5466]",
    metaBox: "grid grid-cols-2 gap-3 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] p-4 sm:grid-cols-4",
    metaLabel: "text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]",
    metaValue: "mt-1 text-[13px] font-semibold text-[#20263A]",
    sectionTitle: "text-[12.5px] font-bold text-[#20263A]",
    menuItem: "rounded-lg border border-[#E4E8F0] bg-white p-3",
    menuName: "text-[12.5px] font-semibold text-[#20263A]",
    chip: "rounded bg-[#EEF1F8] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#3a4f94]",
    menuDesc: "mt-1 text-[11.5px] leading-relaxed text-[#6B7488]",
    info: "text-[12px] leading-relaxed text-[#4b5466]",
    dot: "text-[#5269B0]",
  },
  customer: {
    image: "h-48 w-full rounded-2xl border border-[#E8E2D6] object-cover sm:h-56",
    eyebrow: "text-[11px] font-medium uppercase tracking-[0.18em] text-[#727C58]",
    title: "mt-1.5 font-playfair text-[30px] font-normal leading-[1.1] text-[#242722]",
    desc: "mt-2.5 text-sm leading-relaxed text-[#5c5f57]",
    metaBox: "grid grid-cols-2 gap-3 rounded-2xl bg-[#F8F5EF] p-4 sm:grid-cols-4",
    metaLabel: "text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#7a7d74]",
    metaValue: "mt-1 text-sm font-semibold text-[#242722]",
    sectionTitle: "font-playfair text-[21px] leading-none text-[#242722]",
    menuItem: "rounded-2xl border border-[#E8E2D6] bg-white p-3.5",
    menuName: "text-sm font-medium text-[#242722]",
    chip: "rounded-full bg-[#727C5822] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#4f5a38]",
    menuDesc: "mt-1 text-[12.5px] leading-relaxed text-[#7a7d74]",
    info: "text-[13px] leading-relaxed text-[#5c5f57]",
    dot: "text-[#C77B58]",
  },
  manager: {
    image: "h-44 w-full rounded-xl border border-[#E6E2D6] object-cover sm:h-52",
    eyebrow: "text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#9a5f0a]",
    title: "mt-1 font-manrope text-[20px] font-bold leading-snug text-[#253D32]",
    desc: "mt-2 text-[13px] leading-relaxed text-[#4c514b]",
    metaBox: "grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F3] p-4 sm:grid-cols-4",
    metaLabel: "text-[10.5px] font-semibold uppercase tracking-wide text-[#7d827a]",
    metaValue: "mt-1 text-[13px] font-semibold text-[#253D32]",
    sectionTitle: "font-manrope text-[14px] font-bold text-[#253D32]",
    menuItem: "rounded-xl border border-[#E6E2D6] bg-white p-3",
    menuName: "text-[13px] font-semibold text-[#252923]",
    chip: "rounded-full bg-[#FBF0E2] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8a5a1f]",
    menuDesc: "mt-1 text-[12px] leading-relaxed text-[#6f756e]",
    info: "text-[12.5px] leading-relaxed text-[#4c514b]",
    dot: "text-[#D69A62]",
  },
} as const;

interface PackageDetailsProps {
  theme: DashboardTheme;
  pkg: CateringPackage;
  categoryName: string;
  managerName: string;
  /** Optional content rendered next to the title chips (for example a status badge). */
  chips?: React.ReactNode;
}

/** Read-only package summary with pricing, guest limits and included menu items. */
export function PackageDetails({ theme, pkg, categoryName, managerName, chips }: PackageDetailsProps) {
  const t = T[theme];
  return (
    <div className="space-y-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- covers can be custom URLs saved in the mock store */}
      <img src={pkg.image} alt={pkg.title} className={t.image} />

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={t.eyebrow}>{categoryName}</span>
          {pkg.featured ? <span className={t.chip}>Featured</span> : null}
          {chips}
        </div>
        <h3 className={t.title}>{pkg.title}</h3>
        <p className={t.desc}>{pkg.description}</p>
      </div>

      <div className={t.metaBox}>
        <div>
          <p className={t.metaLabel}>Price / guest</p>
          <p className={t.metaValue}>{formatMoney(pkg.pricePerPerson)}</p>
        </div>
        <div>
          <p className={t.metaLabel}>Guest range</p>
          <p className={t.metaValue}>
            {pkg.minGuests}–{pkg.maxGuests} guests
          </p>
        </div>
        <div>
          <p className={t.metaLabel}>Rating</p>
          <p className={cn(t.metaValue, "flex items-center gap-1")}>
            <Star className="h-3.5 w-3.5 fill-[#D98A1F] text-[#D98A1F]" />
            {pkg.rating > 0 ? `${pkg.rating.toFixed(1)} (${pkg.reviewCount})` : "New"}
          </p>
        </div>
        <div>
          <p className={t.metaLabel}>Partner</p>
          <p className={cn(t.metaValue, "truncate")} title={managerName}>
            {managerName}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#6B7488]">
        {pkg.location ? (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {pkg.location}
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" />
          Minimum {pkg.minGuests} guests
        </span>
        <span className="inline-flex items-center gap-1.5">
          <UtensilsCrossed className="h-3.5 w-3.5" />
          {pkg.menu.length} menu {pkg.menu.length === 1 ? "item" : "items"}
        </span>
      </div>

      <div>
        <h4 className={cn(t.sectionTitle, "mb-2.5 flex items-center gap-2")}>
          <UtensilsCrossed className={cn("h-4 w-4", t.dot)} />
          Included menu items
        </h4>
        {pkg.menu.length === 0 ? (
          <p className={t.info}>No menu items have been added to this package yet.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {pkg.menu.map((item) => (
              <li key={item.id} className={t.menuItem}>
                <div className="flex items-start justify-between gap-2">
                  <p className={t.menuName}>{item.name}</p>
                  <span className={cn(t.chip, "shrink-0")}>{item.category}</span>
                </div>
                {item.description ? <p className={t.menuDesc}>{item.description}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      {pkg.additionalInfo.length > 0 ? (
        <div>
          <h4 className={cn(t.sectionTitle, "mb-2")}>Good to know</h4>
          <ul className="space-y-1.5">
            {pkg.additionalInfo.map((info) => (
              <li key={info} className={cn(t.info, "flex items-start gap-2")}>
                <CheckCircle2 className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", t.dot)} />
                {info}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
