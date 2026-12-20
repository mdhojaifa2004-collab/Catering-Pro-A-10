import { Suspense } from "react";
import { PackageDetailView } from "@/components/public/PackageDetailView";
import { PublicShell } from "@/components/public/PublicShell";
import { PublicLoading } from "@/components/public/PublicStates";

// Package data lives in the client store, so this segment may block while params resolve.
export const instant = false;

/**
 * Next 16 with Cache Components: `params` is a Promise and must be unwrapped
 * inside a Suspense boundary when the route has no `generateStaticParams`.
 */
export default function PackageDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PublicShell>
      <Suspense fallback={<PublicLoading label="Loading package details…" />}>
        <PackageDetailResolver params={params} />
      </Suspense>
    </PublicShell>
  );
}

async function PackageDetailResolver({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PackageDetailView key={id} id={id} />;
}
