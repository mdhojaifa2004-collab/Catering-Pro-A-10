import { ROLE_HOME } from "@/components/dashboard/shared/nav";
import type { Role } from "./types";

/** Shape of the Better Auth user returned by `useSession` / `getSession`. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  status?: string | null;
  businessName?: string | null;
  phone?: string | null;
  image?: string | null;
  createdAt?: string | Date;
}

/** Better Auth users default to the customer role until an admin promotes them. */
export function resolveRole(user?: { role?: string | null } | null): Role {
  if (user?.role === "admin" || user?.role === "manager") return user.role;
  return "customer";
}

/** Manager accounts are pending until an admin approves them. */
export function resolveAccountStatus(user?: { status?: string | null } | null): "active" | "pending" | "inactive" {
  if (user?.status === "pending" || user?.status === "inactive") return user.status;
  return "active";
}

/** Only allow safe internal destinations such as `/packages/.../book`. */
export function isSafeNextPath(value?: string | null): value is string {
  if (!value || value.length > 2000) return false;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return false;
  if (value === "/login" || value === "/register") return false;
  return true;
}

/** Role workspaces always follow the verified role, never a `?next=` value. */
function isDashboardPath(value: string): boolean {
  return value === "/dashboard" || value.startsWith("/dashboard/");
}

/** Where a signed-in user should land after auth (`?next=` wins for customers outside dashboards). */
export function destinationForUser(user: { role?: string | null }, nextPath?: string | null): string {
  const role = resolveRole(user);
  if (role === "customer" && isSafeNextPath(nextPath) && !isDashboardPath(nextPath)) return nextPath;
  return ROLE_HOME[role];
}
