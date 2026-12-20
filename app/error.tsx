"use client";

import { PublicErrorView } from "@/components/public/PublicStates";
import { PublicShell } from "@/components/public/PublicShell";

/** Root error boundary: keeps the public header/footer and offers a retry. */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PublicShell>
      <PublicErrorView error={error} reset={reset} />
    </PublicShell>
  );
}
