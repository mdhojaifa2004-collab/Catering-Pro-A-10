import { Suspense } from "react";
import type { Metadata } from "next";
import { PackagesBrowser } from "@/components/public/PackagesBrowser";
import { PublicShell } from "@/components/public/PublicShell";
import { PublicLoading } from "@/components/public/PublicStates";

export const metadata: Metadata = {
  title: "Catering Packages",
  description:
    "Compare catering packages, menus and prices per person from verified catering partners across Bangladesh.",
};

// The listing reads `searchParams` (category from the URL), so navigation may block briefly.
export const instant = false;

/**
 * Next 16 with Cache Components: `searchParams` is a Promise and must be
 * unwrapped inside a Suspense boundary.
 */
export default function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  return (
    <PublicShell>
      <Suspense fallback={<PublicLoading label="Loading catering packages…" />}>
        <PackagesResolver searchParams={searchParams} />
      </Suspense>
    </PublicShell>
  );
}

async function PackagesResolver({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawCategory = Array.isArray(params.category) ? params.category[0] : params.category;
  // Keying by category remounts the browser when a footer/category link changes the URL.
  return <PackagesBrowser key={rawCategory ?? "all"} initialCategorySlug={rawCategory} />;
}
