"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ChefHat,
  Eye,
  Package,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { CateringPackage } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { PackageDetails } from "@/components/dashboard/shared/PackageDetails";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { ManagerCard, ManagerPageHeader, ManagerSummaryTile } from "@/components/dashboard/manager/ManagerUi";
import { PackageFormModal } from "@/components/dashboard/manager/PackageFormModal";
import { MANAGER_STYLES } from "@/components/dashboard/shared/styles";

export default function ManagerPackagesPage() {
  const { state, currentManager, setPackageVisibility, deletePackage } = useStore();
  const managerId = currentManager?.id ?? "";

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CateringPackage | null>(null);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);

  const myPackages = useMemo(
    () =>
      state.packages
        .filter((pkg) => pkg.managerId === managerId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)),
    [state.packages, managerId],
  );

  const rows = useMemo(
    () =>
      myPackages.map((pkg) => ({
        pkg,
        categoryName: state.categories.find((category) => category.id === pkg.categoryId)?.name ?? "Uncategorised",
        bookingsCount: state.bookings.filter((booking) => booking.packageId === pkg.id).length,
      })),
    [myPackages, state.categories, state.bookings],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTerm =
        !term ||
        row.pkg.title.toLowerCase().includes(term) ||
        row.pkg.description.toLowerCase().includes(term) ||
        row.categoryName.toLowerCase().includes(term) ||
        row.pkg.menu.some((item) => item.name.toLowerCase().includes(term));
      const matchesStatus = statusFilter === "all" || row.pkg.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || row.pkg.categoryId === categoryFilter;
      return matchesTerm && matchesStatus && matchesCategory;
    });
  }, [rows, query, statusFilter, categoryFilter]);

  const viewing = viewingId ? rows.find((row) => row.pkg.id === viewingId) ?? null : null;
  const published = myPackages.filter((pkg) => pkg.status === "published").length;
  const draft = myPackages.filter((pkg) => pkg.status === "draft").length;
  const archived = myPackages.filter((pkg) => pkg.status === "archived").length;

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (pkg: CateringPackage) => {
    setEditing(pkg);
    setFormOpen(true);
  };

  const changeVisibility = (pkg: CateringPackage, status: "published" | "archived") => {
    const result = setPackageVisibility(pkg.id, status);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${pkg.title} is now ${status === "published" ? "published" : "archived"}.`);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const result = deletePackage(deleteTarget.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Package deleted.");
    setDeleteTarget(null);
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
  };

  return (
    <div>
      <ManagerPageHeader
        title="My Packages"
        subtitle="Build and maintain the menus customers browse. Each package carries its own dishes, pricing and guest limits."
        actions={
          <button type="button" className={MANAGER_STYLES.btnPrimary} onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Package
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ManagerSummaryTile label="Total packages" value={String(myPackages.length)} hint="Listed by your kitchen" />
        <ManagerSummaryTile label="Published" value={String(published)} hint="Visible to customers" />
        <ManagerSummaryTile label="Draft" value={String(draft)} hint="Saved but hidden" />
        <ManagerSummaryTile label="Archived" value={String(archived)} hint="Hidden, history preserved" />
      </div>

      <ManagerCard className="mt-4" bodyClassName="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa09a]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search package name, dish or category…"
              aria-label="Search my packages"
              className={`${MANAGER_STYLES.input} pl-10`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
            className={`${MANAGER_STYLES.select} md:w-40`}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
            className={`${MANAGER_STYLES.select} md:w-48`}
          >
            <option value="all">All categories</option>
            {state.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </ManagerCard>

      {filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            theme="manager"
            icon={myPackages.length === 0 ? PackagePlus : Package}
            title={myPackages.length === 0 ? "No packages yet" : "No packages match your filters"}
            description={
              myPackages.length === 0
                ? "Create your first catering package with pricing, cover image and included menu items so customers can start booking you."
                : "Try a different search term, status or category — or clear the filters to see all your packages."
            }
            action={
              myPackages.length === 0 ? (
                <button type="button" className={MANAGER_STYLES.btnPrimary} onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  Create your first package
                </button>
              ) : (
                <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={clearFilters}>
                  Clear filters
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ pkg, categoryName, bookingsCount }) => (
            <article
              key={pkg.id}
              className="flex flex-col overflow-hidden rounded-[14px] border border-[#E6E2D6] bg-white shadow-[0_1px_3px_rgba(37,61,50,0.06)]"
            >
              <div className="relative h-44 w-full bg-[#EFEBE1]">
                {/* eslint-disable-next-line @next/next/no-img-element -- covers may be custom URLs from the mock store */}
                <img src={pkg.image} alt={pkg.title} className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#3c5a4a] shadow-sm">
                  {categoryName}
                </span>
                <span className="absolute right-3 top-3">
                  <StatusBadge theme="manager" kind="package" value={pkg.status} />
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-[18px]">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-manrope text-[17px] font-bold leading-snug text-[#253D32]">{pkg.title}</h2>
                  {pkg.rating > 0 ? (
                    <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#253D32]">
                      <Star className="h-3.5 w-3.5 fill-[#D69A62] text-[#D69A62]" />
                      {pkg.rating.toFixed(1)}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 line-clamp-2 min-h-[38px] text-[12.5px] leading-relaxed text-[#6f756e]">
                  {pkg.description}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#6f756e]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#9aa09a]" />
                    {pkg.minGuests}–{pkg.maxGuests} guests
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <UtensilsCrossed className="h-3.5 w-3.5 text-[#9aa09a]" />
                    {pkg.menu.length} dishes
                  </span>
                </div>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-manrope text-[22px] font-bold leading-none text-[#253D32]">
                      {formatMoney(pkg.pricePerPerson)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#8a8f88]">per guest · {bookingsCount} booking{bookingsCount === 1 ? "" : "s"}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-[1fr_1fr_auto_auto] items-center gap-1.5 border-t border-[#EFEBE1] pt-3.5">
                  <button
                    type="button"
                    className={MANAGER_STYLES.btnOutlineSm}
                    onClick={() => setViewingId(pkg.id)}
                    title="View package"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                  <button
                    type="button"
                    className={MANAGER_STYLES.btnPrimarySm}
                    onClick={() => openEdit(pkg)}
                    title="Edit package"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  {pkg.status === "published" ? (
                    <button
                      type="button"
                      onClick={() => changeVisibility(pkg, "archived")}
                      className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E6E2D6] bg-white text-[#6f756e] transition hover:bg-[#FAF8F3] hover:text-[#8a5a1f]"
                      aria-label={`Archive ${pkg.title}`}
                      title="Archive package"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changeVisibility(pkg, "published")}
                      className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E6E2D6] bg-white text-[#6f756e] transition hover:bg-[#FAF8F3] hover:text-[#1F6B43]"
                      aria-label={`Publish ${pkg.title}`}
                      title="Publish package"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(pkg)}
                    className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#e7c3be] bg-white text-[#C0392B] transition hover:bg-[#C0392B0a]"
                    aria-label={`Delete ${pkg.title}`}
                    title="Delete package"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / edit form */}
      <PackageFormModal
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        pkg={editing}
        categories={state.categories}
      />

      {/* Read-only details modal */}
      <Modal
        theme="manager"
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
        title="Package preview"
        description={viewing ? `What customers see · ${viewing.bookingsCount} booking${viewing.bookingsCount === 1 ? "" : "s"} so far` : undefined}
        size="xl"
        footer={
          viewing ? (
            <>
              <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={() => setViewingId(null)}>
                Close
              </button>
              <button
                type="button"
                className={MANAGER_STYLES.btnPrimarySm}
                onClick={() => {
                  const target = viewing.pkg;
                  setViewingId(null);
                  openEdit(target);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit package
              </button>
            </>
          ) : null
        }
      >
        {viewing ? (
          <PackageDetails
            theme="manager"
            pkg={viewing.pkg}
            categoryName={viewing.categoryName}
            managerName={currentManager?.businessName ?? "Your kitchen"}
            chips={<StatusBadge theme="manager" kind="package" value={viewing.pkg.status} />}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        theme="manager"
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this package?"
        description={
          deleteTarget ? (
            <>
              <span className="font-semibold text-[#253D32]">{deleteTarget.title}</span> will be removed from your
              listings. If customers have already booked it, the package is archived instead so those booking records
              stay intact.
            </>
          ) : (
            ""
          )
        }
        confirmLabel="Delete package"
        tone="danger"
        onConfirm={confirmDelete}
      />

      {myPackages.length === 0 ? (
        <p className="mt-4 flex items-center gap-2 text-[12px] text-[#8a8f88]">
          <ChefHat className="h-3.5 w-3.5 text-[#D69A62]" />
          Tip: published packages appear in the customer catalogue immediately; drafts stay private until you are ready.
        </p>
      ) : null}
    </div>
  );
}
