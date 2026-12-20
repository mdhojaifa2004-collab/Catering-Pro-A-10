import type { ReactNode } from "react";
import { CustomerLayout } from "@/components/dashboard/customer/CustomerLayout";

// RoleGate blocks rendering until the demo session is checked, so dashboard
// segments are allowed to block navigation while that client gate resolves.
export const instant = false;

export default function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  return <CustomerLayout>{children}</CustomerLayout>;
}
