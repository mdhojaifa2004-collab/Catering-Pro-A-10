import type { Role } from "@/lib/types";

export const ROLE_HOME: Record<Role, string> = {
  admin: "/dashboard/admin",
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  customer: "Customer",
  manager: "Catering Manager",
};

/**
 * Active-state check for sidebar links.
 * The dashboard root is matched exactly; nested routes keep their parent active.
 */
export function isNavActive(pathname: string | null, href: string, root: string) {
  const path = (pathname ?? "").replace(/\/+$/, "") || "/";
  if (href === root) return path === root;
  return path === href || path.startsWith(`${href}/`);
}
