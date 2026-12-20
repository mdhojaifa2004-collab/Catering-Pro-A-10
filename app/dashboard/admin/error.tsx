"use client";

import { DashboardErrorView } from "@/components/dashboard/shared/States";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <DashboardErrorView theme="admin" error={error} reset={reset} />;
}
