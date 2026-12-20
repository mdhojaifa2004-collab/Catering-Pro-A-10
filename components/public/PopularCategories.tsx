"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PUBLIC_STYLES, PUBLIC_WRAP } from "./styles";

/** Homepage category mosaic; each tile links to /packages filtered by that category. */
export function PopularCategories() {
  const { state } = useStore();

  return (
    <section className="bg-[#0F3B3A] py-[60px] sm:py-[88px]">
      <div className={PUBLIC_WRAP}>
        <div className="mb-10">
          <h2 className={cn(PUBLIC_STYLES.sectionHead, "text-white")}>Popular catering categories</h2>
          <p className={cn(PUBLIC_STYLES.sectionCopy, "text-white/70")}>
            Start with the kind of event you are planning.
          </p>
        </div>

        {state.categories.length === 0 ? (
          <p className="rounded-[14px] border border-dashed border-white/25 px-6 py-10 text-center text-sm text-white/70">
            Categories are being updated. Browse all packages in the meantime.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[200px_200px]">
            {state.categories.slice(0, 5).map((category, index) => (
              <Link
                key={category.id}
                href={`/packages?category=${encodeURIComponent(category.slug)}`}
                className={cn(
                  "group relative flex min-h-[140px] items-end overflow-hidden rounded-[14px] bg-[#092726] p-5",
                  index === 0 && "col-span-2 min-h-[170px] lg:col-span-1 lg:row-span-2 lg:min-h-0",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- category images come from the store */}
                <img
                  src={category.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#092726]/85 via-[#092726]/25 to-transparent" />
                <span className="relative z-10 font-playfair text-[20px] leading-tight text-white sm:text-[22px]">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
