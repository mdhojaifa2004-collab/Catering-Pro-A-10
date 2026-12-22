"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, ImageIcon, Link2, Plus, Save, Trash2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { CateringPackage, Category, MenuItem } from "@/lib/types";
import { MENU_CATEGORIES, PACKAGE_IMAGES } from "@/lib/dashboard-options";
import { cn, formatMoney } from "@/lib/utils";
import { Modal } from "../shared/Modal";
import { MANAGER_STYLES } from "../shared/styles";

interface MenuDraft {
  key: string;
  id?: string;
  name: string;
  category: string;
  description: string;
}

let menuDraftCounter = 0;
function nextDraftKey() {
  menuDraftCounter += 1;
  return `menu-draft-${menuDraftCounter}`;
}

function toDrafts(menu: MenuItem[]): MenuDraft[] {
  if (menu.length === 0) {
    return [{ key: nextDraftKey(), name: "", category: MENU_CATEGORIES[0], description: "" }];
  }
  return menu.map((item) => ({
    key: nextDraftKey(),
    id: item.id,
    name: item.name,
    category: MENU_CATEGORIES.includes(item.category) ? item.category : MENU_CATEGORIES[0],
    description: item.description,
  }));
}

interface PackageFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The package being edited, or null to create a new one. */
  pkg: CateringPackage | null;
  categories: Category[];
}

/** Create / edit package dialog. Menu items live inside this form — there is no separate Menu page. */
export function PackageFormModal({ open, onOpenChange, pkg, categories }: PackageFormModalProps) {
  return (
    <Modal
      theme="manager"
      open={open}
      onOpenChange={onOpenChange}
      title={pkg ? "Edit package" : "Create a new package"}
      description={
        pkg
          ? "Update pricing, availability, cover image and the dishes included in this package."
          : "Describe the package, set pricing and guest limits, then add the menu items guests will enjoy."
      }
      size="xl"
    >
      {/* Radix unmounts the dialog content on close, so each open starts from fresh state. */}
      <PackageForm pkg={pkg} categories={categories} onDone={() => onOpenChange(false)} />
    </Modal>
  );
}

