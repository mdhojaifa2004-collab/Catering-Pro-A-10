"use client";

import { DashboardErrorView } from "@/components/dashboard/shared/States";

export default function CustomerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <DashboardErrorView theme="customer" error={error} reset={reset} />;
}
