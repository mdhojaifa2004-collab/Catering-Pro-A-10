"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, UtensilsCrossed } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatMoney } from "@/lib/utils";
import { StarRating, RelatedPackageCard } from "./PackageCard";
import { PublicLoading } from "./PublicStates";
import { PUBLIC_BTN, PUBLIC_STYLES, PUBLIC_WRAP } from "./styles";

/**
 * Public package details screen (`/packages/[id]`).
 * Only published packages are visible here; drafts and archived packages fall
 * through to the friendly "package not found" panel.
 */
export function PackageDetailView({ id }: { id: string }) {
  const { state, hydrated } = useStore();
  // The selected gallery image is stored as a URL so it never points at a stale index.
  const [activeImage, setActiveImage] = useState<string | null>(null);

  if (!hydrated) {
    return <PublicLoading label="Loading package details…" />;
  }

  const pkg = state.packages.find((item) => item.id === id && item.status === "published");

  if (!pkg) {
    return (
      <div className={cn(PUBLIC_WRAP, "py-16")}>
        <nav aria-label="Breadcrumb" className={PUBLIC_STYLES.breadcrumb}>
          <Link href="/" className="transition hover:text-[#0F3B3A]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/packages" className="transition hover:text-[#0F3B3A]">
            Catering Services
          </Link>{" "}
          / <span className="font-medium text-[#1C2321]">Package not found</span>
        </nav>
        <div className="rounded-[18px] border border-dashed border-[#cfc7b4] bg-[#FBF8F2] px-6 py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF3DC] text-[#9a5f0a]">
            <UtensilsCrossed className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-playfair text-[clamp(28px,3.6vw,38px)] leading-tight text-[#0F3B3A]">
            We couldn&apos;t find that package
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#6B726F]">
            It may have been unpublished or removed by the caterer. Browse the rest of our verified catering packages
            to find something just as delicious.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/packages" className={PUBLIC_BTN.primary}>
              Explore Catering Services
            </Link>
            <Link href="/" className={PUBLIC_BTN.outline}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const categoryName = state.categories.find((category) => category.id === pkg.categoryId)?.name ?? "Catering";
  const manager = state.managers.find((item) => item.id === pkg.managerId);
  const gallery = pkg.gallery.length > 0 ? pkg.gallery : [pkg.image];
  const mainImage = activeImage && gallery.includes(activeImage) ? activeImage : gallery[0];
  const thumbnails = gallery.slice(1, 4);

  // Show the data-driven notes, then always include the platform payment policy.
  const paymentNote = "Payment is made after the event is marked Completed.";
  const infoItems = pkg.additionalInfo.includes(paymentNote)
    ? pkg.additionalInfo
    : [...pkg.additionalInfo, paymentNote];

  const startedYear = manager ? Number(manager.since) : NaN;
  const yearsInBusiness = Number.isFinite(startedYear) ? new Date().getFullYear() - startedYear : NaN;
  const managerInitial = manager?.businessName.trim().charAt(0).toUpperCase() || "C";

  // Related packages: same category first, topped up with other published picks.
  const published = state.packages.filter((item) => item.status === "published" && item.id !== pkg.id);
  const sameCategory = published
    .filter((item) => item.categoryId === pkg.categoryId)
    .sort((a, b) => b.rating - a.rating);
  const others = published
    .filter((item) => item.categoryId !== pkg.categoryId)
    .sort((a, b) => b.rating - a.rating);
  const related = [...sameCategory, ...others].slice(0, 3);

  return (
    <div className={cn(PUBLIC_WRAP, "pt-7")}>
      <nav aria-label="Breadcrumb" className={PUBLIC_STYLES.breadcrumb}>
        <Link href="/" className="transition hover:text-[#0F3B3A]">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/packages" className="transition hover:text-[#0F3B3A]">
          Catering Services
        </Link>{" "}
        / <span className="font-medium text-[#1C2321]">{pkg.title}</span>
      </nav>

      <div className="grid items-start gap-10 pb-14 lg:grid-cols-[1.6fr_1fr] lg:gap-12 lg:pb-[72px]">
        {/* Main column */}
        <div className="min-w-0">
          {/* Gallery: large main image plus up to three thumbnails */}
          <div className="grid grid-cols-3 grid-rows-[200px_80px] gap-3 sm:grid-cols-[3fr_1fr] sm:grid-rows-[repeat(3,110px)]">
            <div className="relative col-span-3 row-span-1 overflow-hidden rounded-[14px] bg-[#EFEAE0] sm:col-span-1 sm:row-span-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- package images may be custom URLs or data URLs from the store */}
              <img src={mainImage} alt={pkg.title} className="h-full w-full object-cover" />
            </div>
            {thumbnails.map((image, index) => {
              const selected = image === mainImage;
              return (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(image)}
                  aria-label={`Show photo ${index + 2} of ${pkg.title}`}
                  aria-pressed={selected}
                  className={cn(
                    "relative h-full w-full overflow-hidden rounded-[14px] bg-[#EFEAE0] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9A23B]",
                    selected ? "ring-2 ring-[#0F3B3A] ring-offset-2" : "hover:opacity-90",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- package images may be custom URLs or data URLs from the store */}
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>

          <span className="mt-8 inline-block rounded-full bg-[#E9A23B33] px-3 py-[3px] text-xs font-medium text-[#7a4b05]">
            {categoryName}
          </span>
          <h1 className="mb-2.5 mt-2.5 font-playfair text-[clamp(28px,3.6vw,40px)] leading-[1.12] text-[#0F3B3A]">
            {pkg.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <StarRating rating={pkg.rating} />
            <span className="text-[#6B726F]">
              {pkg.rating > 0 ? (
                <>
                  <span className="font-medium text-[#1C2321]">{pkg.rating.toFixed(1)}</span> · {pkg.reviewCount}{" "}
                  {pkg.reviewCount === 1 ? "review" : "reviews"}
                </>
              ) : (
                "New partner package — be the first to book"
              )}
            </span>
          </div>
          <p className="mt-3.5 max-w-[62ch] text-[15px] leading-relaxed text-[#46504d]">{pkg.description}</p>

          {/* Key facts */}
          <dl className="my-7 flex flex-wrap gap-x-8 gap-y-4 border-y border-[#E6E1D6] py-4">
            <div>
              <dt className="text-xs text-[#6B726F]">Price per person</dt>
              <dd className="mt-0.5 text-base font-semibold text-[#1C2321]">{formatMoney(pkg.pricePerPerson)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B726F]">Minimum guests</dt>
              <dd className="mt-0.5 text-base font-semibold text-[#1C2321]">{pkg.minGuests}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B726F]">Menu items</dt>
              <dd className="mt-0.5 text-base font-semibold text-[#1C2321]">
                {pkg.menu.length} {pkg.menu.length === 1 ? "dish" : "dishes"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B726F]">Service area</dt>
              <dd className="mt-0.5 text-base font-semibold text-[#1C2321]">{pkg.location || "Bangladesh"}</dd>
            </div>
          </dl>

          {/* Included menu */}
          <section className="mt-10" aria-labelledby="included-menu-heading">
            <h2 id="included-menu-heading" className="mb-4 font-playfair text-[28px] leading-tight text-[#0F3B3A]">
              Included menu
            </h2>
            {pkg.menu.length === 0 ? (
              <p className="rounded-[14px] border border-dashed border-[#cfc7b4] bg-[#FBF8F2] px-5 py-6 text-sm text-[#6B726F]">
                The caterer is still finalising this menu. Send a booking request to ask for the latest dishes.
              </p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {pkg.menu.map((item) => (
                  <li key={item.id} className="flex gap-3.5 rounded-[14px] border border-[#E6E1D6] bg-white p-3">
                    <div className="h-[84px] w-[84px] flex-none overflow-hidden rounded-[10px] bg-[#EFEAE0]">
                      {/* eslint-disable-next-line @next/next/no-img-element -- menu images come from the store */}
                      <img src={item.image || pkg.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold leading-snug text-[#1C2321]">{item.name}</h3>
                      <span className="block text-xs font-medium text-[#9a5f0a]">{item.category}</span>
                      {item.description ? (
                        <p className="mt-0.5 text-[13px] leading-relaxed text-[#6B726F]">{item.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Additional information */}
          <section className="mt-10" aria-labelledby="additional-info-heading">
            <h2 id="additional-info-heading" className="mb-4 font-playfair text-[28px] leading-tight text-[#0F3B3A]">
              Additional information
            </h2>
            <ul>
              {infoItems.map((info, index) => (
                <li
                  key={`${info}-${index}`}
                  className="flex gap-2.5 border-b border-[#E6E1D6] py-2.5 text-[15px] leading-relaxed text-[#1C2321]"
                >
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-[#2E8B57]" strokeWidth={2.5} />
                  <span>{info}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Catering business */}
          {manager ? (
            <section className="mt-10" aria-labelledby="catering-business-heading">
              <h2
                id="catering-business-heading"
                className="mb-4 font-playfair text-[28px] leading-tight text-[#0F3B3A]"
              >
                Catering business
              </h2>
              <div className="flex items-center gap-3.5 rounded-[18px] border border-[#E6E1D6] bg-white p-6 shadow-[0_2px_12px_rgba(15,59,58,0.06)]">
                {manager.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element -- partner avatars come from the store
                  <img
                    src={manager.avatar}
                    alt=""
                    className="h-[52px] w-[52px] flex-none rounded-full object-cover"
                  />
                ) : (
                  <span className="grid h-[52px] w-[52px] flex-none place-items-center rounded-full bg-[#0F3B3A] font-playfair text-[22px] text-[#E9A23B]">
                    {managerInitial}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="font-playfair text-[22px] leading-tight text-[#0F3B3A]">{manager.businessName}</h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#6B726F]">
                    Managed by {manager.name} · {manager.businessAddress}
                    {yearsInBusiness > 0 ? ` · ${yearsInBusiness} years in business` : ""}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#6B726F]">
                    {manager.rating > 0 ? (
                      <>
                        <span className="font-medium text-[#1C2321]">{manager.rating.toFixed(1)}</span> rating from{" "}
                        {manager.reviewCount} reviews ·{" "}
                      </>
                    ) : null}
                    Responds {manager.responseTime.toLowerCase()}
                  </p>
                </div>
              </div>
            </section>
          ) : null}
        </div>

        {/* Sticky booking sidebar */}
        <aside className="lg:sticky lg:top-[92px]" aria-label="Booking summary">
          <div className="rounded-[18px] border border-[#E6E1D6] bg-white p-6 shadow-[0_2px_12px_rgba(15,59,58,0.06)]">
            <p className="text-[30px] font-semibold leading-none text-[#1C2321]">
              {formatMoney(pkg.pricePerPerson)}{" "}
              <span className="text-sm font-normal text-[#6B726F]">/ person</span>
            </p>
            <p className="mb-3.5 mt-1 text-[13px] text-[#6B726F]">Minimum {pkg.minGuests} guests</p>

            <div className="flex justify-between gap-3 py-1.5 text-sm">
              <span className="text-[#6B726F]">Example total, {pkg.minGuests} guests</span>
              <span className="font-medium text-[#1C2321]">{formatMoney(pkg.pricePerPerson * pkg.minGuests)}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-[#E6E1D6] py-1.5 text-sm">
              <span className="text-[#6B726F]">Guest range</span>
              <span className="font-medium text-[#1C2321]">
                {pkg.minGuests}–{pkg.maxGuests} guests
              </span>
            </div>

            <Link href={`/packages/${pkg.id}/book`} className={cn(PUBLIC_BTN.accent, PUBLIC_BTN.block, "mt-3.5")}>
              Book This Package
            </Link>
            <p className={cn(PUBLIC_STYLES.note, "mt-4")}>
              You pay nothing now. Payment opens after your event is completed.
            </p>
          </div>
        </aside>
      </div>

      {/* Related packages */}
      {related.length > 0 ? (
        <section className="pb-[72px]" aria-labelledby="related-packages-heading">
          <h2 id="related-packages-heading" className="mb-[18px] font-playfair text-[28px] leading-tight text-[#0F3B3A]">
            Related packages
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <RelatedPackageCard
                key={item.id}
                pkg={item}
                categoryName={state.categories.find((category) => category.id === item.categoryId)?.name ?? "Catering"}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
