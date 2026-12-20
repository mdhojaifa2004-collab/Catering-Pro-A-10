import type { ReactNode } from "react";
import { AdminLayout } from "@/components/dashboard/admin/AdminLayout";

// RoleGate blocks rendering until the demo session is checked, so dashboard
// segments are allowed to block navigation while that client gate resolves.
export const instant = false;

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