function PackageForm({
  pkg,
  categories,
  onDone,
}: {
  pkg: CateringPackage | null;
  categories: Category[];
  onDone: () => void;
}) {
  const { savePackage } = useStore();
  const defaultCategory = pkg?.categoryId ?? categories[0]?.id ?? "";

  const [title, setTitle] = useState(pkg?.title ?? "");
  const [description, setDescription] = useState(pkg?.description ?? "");
  const [categoryId, setCategoryId] = useState(defaultCategory);
  const [image, setImage] = useState(pkg?.image ?? PACKAGE_IMAGES[0]);
  const [customImage, setCustomImage] = useState(
    pkg && !PACKAGE_IMAGES.includes(pkg.image) ? pkg.image : "",
  );
  const [pricePerPerson, setPricePerPerson] = useState(pkg ? String(pkg.pricePerPerson) : "");
  const [minGuests, setMinGuests] = useState(pkg ? String(pkg.minGuests) : "50");
  const [maxGuests, setMaxGuests] = useState(pkg ? String(pkg.maxGuests) : "300");
  const [location, setLocation] = useState(pkg?.location ?? "Dhaka, Bangladesh");
  const [status, setStatus] = useState<CateringPackage["status"]>(pkg?.status ?? "published");
  const [menu, setMenu] = useState<MenuDraft[]>(() => toDrafts(pkg?.menu ?? []));
  const [additionalInfo, setAdditionalInfo] = useState((pkg?.additionalInfo ?? []).join("\n"));
  const [error, setError] = useState<string | null>(null);

  const applyCustomImage = (value: string) => {
    setCustomImage(value);
    const trimmed = value.trim();
    if (trimmed) setImage(trimmed);
  };

  const updateMenuItem = (key: string, patch: Partial<MenuDraft>) => {
    setMenu((items) => items.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  };

  const addMenuItem = () => {
    setMenu((items) => [
      ...items,
      { key: nextDraftKey(), name: "", category: MENU_CATEGORIES[0], description: "" },
    ]);
  };

  const removeMenuItem = (key: string) => {
    setMenu((items) => (items.length <= 1 ? items : items.filter((item) => item.key !== key)));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const price = Number(pricePerPerson);
    const min = Number(minGuests);
    const max = Number(maxGuests);

    if (title.trim().length < 4) {
      setError("Package name must be at least 4 characters.");
      return;
    }
    if (description.trim().length < 20) {
      setError("Please write a description of at least 20 characters so customers know what to expect.");
      return;
    }
    if (!categoryId) {
      setError("Please choose a category for this package.");
      return;
    }
    if (!Number.isFinite(price) || price < 100) {
      setError("Price per person must be at least ৳100.");
      return;
    }
    if (!Number.isFinite(min) || min < 1) {
      setError("Minimum guests must be at least 1.");
      return;
    }
    if (!Number.isFinite(max) || max < min) {
      setError("Maximum guests must be greater than or equal to the minimum guests.");
      return;
    }
    if (!image.trim()) {
      setError("Choose a cover image or paste an image URL.");
      return;
    }

    const menuItems: MenuItem[] = menu
      .filter((item) => item.name.trim())
      .map((item) => ({
        id: item.id ?? item.key,
        name: item.name.trim(),
        category: item.category,
        description: item.description.trim(),
      }));

    if (menuItems.length === 0) {
      setError("Add at least one menu item — customers book packages for the food.");
      return;
    }

    const result = await savePackage(
      {
        id: pkg?.id,
        title: title.trim(),
        description: description.trim(),
        categoryId,
        image: image.trim(),
        pricePerPerson: price,
        minGuests: min,
        maxGuests: max,
        location: location.trim(),
        status,
        menu: menuItems,
        additionalInfo: additionalInfo
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      },
      pkg?.managerId,
    );

    if (!result.ok) {
      setError(result.error);
      return;
    }

    toast.success(result.message ?? "Package saved.");
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error ? (
        <div
          className="flex items-start gap-2.5 rounded-[10px] border border-[#e7c3be] bg-[#C0392B0d] px-3.5 py-3 text-[13px] leading-relaxed text-[#9a2c21]"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Cover image */}
      <section>
        <h3 className="mb-3 flex items-center gap-2 font-manrope text-[14px] font-bold text-[#253D32]">
          <ImageIcon className="h-4 w-4 text-[#D69A62]" />
          Cover image
        </h3>
        <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
          <div className="relative h-36 overflow-hidden rounded-xl border border-[#E6E2D6] bg-[#FAF8F3] sm:h-full sm:min-h-[140px]">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- cover can be a custom URL
              <img src={image} alt="Selected package cover" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full items-center justify-center text-[12px] text-[#8a8f88]">
                No image selected
              </span>
            )}
          </div>
          <div>
            <p className="mb-2 text-[12px] font-medium text-[#6f756e]">Pick from the gallery</p>
            <div className="dash-scroll grid max-h-[116px] grid-cols-5 gap-2 overflow-y-auto pr-1">
              {PACKAGE_IMAGES.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => {
                    setImage(src);
                    setCustomImage("");
                  }}
                  aria-label={`Use image ${src.split("/").pop()}`}
                  aria-pressed={image === src}
                  className={cn(
                    "relative h-12 overflow-hidden rounded-lg border-2 transition",
                    image === src
                      ? "border-[#253D32] ring-2 ring-[#253D32]/15"
                      : "border-transparent hover:border-[#cfc7b7]",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- picker thumbnails from local assets */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="relative mt-3">
              <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa09a]" />
              <input
                value={customImage}
                onChange={(event) => applyCustomImage(event.target.value)}
                placeholder="…or paste a custom image URL"
                aria-label="Custom cover image URL"
                className={`${MANAGER_STYLES.input} pl-10`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Basics */}
      <section>
        <h3 className="mb-3 font-manrope text-[14px] font-bold text-[#253D32]">Package details</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="pkg-title" className={MANAGER_STYLES.label}>
              Package name
            </label>
            <input
              id="pkg-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={MANAGER_STYLES.input}
              placeholder="e.g. Royal Wedding Feast"
              required
            />
          </div>
          <div>
            <label htmlFor="pkg-desc" className={MANAGER_STYLES.label}>
              Description
            </label>
            <textarea
              id="pkg-desc"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={MANAGER_STYLES.textarea}
              placeholder="Describe the experience, serving style and what makes this package special (at least 20 characters)."
              required
            />
            <p className="mt-1 text-[11.5px] text-[#8a8f88]">{description.trim().length} characters</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pkg-category" className={MANAGER_STYLES.label}>
                Category
              </label>
              <select
                id="pkg-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className={MANAGER_STYLES.select}
                required
              >
                {categories.length === 0 ? <option value="">No categories available</option> : null}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pkg-price" className={MANAGER_STYLES.label}>
                Price per person (৳)
              </label>
              <input
                id="pkg-price"
                type="number"
                min={100}
                step={10}
                value={pricePerPerson}
                onChange={(event) => setPricePerPerson(event.target.value)}
                className={MANAGER_STYLES.input}
                placeholder="e.g. 1250"
                required
              />
              {Number(pricePerPerson) >= 100 ? (
                <p className="mt-1 text-[11.5px] text-[#8a8f88]">
                  {formatMoney(Number(pricePerPerson))} × 50 guests = {formatMoney(Number(pricePerPerson) * 50)}
                </p>
              ) : null}
            </div>
            <div>
              <label htmlFor="pkg-min" className={MANAGER_STYLES.label}>
                Minimum guests
              </label>
              <input
                id="pkg-min"
                type="number"
                min={1}
                step={1}
                value={minGuests}
                onChange={(event) => setMinGuests(event.target.value)}
                className={MANAGER_STYLES.input}
                required
              />
            </div>
            <div>
              <label htmlFor="pkg-max" className={MANAGER_STYLES.label}>
                Maximum guests
              </label>
              <input
                id="pkg-max"
                type="number"
                min={1}
                step={1}
                value={maxGuests}
                onChange={(event) => setMaxGuests(event.target.value)}
                className={MANAGER_STYLES.input}
                required
              />
            </div>
            <div>
              <label htmlFor="pkg-location" className={MANAGER_STYLES.label}>
                Service area / location
              </label>
              <input
                id="pkg-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className={MANAGER_STYLES.input}
                placeholder="e.g. Gulshan, Dhaka"
              />
            </div>
            <div>
              <label htmlFor="pkg-status" className={MANAGER_STYLES.label}>
                Visibility
              </label>
              <select
                id="pkg-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as CateringPackage["status"])}
                className={MANAGER_STYLES.select}
              >
                <option value="published">Published — visible to customers</option>
                <option value="draft">Draft — saved but hidden</option>
                <option value="archived">Archived — hidden, history kept</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Menu items */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-manrope text-[14px] font-bold text-[#253D32]">
            <UtensilsCrossed className="h-4 w-4 text-[#D69A62]" />
            Included menu items
            <span className="rounded-full bg-[#F1EEE6] px-2 py-0.5 text-[10.5px] font-semibold text-[#6f756e]">
              {menu.filter((item) => item.name.trim()).length}
            </span>
          </h3>
          <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={addMenuItem}>
            <Plus className="h-3.5 w-3.5" />
            Add menu item
          </button>
        </div>

        <div className="space-y-2.5">
          {menu.map((item, index) => (
            <div key={item.key} className="rounded-xl border border-[#E6E2D6] bg-[#FAF8F3] p-3">
              <div className="grid gap-2.5 sm:grid-cols-[1fr_160px_auto]">
                <input
                  value={item.name}
                  onChange={(event) => updateMenuItem(item.key, { name: event.target.value })}
                  className={MANAGER_STYLES.input}
                  placeholder={`Dish ${index + 1} name (e.g. Kacchi Biryani)`}
                  aria-label={`Menu item ${index + 1} name`}
                />
                <select
                  value={item.category}
                  onChange={(event) => updateMenuItem(item.key, { category: event.target.value })}
                  className={MANAGER_STYLES.select}
                  aria-label={`Menu item ${index + 1} course`}
                >
                  {MENU_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeMenuItem(item.key)}
                  disabled={menu.length <= 1}
                  className="flex h-[42px] items-center justify-center gap-1.5 rounded-[10px] border border-[#e7c3be] bg-white px-3 text-xs font-semibold text-[#C0392B] transition hover:bg-[#C0392B0a] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Remove menu item ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
              <input
                value={item.description}
                onChange={(event) => updateMenuItem(item.key, { description: event.target.value })}
                className={`${MANAGER_STYLES.input} mt-2.5`}
                placeholder="Short description (optional) — ingredients, portion or style"
                aria-label={`Menu item ${index + 1} description`}
              />
            </div>
          ))}
        </div>
        <p className="mt-2 text-[11.5px] text-[#8a8f88]">
          Rows without a dish name are ignored when saving. At least one named dish is required.
        </p>
      </section>

      {/* Additional info */}
      <section>
        <label htmlFor="pkg-info" className={MANAGER_STYLES.label}>
          Good to know <span className="font-normal text-[#8a8f88]">(optional — one point per line)</span>
        </label>
        <textarea
          id="pkg-info"
          value={additionalInfo}
          onChange={(event) => setAdditionalInfo(event.target.value)}
          className={MANAGER_STYLES.textarea}
          placeholder={"Minimum 50 guests for weekend dates\nLive grill counter included\nFree tasting for confirmed bookings"}
        />
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E6E2D6] pt-4">
        <button type="button" className={MANAGER_STYLES.btnOutline} onClick={onDone}>
          Cancel
        </button>
        <button type="submit" className={MANAGER_STYLES.btnPrimary}>
          <Save className="h-4 w-4" />
          {pkg ? "Save changes" : "Create package"}
        </button>
      </div>
    </form>
  );
}
