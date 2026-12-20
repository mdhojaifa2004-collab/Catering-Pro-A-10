"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Briefcase,
  Cake,
  Heart,
  Home,
  Pencil,
  Plus,
  Sun,
  Tags,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { Category } from "@/lib/types";
import { CATEGORY_ICON_OPTIONS, PACKAGE_IMAGES } from "@/lib/dashboard-options";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { EmptyState } from "@/components/dashboard/shared/States";
import { AdminPageHeader, AdminSummaryTile } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

const ICONS = { heart: Heart, briefcase: Briefcase, cake: Cake, sun: Sun, home: Home } as const;

interface CategoryFormState {
  id?: string;
  name: string;
  description: string;
  icon: Category["icon"];
  image: string;
}

const DEFAULT_FORM: CategoryFormState = {
  name: "",
  description: "",
  icon: "heart",
  image: PACKAGE_IMAGES[0],
};

export default function AdminCategoriesPage() {
  const { state, saveCategory, deleteCategory } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CategoryFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const packageCount = (categoryId: string) => state.packages.filter((pkg) => pkg.categoryId === categoryId).length;
  const totalLinked = state.packages.length;

  const openAdd = () => {
    setForm(DEFAULT_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setForm({
      id: category.id,
      name: category.name,
      description: category.description,
      icon: category.icon,
      image: category.image,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const result = saveCategory({
      id: form.id,
      name: form.name,
      description: form.description,
      image: form.image,
      icon: form.icon,
    });
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    toast.success(result.message ?? "Category saved.");
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteCategory(deleteTarget.id);
    if (!result.ok) {
      toast.error(result.error);
      setDeleteTarget(null);
      return;
    }
    toast.success(result.message ?? "Category deleted.");
    setDeleteTarget(null);
  };

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        subtitle="Group packages so customers can browse the catalogue by occasion."
        actions={
          <button type="button" className={ADMIN_STYLES.btnPrimary} onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminSummaryTile label="Total categories" value={String(state.categories.length)} hint="Shown on the public catalogue" />
        <AdminSummaryTile label="Packages categorised" value={String(totalLinked)} hint="Every package belongs to one category" />
        <AdminSummaryTile
          label="Largest category"
          value={
            state.categories.length > 0
              ? [...state.categories].sort((a, b) => packageCount(b.id) - packageCount(a.id))[0].name
              : "—"
          }
          hint="By number of packages"
        />
      </div>

      {state.categories.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            theme="admin"
            icon={Tags}
            title="No categories yet"
            description="Create your first category so partners can list packages under it."
            action={
              <button type="button" className={ADMIN_STYLES.btnPrimary} onClick={openAdd}>
                <Plus className="h-4 w-4" />
                Add Category
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {state.categories.map((category) => {
            const Icon = ICONS[category.icon] ?? Heart;
            const count = packageCount(category.id);
            return (
              <article key={category.id} className="overflow-hidden rounded-lg border border-[#E4E8F0] bg-white">
                <div className="relative h-32 w-full bg-[#EEF1F8]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- category images come from the mock store */}
                  <img src={category.image} alt={category.name} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[7px] bg-white/95 text-[#5269B0] shadow-sm">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[14px] font-bold text-[#20263A]">{category.name}</h2>
                    <span className="shrink-0 rounded-md bg-[#EEF1F8] px-2 py-0.5 text-[11px] font-semibold text-[#3a4f94]">
                      {count} {count === 1 ? "package" : "packages"}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 min-h-[36px] text-[12px] leading-relaxed text-[#6B7488]">
                    {category.description}
                  </p>
                  <div className="mt-3.5 flex items-center justify-between border-t border-[#EEF1F6] pt-3">
                    <span className="text-[11px] text-[#8a93a6]">/{category.slug}</span>
                    <span className="flex items-center gap-1.5">
                      <button type="button" className={ADMIN_STYLES.btnSecondarySm} onClick={() => openEdit(category)}>
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={ADMIN_STYLES.btnDangerSm}
                        onClick={() => setDeleteTarget(category)}
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        theme="admin"
        open={formOpen}
        onOpenChange={setFormOpen}
        title={form.id ? "Edit category" : "Add a new category"}
        description="Categories appear as filters on the customer catalogue and package forms."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div className="flex items-start gap-2 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-3 py-2.5 text-[12px] text-[#a32f27]" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="cat-name" className={ADMIN_STYLES.label}>
              Category name
            </label>
            <input
              id="cat-name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className={ADMIN_STYLES.input}
              placeholder="e.g. Anniversary Catering"
              required
            />
          </div>

          <div>
            <label htmlFor="cat-desc" className={ADMIN_STYLES.label}>
              Short description
            </label>
            <textarea
              id="cat-desc"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={ADMIN_STYLES.textarea}
              placeholder="One or two sentences describing the occasions this category covers."
              required
            />
          </div>

          <div>
            <span className={ADMIN_STYLES.label}>Icon</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_ICON_OPTIONS.map((option) => {
                const Icon = ICONS[option.value];
                const selected = form.icon === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm({ ...form, icon: option.value })}
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[12px] font-medium transition",
                      selected
                        ? "border-[#5269B0] bg-[#EEF1F8] text-[#3a4f94]"
                        : "border-[#E4E8F0] bg-white text-[#4b5466] hover:bg-[#F8F9FC]",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className={ADMIN_STYLES.label}>Cover image</span>
            <div className="relative mb-2.5 h-32 overflow-hidden rounded-lg border border-[#E4E8F0] bg-[#F3F5F9]">
              {/* eslint-disable-next-line @next/next/no-img-element -- preview of a local image option */}
              <img src={form.image} alt="Selected category cover" className="h-full w-full object-cover" />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {PACKAGE_IMAGES.map((image) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setForm({ ...form, image })}
                  aria-label={`Use image ${image.split("/").pop()}`}
                  aria-pressed={form.image === image}
                  className={cn(
                    "relative h-12 overflow-hidden rounded-md border-2 transition",
                    form.image === image ? "border-[#5269B0] ring-2 ring-[#5269B0]/20" : "border-transparent hover:border-[#C9D2E3]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- picker thumbnails from local assets */}
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#E4E8F0] pt-4">
            <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={ADMIN_STYLES.btnPrimary}>
              {form.id ? "Save changes" : "Create category"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        theme="admin"
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this category?"
        description={
          deleteTarget ? (
            <>
              <span className="font-semibold text-[#20263A]">{deleteTarget.name}</span> will be removed permanently. Categories that still
              have packages cannot be deleted until those packages are moved to another category.
            </>
          ) : (
            ""
          )
        }
        confirmLabel="Delete category"
        tone="danger"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
