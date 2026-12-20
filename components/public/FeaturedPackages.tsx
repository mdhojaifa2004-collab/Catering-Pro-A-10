"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PackageCard } from "./PackageCard";
import { PUBLIC_BTN, PUBLIC_STYLES, PUBLIC_WRAP } from "./styles";

/** Homepage "Featured catering packages" grid, driven by published featured packages. */
export function FeaturedPackages() {
  const { state } = useStore();

  const featured = state.packages
    .filter((pkg) => pkg.status === "published" && pkg.featured)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  return (
    <section className="bg-white py-[60px] sm:py-[88px]">
      <div className={PUBLIC_WRAP}>
        <div className="mb-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 className={PUBLIC_STYLES.sectionHead}>Featured catering packages</h2>
            <p className={PUBLIC_STYLES.sectionCopy}>
              Hand-picked packages from top-rated partners across Bangladesh.
            </p>
          </div>
          <Link href="/packages" className={cn(PUBLIC_BTN.outline, PUBLIC_BTN.sm, "shrink-0")}>
            View all packages
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-[18px] border border-dashed border-[#cfc7b4] bg-[#FBF8F2] px-6 py-10 text-center">
            <h3 className="font-playfair text-[22px] text-[#0F3B3A]">Fresh menus are on the way</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#6B726F]">
              Our partners are putting the finishing touches on this month&apos;s picks. Browse every published package
              in the meantime.
            </p>
            <Link href="/packages" className={cn(PUBLIC_BTN.primary, PUBLIC_BTN.sm, "mt-4")}>
              Explore packages
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                categoryName={state.categories.find((category) => category.id === pkg.categoryId)?.name ?? "Catering"}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
