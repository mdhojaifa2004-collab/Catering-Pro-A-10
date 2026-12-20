import { Suspense } from "react";
import { BookingRequestView } from "@/components/public/BookingRequestView";
import { PublicShell } from "@/components/public/PublicShell";
import { PublicLoading } from "@/components/public/PublicStates";

// The form depends on the client store session, so this segment may block while params resolve.
export const instant = false;

/**
 * Next 16 with Cache Components: `params` is a Promise and must be unwrapped
 * inside a Suspense boundary when the route has no `generateStaticParams`.
 */
export default function PackageBookingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PublicShell>
      <Suspense fallback={<PublicLoading label="Preparing your booking form…" />}>
        <BookingResolver params={params} />
      </Suspense>
    </PublicShell>
  );
}

async function BookingResolver({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingRequestView key={id} id={id} />;
}
