import Link from "next/link";
import { Star } from "lucide-react";
import type { CateringPackage } from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";
import { PUBLIC_BTN } from "./styles";

/** Short pill label for a category ("Wedding Catering" -> "Wedding"). */
export function shortCategoryLabel(categoryName: string) {
  return categoryName.split(" ")[0] || categoryName;
}

/** Five-star display with filled stars based on the rounded rating. */
export function StarRating({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((position) => (
        <Star
          key={position}
          aria-hidden="true"
          className={cn(
            "h-3.5 w-3.5",
            position <= filled ? "fill-[#E9A23B] text-[#E9A23B]" : "fill-[#E6E1D6] text-[#E6E1D6]",
          )}
        />
      ))}
    </span>
  );
}

interface PackageCardProps {
  pkg: CateringPackage;
  categoryName: string;
  /** `featured` is the compact home card; `listing` adds the description used on /packages. */
  variant?: "featured" | "listing";
}

/** Public package card used on the homepage and the packages listing. */
export function PackageCard({ pkg, categoryName, variant = "featured" }: PackageCardProps) {
  const isFeatured = variant === "featured";
  const href = `/packages/${pkg.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-[#E6E1D6] bg-white shadow-[0_2px_12px_rgba(15,59,58,0.06)] transition duration-200 hover:-translate-y-[3px] hover:shadow-[0_8px_24px_rgba(15,59,58,0.1)]">
      <Link href={href} className="relative block h-[200px] w-full overflow-hidden bg-[#EFEAE0]">
        {/* eslint-disable-next-line @next/next/no-img-element -- package covers may be custom URLs or data URLs from the store */}
        <img
          src={pkg.image}
          alt={pkg.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0F3B3A] shadow-sm">
          {shortCategoryLabel(categoryName)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-[13px] font-medium text-[#9a5f0a]">{categoryName}</span>
        <h3 className="mb-2.5 mt-1 font-playfair text-[21px] leading-tight text-[#0F3B3A]">
          <Link href={href} className="transition hover:text-[#9a5f0a]">
            {pkg.title}
          </Link>
        </h3>

        {isFeatured ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-sm text-[#6B726F]">
            <span>Min. {pkg.minGuests} guests</span>
            <span className="inline-flex items-center gap-1.5">
              <StarRating rating={pkg.rating} />
              <span className="font-medium text-[#6B726F]">{pkg.rating > 0 ? pkg.rating.toFixed(1) : "New"}</span>
            </span>
          </div>
        ) : (
          <p className="mb-3.5 line-clamp-2 text-sm leading-relaxed text-[#6B726F]">{pkg.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E6E1D6] pt-4">
          <div>
            <p className="text-[22px] font-semibold leading-none text-[#1C2321]">
              {formatMoney(pkg.pricePerPerson)}{" "}
              <span className="text-[13px] font-normal text-[#6B726F]">/ person</span>
            </p>
            {isFeatured ? null : (
              <span className="mt-1.5 block text-[13px] text-[#6B726F]">Min. {pkg.minGuests} guests</span>
            )}
          </div>
          <Link href={href} className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.sm, "shrink-0")}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Compact linked card for the "Related packages" row on package details. */
export function RelatedPackageCard({ pkg, categoryName }: { pkg: CateringPackage; categoryName: string }) {
  return (
    <Link
      href={`/packages/${pkg.id}`}
      className="group block overflow-hidden rounded-[14px] border border-[#E6E1D6] bg-white shadow-[0_2px_12px_rgba(15,59,58,0.06)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,59,58,0.1)]"
    >
      <div className="relative h-[130px] w-full overflow-hidden bg-[#EFEAE0]">
        {/* eslint-disable-next-line @next/next/no-img-element -- package covers may be custom URLs or data URLs from the store */}
        <img
          src={pkg.image}
          alt={pkg.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="px-4 py-3.5">
        <span className="text-[13px] font-medium text-[#9a5f0a]">{categoryName}</span>
        <h3 className="mb-2 mt-0.5 font-playfair text-[17px] leading-tight text-[#0F3B3A] transition group-hover:text-[#9a5f0a]">
          {pkg.title}
        </h3>
        <p className="text-[18px] font-semibold text-[#1C2321]">
          {formatMoney(pkg.pricePerPerson)}{" "}
          <span className="text-[12px] font-normal text-[#6B726F]">/ person</span>
        </p>
      </div>
    </Link>
  );
}
