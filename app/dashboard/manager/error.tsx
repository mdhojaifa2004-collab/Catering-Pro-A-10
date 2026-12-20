"use client";

import { DashboardErrorView } from "@/components/dashboard/shared/States";

export default function ManagerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <DashboardErrorView theme="manager" error={error} reset={reset} />;
}
