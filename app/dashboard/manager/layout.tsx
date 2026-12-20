import type { ReactNode } from "react";
import { ManagerLayout } from "@/components/dashboard/manager/ManagerLayout";

// RoleGate blocks rendering until the demo session is checked, so dashboard
// segments are allowed to block navigation while that client gate resolves.
export const instant = false;

export default function ManagerDashboardLayout({ children }: { children: ReactNode }) {
  return <ManagerLayout>{children}</ManagerLayout>;
}
