"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Eye,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  Star,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useStore } from "@/lib/store";
import type { Manager, ManagerStatus } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

const EMPTY_FORM = { name: "", businessName: "", email: "", phone: "" };

interface LiveManagerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  status: "pending" | "active" | "inactive";
  createdAt?: string | null;
}

async function getAdminToken(): Promise<string | undefined> {
  const session = await authClient.getSession();
  const sessionData = session?.data?.session as { token?: string } | undefined;
  return sessionData?.token;
}

export default function AdminManagersPage() {
  const { state, addManager, setManagerStatus } = useStore();
  const [liveManagers, setLiveManagers] = useState<LiveManagerAccount[]>([]);
  const [liveState, setLiveState] = useState<"loading" | "ready" | "error">("loading");
  const [updatingLiveId, setUpdatingLiveId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ManagerStatus>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<{ manager: Manager; next: ManagerStatus } | null>(null);

  const fetchLiveManagers = useCallback(async (): Promise<LiveManagerAccount[]> => {
    const token = await getAdminToken();
    if (!token) throw new Error("Missing admin session");
    const response = await fetch("http://localhost:5000/api/admin/managers", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to load manager accounts");
    const json = (await response.json()) as { managers?: LiveManagerAccount[] };
    return Array.isArray(json.managers) ? json.managers : [];
  }, []);

  const loadLiveManagers = useCallback(async () => {
    try {
      const managers = await fetchLiveManagers();
      setLiveManagers(managers);
      setLiveState("ready");
    } catch {
      setLiveState("error");
    }
  }, [fetchLiveManagers]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const managers = await fetchLiveManagers();
        if (cancelled) return;
        setLiveManagers(managers);
        setLiveState("ready");
      } catch {
        if (!cancelled) setLiveState("error");
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [fetchLiveManagers]);

  const handleLiveStatusChange = async (managerId: string, nextStatus: "active" | "inactive") => {
    setUpdatingLiveId(managerId);
    try {
      const token = await getAdminToken();
      if (!token) throw new Error("Your admin session has expired. Please sign in again.");
      const response = await fetch(`http://localhost:5000/api/admin/managers/${managerId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await response.json().catch(() => ({}))) as { message?: string };
      if (!response.ok) throw new Error(json.message || "Could not update manager status");
      toast.success(
        nextStatus === "active"
          ? "Manager approved. They can now sign in to the Manager Studio."
          : "Manager deactivated. Their active sessions were signed out.",
      );
      await loadLiveManagers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update manager status");
    } finally {
      setUpdatingLiveId(null);
    }
  };

  const pendingLive = liveManagers.filter((manager) => manager.status === "pending");

  const rows = useMemo(() => {
    return state.managers
      .map((manager) => {
        const packages = state.packages.filter((pkg) => pkg.managerId === manager.id);
        const bookings = state.bookings.filter((booking) => booking.managerId === manager.id);
        const revenue = state.transactions
          .filter((transaction) => transaction.managerId === manager.id && transaction.status === "successful")
          .reduce((sum, transaction) => sum + transaction.amount, 0);
        return {
          manager,
          packagesCount: packages.length,
          bookingsCount: bookings.length,
          completedCount: bookings.filter((booking) => booking.status === "completed").length,
          revenue,
        };
      })
      .sort((a, b) => b.manager.joinedAt.localeCompare(a.manager.joinedAt));
  }, [state.managers, state.packages, state.bookings, state.transactions]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTerm =
        !term ||
        row.manager.businessName.toLowerCase().includes(term) ||
        row.manager.name.toLowerCase().includes(term) ||
        row.manager.email.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "all" || row.manager.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [rows, query, statusFilter]);

  const viewing = viewingId ? rows.find((row) => row.manager.id === viewingId) ?? null : null;
  const activeCount = rows.filter((row) => row.manager.status === "active").length;
  const totalPackages = rows.reduce((sum, row) => sum + row.packagesCount, 0);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setAddOpen(true);
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const result = addManager(form);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    toast.success(result.message ?? "Catering manager authorized.");
    setAddOpen(false);
    setForm(EMPTY_FORM);
  };

  const handleStatusChange = () => {
    if (!statusTarget) return;
    const result = setManagerStatus(statusTarget.manager.id, statusTarget.next);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Partner status updated.");
    setStatusTarget(null);
  };

  return (
    <div>
      <AdminPageHeader
        title="Catering Managers"
        subtitle={`${rows.length} catering ${rows.length === 1 ? "partner" : "partners"} on the platform.`}
        actions={
          <button type="button" className={ADMIN_STYLES.btnPrimary} onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Authorize Manager
          </button>
        }
      />

      {/* Live manager accounts from Better Auth + MongoDB, including pending applications */}
      <AdminCard className="mb-4" bodyClassName="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-bold text-[#20263A]">Live manager accounts</h2>
            <p className="mt-1 text-[12px] text-[#6B7488]">
              New manager registrations stay pending until you approve them. Approved managers can sign in with their own
              email and password.
            </p>
          </div>
          <span
            className={
              pendingLive.length > 0
                ? "rounded-[5px] bg-[#D98A1F22] px-2.5 py-1 text-[11px] font-semibold text-[#9a5f0a]"
                : "rounded-[5px] bg-[#1F9D6B1c] px-2.5 py-1 text-[11px] font-semibold text-[#12744e]"
            }
          >
            {pendingLive.length > 0 ? `${pendingLive.length} pending approval` : "No pending applications"}
          </span>
        </div>

        {liveState === "loading" ? (
          <p className="mt-4 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] px-3.5 py-3 text-[12px] text-[#6B7488]">
            Loading live manager accounts…
          </p>
        ) : liveState === "error" ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-3.5 py-3 text-[12px] text-[#a32f27]">
            <span>Could not load live manager accounts from the backend.</span>
            <button type="button" className={ADMIN_STYLES.btnSecondarySm} onClick={() => void loadLiveManagers()}>
              Retry
            </button>
          </div>
        ) : liveManagers.length === 0 ? (
          <p className="mt-4 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] px-3.5 py-3 text-[12px] text-[#6B7488]">
            No manager accounts have registered yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {liveManagers.map((manager) => (
              <div
                key={manager.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] px-3.5 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[13px] font-bold text-[#20263A]">{manager.businessName}</p>
                    <span
                      className={
                        manager.status === "pending"
                          ? "rounded-[5px] bg-[#D98A1F22] px-2 py-0.5 text-[10.5px] font-semibold text-[#9a5f0a]"
                          : manager.status === "inactive"
                            ? "rounded-[5px] bg-[#6B748822] px-2 py-0.5 text-[10.5px] font-semibold text-[#4b5466]"
                            : "rounded-[5px] bg-[#1F9D6B1c] px-2 py-0.5 text-[10.5px] font-semibold text-[#12744e]"
                      }
                    >
                      {manager.status === "pending"
                        ? "Pending approval"
                        : manager.status === "inactive"
                          ? "Inactive"
                          : "Active"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[12px] text-[#6B7488]">
                    {manager.name} · {manager.email}
                  </p>
                  {manager.phone ? (
                    <p className="mt-0.5 text-[11.5px] text-[#8a93a6]">{manager.phone}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {manager.status === "pending" ? (
                    <button
                      type="button"
                      className={ADMIN_STYLES.btnPrimarySm}
                      disabled={updatingLiveId === manager.id}
                      onClick={() => void handleLiveStatusChange(manager.id, "active")}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      {updatingLiveId === manager.id ? "Approving…" : "Approve"}
                    </button>
                  ) : manager.status === "active" ? (
                    <button
                      type="button"
                      className={ADMIN_STYLES.btnSecondarySm}
                      disabled={updatingLiveId === manager.id}
                      onClick={() => void handleLiveStatusChange(manager.id, "inactive")}
                    >
                      <UserX className="h-3.5 w-3.5" />
                      {updatingLiveId === manager.id ? "Updating…" : "Deactivate"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={ADMIN_STYLES.btnPrimarySm}
                      disabled={updatingLiveId === manager.id}
                      onClick={() => void handleLiveStatusChange(manager.id, "active")}
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      {updatingLiveId === manager.id ? "Updating…" : "Activate"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryTile label="Total managers" value={String(rows.length)} hint="Registered catering partners" />
        <AdminSummaryTile label="Active partners" value={String(activeCount)} hint={`${rows.length - activeCount} deactivated`} />
        <AdminSummaryTile label="Packages listed" value={String(totalPackages)} hint="Across all partners" />
        <AdminSummaryTile
          label="Total bookings handled"
          value={String(rows.reduce((sum, row) => sum + row.bookingsCount, 0))}
          hint="All-time requests"
        />
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search business, manager or email…"
            aria-label="Search managers"
            className={`${ADMIN_STYLES.input} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as "all" | ManagerStatus)}
          aria-label="Filter managers by status"
          className={`${ADMIN_STYLES.select} sm:w-44`}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            theme="admin"
            icon={ChefHat}
            title="No catering managers found"
            description="Try another search term, or authorize a new partner for the platform."
            action={
              <>
                <button
                  type="button"
                  className={ADMIN_STYLES.btnSecondary}
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear filters
                </button>
                <button type="button" className={ADMIN_STYLES.btnPrimary} onClick={openAdd}>
                  <Plus className="h-4 w-4" />
                  Authorize Manager
                </button>
              </>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ manager, packagesCount, bookingsCount, completedCount }) => (
            <AdminCard key={manager.id} bodyClassName="p-4 sm:p-4">
              <div className="flex items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- manager avatars come from the mock store */}
                <img
                  src={manager.avatar || "/images/people/nusrat.jpg"}
                  alt={manager.name}
                  className="h-11 w-11 shrink-0 rounded-lg border border-[#E4E8F0] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-[13.5px] font-bold text-[#20263A]">{manager.businessName}</h2>
                      <p className="mt-0.5 truncate text-[12px] text-[#6B7488]">{manager.name}</p>
                    </div>
                    <StatusBadge theme="admin" kind="manager" value={manager.status} />
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 truncate text-[11.5px] text-[#6B7488]">
                    <Mail className="h-3 w-3 shrink-0 text-[#8a93a6]" />
                    <span className="truncate">{manager.email}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#6B7488]">
                    <Phone className="h-3 w-3 shrink-0 text-[#8a93a6]" />
                    {manager.contactNumber || manager.phone}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-3 divide-x divide-[#E4E8F0] rounded-lg bg-[#F8F9FC] py-2.5 text-center">
                <div>
                  <p className="text-[15px] font-bold leading-none text-[#20263A]">{packagesCount}</p>
                  <p className="mt-1 text-[10.5px] font-medium uppercase tracking-wide text-[#7a8499]">Packages</p>
                </div>
                <div>
                  <p className="text-[15px] font-bold leading-none text-[#20263A]">{bookingsCount}</p>
                  <p className="mt-1 text-[10.5px] font-medium uppercase tracking-wide text-[#7a8499]">Bookings</p>
                </div>
                <div>
                  <p className="flex items-center justify-center gap-1 text-[15px] font-bold leading-none text-[#20263A]">
                    <Star className="h-3.5 w-3.5 fill-[#D98A1F] text-[#D98A1F]" />
                    {manager.rating > 0 ? manager.rating.toFixed(1) : "New"}
                  </p>
                  <p className="mt-1 text-[10.5px] font-medium uppercase tracking-wide text-[#7a8499]">Rating</p>
                </div>
              </div>

              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  className={`${ADMIN_STYLES.btnSecondarySm} flex-1`}
                  onClick={() => setViewingId(manager.id)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </button>
                {manager.status === "active" ? (
                  <button
                    type="button"
                    className={`${ADMIN_STYLES.btnDangerSm} flex-1`}
                    onClick={() => setStatusTarget({ manager, next: "inactive" })}
                  >
                    <UserX className="h-3.5 w-3.5" />
                    Deactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`${ADMIN_STYLES.btnPrimarySm} flex-1`}
                    onClick={() => setStatusTarget({ manager, next: "active" })}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Activate
                  </button>
                )}
              </div>
              <p className="mt-2.5 text-[11px] text-[#7a8499]">
                {completedCount} completed events · Joined {formatDate(manager.joinedAt)}
              </p>
            </AdminCard>
          ))}
        </div>
      )}

      {/* Authorize manager modal */}
      <Modal
        theme="admin"
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Authorize a catering manager"
        description="Create a partner account. The manager signs in with the demo password until real authentication is connected."
      >
        <form onSubmit={handleAdd} className="space-y-4" noValidate>
          {formError ? (
            <div className="flex items-start gap-2 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-3 py-2.5 text-[12px] text-[#a32f27]" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mgr-name" className={ADMIN_STYLES.label}>
                Manager name
              </label>
              <input
                id="mgr-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={ADMIN_STYLES.input}
                placeholder="e.g. Farzana Rahman"
                required
              />
            </div>
            <div>
              <label htmlFor="mgr-business" className={ADMIN_STYLES.label}>
                Business name
              </label>
              <input
                id="mgr-business"
                value={form.businessName}
                onChange={(event) => setForm({ ...form, businessName: event.target.value })}
                className={ADMIN_STYLES.input}
                placeholder="e.g. Dhaka Dine Catering"
                required
              />
            </div>
            <div>
              <label htmlFor="mgr-email" className={ADMIN_STYLES.label}>
                Email address
              </label>
              <input
                id="mgr-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className={ADMIN_STYLES.input}
                placeholder="manager@business.com"
                required
              />
            </div>
            <div>
              <label htmlFor="mgr-phone" className={ADMIN_STYLES.label}>
                Phone number
              </label>
              <input
                id="mgr-phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className={ADMIN_STYLES.input}
                placeholder="+880 17xx-xxxxxx"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 border-t border-[#E4E8F0] pt-4">
            <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={ADMIN_STYLES.btnPrimary}>
              <Plus className="h-4 w-4" />
              Authorize Manager
            </button>
          </div>
        </form>
      </Modal>

      {/* Manager detail modal */}
      <Modal
        theme="admin"
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
        title={viewing?.manager.businessName ?? "Catering manager"}
        description={viewing ? `Partner since ${formatDate(viewing.manager.joinedAt)}` : undefined}
        size="lg"
      >
        {viewing ? (
          <div className="space-y-5">
            <div className="relative h-36 overflow-hidden rounded-lg border border-[#E4E8F0]">
              {/* eslint-disable-next-line @next/next/no-img-element -- business cover may be a custom URL from the mock store */}
              <img
                src={viewing.manager.businessImage || "/images/site/chef-plating.jpg"}
                alt={viewing.manager.businessName}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- manager avatar comes from the mock store */}
              <img
                src={viewing.manager.avatar || "/images/people/nusrat.jpg"}
                alt={viewing.manager.name}
                className="h-12 w-12 rounded-lg border border-[#E4E8F0] object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[15px] font-bold text-[#20263A]">{viewing.manager.businessName}</h3>
                  <StatusBadge theme="admin" kind="manager" value={viewing.manager.status} />
                </div>
                <p className="mt-0.5 text-[12.5px] text-[#6B7488]">
                  {viewing.manager.name} · {viewing.manager.email}
                </p>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[#4b5466]">{viewing.manager.businessDescription}</p>

            <div className="grid gap-3 rounded-lg border border-[#E4E8F0] bg-[#F8F9FC] p-4 sm:grid-cols-2">
              <InfoRow icon={Phone} label="Phone" value={viewing.manager.phone} />
              <InfoRow icon={Phone} label="Contact number" value={viewing.manager.contactNumber} />
              <InfoRow icon={Mail} label="Email" value={viewing.manager.email} />
              <InfoRow icon={MapPin} label="Business address" value={viewing.manager.businessAddress} />
              <InfoRow icon={Building2} label="Operating since" value={viewing.manager.since} />
              <InfoRow icon={CalendarCheck} label="Response time" value={viewing.manager.responseTime} />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Tile label="Packages" value={String(viewing.packagesCount)} icon={Package} />
              <Tile label="Bookings" value={String(viewing.bookingsCount)} icon={CalendarCheck} />
              <Tile label="Completed" value={String(viewing.completedCount)} icon={CheckCircle2} />
              <Tile label="Revenue" value={formatMoney(viewing.revenue)} icon={Building2} />
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#E4E8F0] pt-4">
              {viewing.manager.status === "active" ? (
                <button
                  type="button"
                  className={ADMIN_STYLES.btnDanger}
                  onClick={() => {
                    const target = viewing;
                    setViewingId(null);
                    setStatusTarget({ manager: target.manager, next: "inactive" });
                  }}
                >
                  <UserX className="h-4 w-4" />
                  Deactivate partner
                </button>
              ) : (
                <button
                  type="button"
                  className={ADMIN_STYLES.btnPrimary}
                  onClick={() => {
                    const target = viewing;
                    setViewingId(null);
                    setStatusTarget({ manager: target.manager, next: "active" });
                  }}
                >
                  <UserCheck className="h-4 w-4" />
                  Activate partner
                </button>
              )}
              <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={() => setViewingId(null)}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        theme="admin"
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={statusTarget?.next === "inactive" ? "Deactivate this partner?" : "Activate this partner?"}
        description={
          statusTarget ? (
            <>
              <span className="font-semibold text-[#20263A]">{statusTarget.manager.businessName}</span>{" "}
              {statusTarget.next === "inactive"
                ? "will be signed out of new work and their account will be marked inactive. Existing packages and bookings stay intact."
                : "will regain access to the manager workspace and can receive new booking requests."}
            </>
          ) : (
            ""
          )
        }
        confirmLabel={statusTarget?.next === "inactive" ? "Deactivate" : "Activate"}
        tone={statusTarget?.next === "inactive" ? "danger" : "primary"}
        onConfirm={handleStatusChange}
      />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a93a6]" />
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">{label}</p>
        <p className="mt-0.5 break-words text-[12.5px] text-[#20263A]">{value}</p>
      </div>
    </div>
  );
}

function Tile({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Package }) {
  return (
    <div className="rounded-lg border border-[#E4E8F0] bg-white px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">
        <Icon className="h-3 w-3" />
        {label}
      </p>
      <p className="mt-1 truncate text-[15px] font-bold text-[#20263A]">{value}</p>
    </div>
  );
}
