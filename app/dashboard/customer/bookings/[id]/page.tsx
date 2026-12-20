import { Suspense } from "react";
import { DashboardLoading } from "@/components/dashboard/shared/States";
import { CustomerBookingDetail } from "@/components/dashboard/customer/CustomerBookingDetail";

// The detail view sits behind the demo role gate, so it may block on navigation.
export const instant = false;

/**
 * Next 16 with Cache Components: `params` is a Promise and must be unwrapped
 * inside a Suspense boundary when the route has no `generateStaticParams`.
 */
export default function CustomerBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DashboardLoading theme="customer" />}>
      <BookingDetailResolver params={params} />
    </Suspense>
  );
}

async function BookingDetailResolver({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerBookingDetail id={id} />;
}
