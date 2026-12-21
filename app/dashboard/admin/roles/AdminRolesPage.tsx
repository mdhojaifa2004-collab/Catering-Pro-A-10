"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock3,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/types";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { AdminCard, AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

const API_BASE_URL = "http://localhost:5000";

type AccountStatus = "active" | "pending" | "inactive";

interface RegisteredUser {
  id: string;
  authUserId?: string | null;
  appUserId?: string | null;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  image: string;
  role: Role;
  status: AccountStatus;
  createdAt?: string | null;
  isSelf: boolean;
}

interface RoleOption {
  value: Role;
  label: string;
  description: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: "customer",
    label: "Customer",
    description: "Explore catering packages and send booking requests.",
  },
  {
    value: "manager",
    label: "Catering Manager",
    description: "Manage packages, bookings and event schedules.",
  },
  {
    value: "admin",
    label: "Admin",
    description: "Full access to the Admin Console and platform settings.",
  },
];

const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Admin",
};

const ROLE_BADGE: Record<Role, string> = {
  customer: "bg-[#EEF1F8] text-[#5269B0]",
  manager: "bg-[#D98A1F1a] text-[#9a5f0a]",
  admin: "bg-[#202A44] text-white",
};

const STATUS_BADGE: Record<AccountStatus, string> = {
  active: "bg-[#1F9D6B1c] text-[#12744e]",
  pending: "bg-[#D98A1F22] text-[#9a5f0a]",
  inactive: "bg-[#6B748822] text-[#4b5466]",
};

const STATUS_LABELS: Record<AccountStatus, string> = {
  active: "Active",
  pending: "Pending approval",
  inactive: "Inactive",
};

interface RoleUpdateResponse {
  ok?: boolean;
  message?: string;
  user?: RegisteredUser;
}

async function getAdminToken(): Promise<string | undefined> {
  const session = await authClient.getSession();
  const sessionData = session?.data?.session as { token?: string } | undefined;
  return sessionData?.token;
}

