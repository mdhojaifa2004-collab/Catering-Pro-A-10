"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  Eye,
  PackageSearch,
  Search,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { CateringPackage } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { PackageDetails } from "@/components/dashboard/shared/PackageDetails";
import { CoverImage } from "@/components/dashboard/shared/CoverImage";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { AdminCard, AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

type SortKey = "newest" | "price-high" | "price-low" | "bookings";

export default function AdminPackagesPage() {
  const { state, setPackageVisibility, deletePackage } = useStore();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);

  const rows = useMemo(() => {
    const list = state.packages.map((pkg) => ({
      pkg,
      categoryName: state.categories.find((category) => category.id === pkg.categoryId)?.name ?? "Uncategorised",
      managerName: state.managers.find((manager) => manager.id === pkg.managerId)?.businessName ?? "Unknown partner",
      bookingsCount: state.bookings.filter((booking) => booking.packageId === pkg.id).length,
    }));

    return list.sort((a, b) => {
      if (sortBy === "price-high") return b.pkg.pricePerPerson - a.pkg.pricePerPerson;
      if (sortBy === "price-low") return a.pkg.pricePerPerson - b.pkg.pricePerPerson;
      if (sortBy === "bookings") return b.bookingsCount - a.bookingsCount;
      return b.pkg.createdAt.localeCompare(a.pkg.createdAt) || b.pkg.id.localeCompare(a.pkg.id);
    });
  }, [state.packages, state.categories, state.managers, state.bookings, sortBy]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesTerm =
        !term ||
        row.pkg.title.toLowerCase().includes(term) ||
        row.managerName.toLowerCase().includes(term) ||
        row.categoryName.toLowerCase().includes(term) ||
        row.pkg.tags.some((tag) => tag.toLowerCase().includes(term));
      const matchesCategory = categoryFilter === "all" || row.pkg.categoryId === categoryFilter;
      const matchesStatus = statusFilter === "all" || row.pkg.status === statusFilter;
      return matchesTerm && matchesCategory && matchesStatus;
    });
  }, [rows, query, categoryFilter, statusFilter]);

  const viewing = viewingId ? rows.find((row) => row.pkg.id === viewingId) ?? null : null;
  const published = rows.filter((row) => row.pkg.status === "published").length;
  const draft = rows.filter((row) => row.pkg.status === "draft").length;
  const archived = rows.filter((row) => row.pkg.status === "archived").length;

  const clearFilters = () => {
    setQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  const changeVisibility = async (pkg: CateringPackage, status: "published" | "archived") => {
    const result = await setPackageVisibility(pkg.id, status);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${pkg.title} is now ${status === "published" ? "published" : "archived"}.`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await deletePackage(deleteTarget.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.message ?? "Package deleted.");
    setDeleteTarget(null);
  };

  return (
    <div>
      <AdminPageHeader
        title="All Packages"
        subtitle={`${rows.length} catering ${rows.length === 1 ? "package" : "packages"} listed by partners across the platform.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminSummaryTile label="Total packages" value={String(rows.length)} hint="All partners combined" />
        <AdminSummaryTile label="Published" value={String(published)} hint="Visible to customers" />
        <AdminSummaryTile label="Draft" value={String(draft)} hint="Still being prepared" />
        <AdminSummaryTile label="Archived" value={String(archived)} hint="Hidden, history preserved" />
      </div>

      <AdminCard className="mt-4" bodyClassName="p-0 sm:p-0">
        <div className="grid gap-3 border-b border-[#E4E8F0] p-4 sm:px-5 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a93a6]" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search package, partner, category or tag…"
              aria-label="Search packages"
              className={`${ADMIN_STYLES.input} pl-9`}
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
            className={`${ADMIN_STYLES.select} md:w-44`}
          >
            <option value="all">All categories</option>
            {state.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
            className={`${ADMIN_STYLES.select} md:w-36`}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortKey)}
            aria-label="Sort packages"
            className={`${ADMIN_STYLES.select} md:w-44`}
          >
            <option value="newest">Newest first</option>
            <option value="bookings">Most booked</option>
            <option value="price-high">Price: high to low</option>
            <option value="price-low">Price: low to high</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-4 sm:p-5">
            <EmptyState
              theme="admin"
              icon={PackageSearch}
              title="No packages match your filters"
              description="Try a different search term or reset the category and status filters."
              action={
                <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={clearFilters}>
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="dash-scroll overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <thead className={ADMIN_STYLES.tableHead}>
                <tr>
                  <th className={ADMIN_STYLES.th}>Package</th>
                  <th className={ADMIN_STYLES.th}>Manager</th>
                  <th className={ADMIN_STYLES.th}>Category</th>
                  <th className={ADMIN_STYLES.th}>Price / guest</th>
                  <th className={ADMIN_STYLES.th}>Min guests</th>
                  <th className={ADMIN_STYLES.th}>Bookings</th>
                  <th className={ADMIN_STYLES.th}>Status</th>
                  <th className={`${ADMIN_STYLES.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ pkg, categoryName, managerName, bookingsCount }) => (
                  <tr key={pkg.id} className="transition hover:bg-[#F8F9FC]">
                    <td className={ADMIN_STYLES.td}>
                      <span className="flex items-center gap-3">
                        <CoverImage
                          src={pkg.image}
                          alt={pkg.title}
                          className="h-10 w-12 shrink-0 rounded-md border border-[#E4E8F0] object-cover"
                        />
                        <span className="min-w-0">
                          <span className="block max-w-[210px] truncate text-[12.5px] font-semibold text-[#20263A]">{pkg.title}</span>
                          <span className="flex items-center gap-1 text-[11px] text-[#7a8499]">
                            <Users className="h-3 w-3" />
                            {pkg.minGuests}–{pkg.maxGuests} guests · {pkg.menu.length} menu items
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className={ADMIN_STYLES.td}>
                      <span className="block max-w-[150px] truncate">{managerName}</span>
                    </td>
                    <td className={ADMIN_STYLES.td}>{categoryName}</td>
                    <td className={`${ADMIN_STYLES.td} font-semibold`}>{formatMoney(pkg.pricePerPerson)}</td>
                    <td className={ADMIN_STYLES.td}>{pkg.minGuests}</td>
                    <td className={`${ADMIN_STYLES.td} font-semibold`}>{bookingsCount}</td>
                    <td className={ADMIN_STYLES.td}>
                      <StatusBadge theme="admin" kind="package" value={pkg.status} />
                    </td>
                    <td className={`${ADMIN_STYLES.td} text-right`}>
                      <span className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingId(pkg.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E8F0] bg-white text-[#4b5466] transition hover:bg-[#F3F5F9] hover:text-[#20263A]"
                          aria-label={`View ${pkg.title}`}
                          title="View details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {pkg.status === "published" ? (
                          <button
                            type="button"
                            onClick={() => changeVisibility(pkg, "archived")}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E8F0] bg-white text-[#4b5466] transition hover:bg-[#F3F5F9] hover:text-[#9a5f0a]"
                            aria-label={`Archive ${pkg.title}`}
                            title="Archive package"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => changeVisibility(pkg, "published")}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E8F0] bg-white text-[#4b5466] transition hover:bg-[#F3F5F9] hover:text-[#12744e]"
                            aria-label={`Publish ${pkg.title}`}
                            title="Publish package"
                          >
                            <Upload className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#f1c9c6] bg-white text-[#D0443B] transition hover:bg-[#D0443B10]"
                          aria-label={`Delete ${pkg.title}`}
                          title="Delete package"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </span>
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
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
        title="Package details"
        description={viewing ? `${viewing.managerName} · ${viewing.bookingsCount} total bookings` : undefined}
        size="xl"
      >
        {viewing ? (
          <PackageDetails
            theme="admin"
            pkg={viewing.pkg}
            categoryName={viewing.categoryName}
            managerName={viewing.managerName}
            chips={<StatusBadge theme="admin" kind="package" value={viewing.pkg.status} />}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        theme="admin"
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this package?"
        description={
          deleteTarget ? (
            <>
              <span className="font-semibold text-[#20263A]">{deleteTarget.title}</span> will be removed from the catalogue. If the package
              already has bookings, it is archived instead so historical booking records stay intact.
            </>
          ) : (
            ""
          )
        }
        confirmLabel="Delete package"
        tone="danger"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
