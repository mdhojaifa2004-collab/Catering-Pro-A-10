"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PackageCard } from "./PackageCard";
import { PUBLIC_BTN, PUBLIC_STYLES, PUBLIC_WRAP } from "./styles";

const PAGE_SIZE = 6;

type SortKey = "newest" | "price-low" | "price-high";

/** Builds a compact page number list with ellipses for very large result sets. */
function paginationItems(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const items: (number | "gap")[] = [1];
  if (current > 3) items.push("gap");
  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page += 1) {
    items.push(page);
  }
  if (current < total - 2) items.push("gap");
  items.push(total);
  return items;
}

/**
 * Filterable, sortable and paginated catalogue of published packages.
 * `initialCategorySlug` comes from the URL (`?category=wedding-catering`)
 * so category links on the homepage and footer land pre-filtered.
 */
export function PackagesBrowser({ initialCategorySlug }: { initialCategorySlug?: string }) {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategorySlug ?? "all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const categories = state.categories;
  const activeSlug = categories.some((category) => category.slug === categorySlug) ? categorySlug : "all";
  const activeCategory = categories.find((category) => category.slug === activeSlug);
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name ?? "Catering";

  const term = query.trim().toLowerCase();
  const min = minPrice.trim() === "" ? null : Number(minPrice);
  const max = maxPrice.trim() === "" ? null : Number(maxPrice);

  const filtered = state.packages
    .filter((pkg) => pkg.status === "published")
    .map((pkg) => ({
      pkg,
      categoryName: categoryName(pkg.categoryId),
      managerName: state.managers.find((manager) => manager.id === pkg.managerId)?.businessName ?? "",
    }))
    .filter(({ pkg, categoryName: catName, managerName }) => {
      const matchesTerm =
        !term ||
        pkg.title.toLowerCase().includes(term) ||
        pkg.description.toLowerCase().includes(term) ||
        catName.toLowerCase().includes(term) ||
        managerName.toLowerCase().includes(term) ||
        pkg.location.toLowerCase().includes(term) ||
        pkg.tags.some((tag) => tag.toLowerCase().includes(term));
      const matchesCategory = !activeCategory || pkg.categoryId === activeCategory.id;
      const matchesMin = min === null || !Number.isFinite(min) || pkg.pricePerPerson >= min;
      const matchesMax = max === null || !Number.isFinite(max) || pkg.pricePerPerson <= max;
      return matchesTerm && matchesCategory && matchesMin && matchesMax;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return a.pkg.pricePerPerson - b.pkg.pricePerPerson;
      if (sortBy === "price-high") return b.pkg.pricePerPerson - a.pkg.pricePerPerson;
      // Newest first: chronological creation date, highest first.
      return b.pkg.createdAt.localeCompare(a.pkg.createdAt);
    });

  // Clamp the page in case a filter change shrinks the result set.
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIndex = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = (safePage - 1) * PAGE_SIZE + pageItems.length;
  const hasActiveFilters =
    query.trim() !== "" || activeSlug !== "all" || minPrice.trim() !== "" || maxPrice.trim() !== "" || sortBy !== "newest";

  const clearFilters = () => {
    setQuery("");
    setCategorySlug("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
    setPage(1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Filters apply as you type; pressing Enter should not reload the page.
    event.preventDefault();
  };

  return (
    <>
      {/* Page head */}
      <section className="bg-[#FFF3DC] pb-12 pt-10">
        <div className={PUBLIC_WRAP}>
          <nav aria-label="Breadcrumb" className={PUBLIC_STYLES.breadcrumb}>
            <Link href="/" className="transition hover:text-[#0F3B3A]">
              Home
            </Link>{" "}
            / <span className="font-medium text-[#1C2321]">Catering Services</span>
          </nav>
          <h1 className="mb-2 font-playfair text-[clamp(30px,4vw,44px)] leading-[1.15] text-[#0F3B3A]">
            All catering packages
          </h1>
          <p className="max-w-[560px] text-[15px] leading-relaxed text-[#46504d]">
            Compare menus and prices per person from verified catering partners across Bangladesh.
          </p>
        </div>
      </section>

      <div className={cn(PUBLIC_WRAP, "pb-20")}>
        {/* Filter panel overlaps the page head by 28px, as in the design */}
        <form
          role="search"
          onSubmit={handleSubmit}
          aria-label="Filter catering packages"
          className="relative z-10 -mt-7 grid gap-3 rounded-[18px] border border-[#E6E1D6] bg-white p-[18px] shadow-[0_2px_12px_rgba(15,59,58,0.06)] sm:grid-cols-2 lg:grid-cols-[2fr_1.3fr_0.8fr_0.8fr_1.2fr_auto] lg:items-center"
        >
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8d84]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search packages"
              aria-label="Search packages"
              className={cn(PUBLIC_STYLES.input, "pl-10")}
            />
          </div>

          <select
            value={activeSlug}
            onChange={(event) => {
              setCategorySlug(event.target.value);
              setPage(1);
            }}
            aria-label="Category"
            className={cn(PUBLIC_STYLES.input, "appearance-none pr-8")}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            value={minPrice}
            onChange={(event) => {
              setMinPrice(event.target.value);
              setPage(1);
            }}
            placeholder="Min ৳"
            aria-label="Minimum price per person"
            className={PUBLIC_STYLES.input}
          />

          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={50}
            value={maxPrice}
            onChange={(event) => {
              setMaxPrice(event.target.value);
              setPage(1);
            }}
            placeholder="Max ৳"
            aria-label="Maximum price per person"
            className={PUBLIC_STYLES.input}
          />

          <select
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value as SortKey);
              setPage(1);
            }}
            aria-label="Sort packages"
            className={cn(PUBLIC_STYLES.input, "appearance-none pr-8")}
          >
            <option value="newest">Newest first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className={cn(PUBLIC_BTN.outline, "whitespace-nowrap px-5 py-3 lg:justify-self-end")}
          >
            Clear filters
          </button>
        </form>

        {/* Result count */}
        <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#6B726F]">
          <p aria-live="polite">
            {filtered.length === 0 ? (
              <>
                Showing <b className="font-semibold text-[#1C2321]">0</b> packages
              </>
            ) : (
              <>
                Showing{" "}
                <b className="font-semibold text-[#1C2321]">
                  {startIndex}–{endIndex}
                </b>{" "}
                of <b className="font-semibold text-[#1C2321]">{filtered.length}</b>{" "}
                {filtered.length === 1 ? "package" : "packages"}
              </>
            )}
            {activeCategory ? (
              <>
                {" "}
                in <span className="font-medium text-[#1C2321]">{activeCategory.name}</span>
              </>
            ) : null}
            {query.trim() ? (
              <>
                {" "}
                for <span className="font-medium text-[#1C2321]">&ldquo;{query.trim()}&rdquo;</span>
              </>
            ) : null}
          </p>
          {totalPages > 1 ? (
            <p className="text-[13px] text-[#8a8d84]">
              Page {safePage} of {totalPages}
            </p>
          ) : null}
        </div>

        {/* Results */}
        {pageItems.length === 0 ? (
          <div className="my-9 rounded-[18px] border border-dashed border-[#cfc7b4] bg-[#FBF8F2] px-6 py-10 text-center">
            <h2 className="mb-1.5 font-playfair text-[26px] leading-tight text-[#0F3B3A]">
              No packages match your search
            </h2>
            <p className="mx-auto mb-5 max-w-md text-[15px] leading-relaxed text-[#6B726F]">
              Try a different category or widen your price range.
            </p>
            <button type="button" onClick={clearFilters} className={PUBLIC_BTN.primary}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map(({ pkg, categoryName: catName }) => (
              <PackageCard key={pkg.id} pkg={pkg} categoryName={catName} variant="listing" />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <nav aria-label="Pagination" className="mt-11 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, safePage - 1))}
              disabled={safePage === 1}
              aria-label="Previous page"
              className="grid h-10 min-w-10 place-items-center rounded-[10px] border border-[#E6E1D6] bg-white px-3 text-sm text-[#1C2321] transition hover:border-[#0F3B3A] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E6E1D6]"
            >
              &lsaquo;
            </button>
            {paginationItems(safePage, totalPages).map((item, index) =>
              item === "gap" ? (
                <span key={`gap-${index}`} className="px-1 text-sm text-[#8a8d84]" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPage(item)}
                  aria-current={item === safePage ? "page" : undefined}
                  aria-label={`Page ${item}`}
                  className={cn(
                    "grid h-10 min-w-10 place-items-center rounded-[10px] border px-3 text-sm transition",
                    item === safePage
                      ? "border-[#0F3B3A] bg-[#0F3B3A] font-medium text-white"
                      : "border-[#E6E1D6] bg-white text-[#1C2321] hover:border-[#0F3B3A]",
                  )}
                >
                  {item}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, safePage + 1))}
              disabled={safePage === totalPages}
              aria-label="Next page"
              className="grid h-10 min-w-10 place-items-center rounded-[10px] border border-[#E6E1D6] bg-white px-3 text-sm text-[#1C2321] transition hover:border-[#0F3B3A] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#E6E1D6]"
            >
              &rsaquo;
            </button>
          </nav>
        ) : null}
      </div>
    </>
  );
}