function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[5px] px-2.5 py-0.5 text-[11px] font-semibold",
        ROLE_BADGE[role],
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[5px] px-2.5 py-0.5 text-[11px] font-semibold",
        STATUS_BADGE[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export default function AdminRolesPage() {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [editingUser, setEditingUser] = useState<RegisteredUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>("customer");
  const [confirmTarget, setConfirmTarget] = useState<{ user: RegisteredUser; nextRole: Role } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchRegisteredUsers = useCallback(async (): Promise<RegisteredUser[]> => {
    const token = await getAdminToken();
    if (!token) throw new Error("Your admin session has expired. Please sign in again.");
    const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = (await response.json().catch(() => ({}))) as {
      users?: RegisteredUser[];
      message?: string;
    };
    if (!response.ok) throw new Error(json.message || "Could not load registered users.");
    return Array.isArray(json.users) ? json.users : [];
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const rows = await fetchRegisteredUsers();
        if (cancelled) return;
        setUsers(rows);
        setLoadError(null);
        setLoadState("ready");
      } catch (error) {
        if (cancelled) return;
        setLoadError(error instanceof Error ? error.message : "Could not load registered users.");
        setLoadState("error");
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [fetchRegisteredUsers, reloadKey]);

  const counts = useMemo(
    () => ({
      total: users.length,
      customers: users.filter((user) => user.role === "customer").length,
      managers: users.filter((user) => user.role === "manager").length,
      admins: users.filter((user) => user.role === "admin").length,
    }),
    [users],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesTerm =
        !term ||
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.phone.toLowerCase().includes(term) ||
        user.businessName.toLowerCase().includes(term);
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      return matchesTerm && matchesRole;
    });
  }, [users, query, roleFilter]);

  const openRoleDialog = (user: RegisteredUser) => {
    if (user.isSelf) {
      toast.error("You cannot change your own role.");
      return;
    }
    setActionError(null);
    setSelectedRole(user.role);
    setEditingUser(user);
  };

  const handleReviewChange = () => {
    if (!editingUser || selectedRole === editingUser.role) return;
    setConfirmTarget({ user: editingUser, nextRole: selectedRole });
    setEditingUser(null);
  };

  const handleRoleChange = async (user: RegisteredUser, nextRole: Role) => {
    if (updatingId) return;
    setActionError(null);
    setUpdatingId(user.id);
    try {
      const token = await getAdminToken();
      if (!token) throw new Error("Your admin session has expired. Please sign in again.");
      const response = await fetch(`${API_BASE_URL}/api/admin/users/${encodeURIComponent(user.id)}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      const json = (await response.json().catch(() => ({}))) as RoleUpdateResponse;
      if (!response.ok || !json.ok) throw new Error(json.message || "Could not change this user's role.");
      if (json.user) {
        const updated = json.user;
        setUsers((previous) => previous.map((item) => (item.id === updated.id ? updated : item)));
      } else {
        setReloadKey((key) => key + 1);
      }
      toast.success(
        json.message ||
          `${user.name}'s role was changed to ${ROLE_LABELS[nextRole]}. Their active sessions were signed out.`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not change this user's role.";
      setActionError(message);
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const clearFilters = () => {
    setQuery("");
    setRoleFilter("all");
  };

  const editingCurrentRole = editingUser?.role ?? null;
  const confirmPreviousRole = confirmTarget?.user.role ?? null;

  return (
    <div>
      <AdminPageHeader
        title="Role Management"
        subtitle="View every registered account and control who can access each CaterPro workspace."
      />

      <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#D7E0F3] bg-[#EEF1F8] px-4 py-3 text-[12px] leading-relaxed text-[#3a4f94]">
        <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Only verified Admin accounts can change roles. Role updates are saved directly to MongoDB, and the user&apos;s
          active sessions are signed out so their new permissions apply immediately. You cannot change your own role.
        </p>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-4 py-3 text-[12px] text-[#a32f27]"
        >
          <span className="flex items-start gap-2">
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            {actionError}
          </span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-[11px] font-semibold underline-offset-2 hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryTile label="Total users" value={formatNumber(counts.total)} hint="Every registered account" />
        <AdminSummaryTile label="Customers" value={formatNumber(counts.customers)} hint="Can book catering packages" />
        <AdminSummaryTile label="Catering Managers" value={formatNumber(counts.managers)} hint="Partner workspaces" />
        <AdminSummaryTile label="Admins" value={formatNumber(counts.admins)} hint="Full console access" />
      </div>

      <AdminCard className="mt-4" bodyClassName="p-0 sm:p-0">
        <div className="flex flex-col gap-3 border-b border-[#E4E8F0] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email or phone…"
              aria-label="Search registered users"
              className={`${ADMIN_STYLES.input} pl-9`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value as "all" | Role)}
              aria-label="Filter users by role"
              className={`${ADMIN_STYLES.select} sm:w-48`}
            >
              <option value="all">All roles</option>
              <option value="customer">Customers</option>
              <option value="manager">Catering Managers</option>
              <option value="admin">Admins</option>
            </select>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={loadState === "loading"}
              className={ADMIN_STYLES.btnSecondarySm}
              aria-label="Refresh registered users"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loadState === "loading" && "animate-spin")} />
              Refresh
            </button>
          </div>
        </div>

        {loadState === "loading" ? (
          <div className="p-4 sm:p-5">
            <p className="rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] px-4 py-6 text-center text-[12px] text-[#6B7488]">
              Loading registered users…
            </p>
          </div>
        ) : loadState === "error" ? (
          <div className="p-4 sm:p-5">
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-4 py-3 text-[12px] text-[#a32f27]"
            >
              <span className="flex items-start gap-2">
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {loadError || "Could not load registered users."}
              </span>
              <button
                type="button"
                className={ADMIN_STYLES.btnSecondarySm}
                onClick={() => {
                  setLoadState("loading");
                  setReloadKey((key) => key + 1);
                }}
              >
                Retry
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState
              theme="admin"
              icon={UserX}
              title="No users found"
              description="Try a different name, email, phone or role filter."
              action={
                <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="dash-scroll overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead className={ADMIN_STYLES.tableHead}>
                <tr>
                  <th className={ADMIN_STYLES.th}>User</th>
                  <th className={ADMIN_STYLES.th}>Role</th>
                  <th className={ADMIN_STYLES.th}>Status</th>
                  <th className={ADMIN_STYLES.th}>Phone</th>
                  <th className={ADMIN_STYLES.th}>Joined</th>
                  <th className={`${ADMIN_STYLES.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="transition hover:bg-[#F8F9FC]">
                    <td className={ADMIN_STYLES.td}>
                      <span className="flex items-center gap-2.5">
                        <Avatar src={user.image} name={user.name} size={32} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-2">
                            <span className="block max-w-[190px] truncate text-[12.5px] font-semibold text-[#20263A]">
                              {user.name}
                            </span>
                            {user.isSelf ? (
                              <span className="rounded-[5px] bg-[#202A4414] px-1.5 py-0.5 text-[10px] font-semibold text-[#202A44]">
                                You
                              </span>
                            ) : null}
                          </span>
                          <span className="block max-w-[210px] truncate text-[11px] text-[#7a8499]">{user.email}</span>
                          {user.businessName ? (
                            <span className="block max-w-[210px] truncate text-[10.5px] text-[#8a93a6]">
                              {user.businessName}
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </td>
                    <td className={ADMIN_STYLES.td}>
                      <RoleBadge role={user.role} />
                    </td>
                    <td className={ADMIN_STYLES.td}>
                      <AccountStatusBadge status={user.status} />
                    </td>
                    <td className={ADMIN_STYLES.td}>{user.phone || "—"}</td>
                    <td className={ADMIN_STYLES.td}>{user.createdAt ? formatDate(user.createdAt) : "—"}</td>
                    <td className={`${ADMIN_STYLES.td} text-right`}>
                      {user.isSelf ? (
                        <span
                          className={cn(ADMIN_STYLES.btnSecondarySm, "cursor-not-allowed opacity-60")}
                          title="You cannot change your own role"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Your account
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRoleDialog(user)}
                          disabled={updatingId === user.id}
                          className={ADMIN_STYLES.btnSecondarySm}
                          aria-label={`Change role for ${user.name}`}
                        >
                          <UserCog className="h-3.5 w-3.5" />
                          {updatingId === user.id ? "Updating…" : "Change Role"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <Modal
        theme="admin"
        open={editingUser !== null}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
        title="Change role"
        description="Choose the new role for this account."
        size="md"
      >
        {editingUser ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] px-3.5 py-3">
              <Avatar src={editingUser.image} name={editingUser.name} size={42} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-[#20263A]">{editingUser.name}</p>
                <p className="truncate text-[11.5px] text-[#6B7488]">{editingUser.email}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-[#6B7488]">
                Current: <RoleBadge role={editingUser.role} />
              </div>
            </div>

            <div role="radiogroup" aria-label="New role" className="grid gap-2">
              {ROLE_OPTIONS.map((option) => {
                const selected = selectedRole === option.value;
                const current = editingUser.role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-role={option.value}
                    onClick={() => setSelectedRole(option.value)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition",
                      selected
                        ? "border-[#5269B0] bg-[#EEF1F8] ring-2 ring-[#5269B0]/15"
                        : "border-[#E4E8F0] bg-white hover:border-[#C9D3EA] hover:bg-[#F8F9FC]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                        selected ? "border-[#5269B0] bg-[#5269B0] text-white" : "border-[#C9D0DE] bg-white",
                      )}
                    >
                      {selected ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[12.5px] font-semibold text-[#20263A]">{option.label}</span>
                        {current ? (
                          <span className="rounded-[5px] bg-[#E4E8F0] px-1.5 py-0.5 text-[10px] font-semibold text-[#4b5466]">
                            Current role
                          </span>
                        ) : null}
                        {option.value === "admin" && !current ? (
                          <span className="rounded-[5px] bg-[#D0443B14] px-1.5 py-0.5 text-[10px] font-semibold text-[#a32f27]">
                            High privilege
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-relaxed text-[#6B7488]">
                        {option.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="flex items-start gap-2 rounded-lg border border-[#F0D9B5] bg-[#FFF7E8] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#8a5a0a]">
              <Clock3 aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                After this change, the user&apos;s active sessions are signed out and they must sign in again with the
                new role. Admin access should only be given to trusted accounts.
              </span>
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={() => setEditingUser(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={ADMIN_STYLES.btnPrimary}
                disabled={selectedRole === editingCurrentRole}
                onClick={handleReviewChange}
              >
                Continue
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        theme="admin"
        open={confirmTarget !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmTarget(null);
        }}
        title="Confirm role change"
        confirmLabel="Change Role"
        cancelLabel="Cancel"
        tone={
          confirmTarget && (confirmTarget.nextRole === "admin" || confirmTarget.user.role === "admin")
            ? "danger"
            : "primary"
        }
        onConfirm={() => {
          if (!confirmTarget) return;
          void handleRoleChange(confirmTarget.user, confirmTarget.nextRole);
        }}
        description={
          confirmTarget && confirmPreviousRole ? (
            <div className="space-y-2">
              <p>
                Change <strong>{confirmTarget.user.name}</strong>&apos;s role from{" "}
                <strong>{ROLE_LABELS[confirmPreviousRole]}</strong> to{" "}
                <strong>{ROLE_LABELS[confirmTarget.nextRole]}</strong>?
              </p>
              {confirmTarget.nextRole === "admin" ? (
                <p className="font-medium text-[#a32f27]">
                  This grants full Admin Console access. Only assign Admin to trusted users.
                </p>
              ) : null}
              {confirmTarget.user.role === "admin" ? (
                <p className="font-medium text-[#a32f27]">
                  This removes Admin privileges from this account immediately.
                </p>
              ) : null}
              {confirmTarget.nextRole === "manager" ? (
                <p>
                  This account will be able to open the Manager Studio. Pending accounts become active with the new
                  role.
                </p>
              ) : null}
              <p>Their active sessions will be signed out, and the new permissions apply from their next sign-in.</p>
            </div>
          ) : null
        }
      />
    </div>
  );
}
