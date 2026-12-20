"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarDays,
  MapPin,
  Search,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import type { CateringPackage } from "@/lib/types";
import { EVENT_TYPE_SUGGESTIONS } from "@/lib/dashboard-options";
import { cn, formatMoney, isoDaysFromNow } from "@/lib/utils";
import { Modal } from "@/components/dashboard/shared/Modal";
import { EmptyState } from "@/components/dashboard/shared/States";
import { PackageDetails } from "@/components/dashboard/shared/PackageDetails";
import { CustomerPageHeader } from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

type SortKey = "recommended" | "price-low" | "price-high" | "rating";

export default function CustomerPackagesPage() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("recommended");
  const [menuPkg, setMenuPkg] = useState<CateringPackage | null>(null);
  const [bookingPkg, setBookingPkg] = useState<CateringPackage | null>(null);

  // Customers only ever see published packages.
  const published = useMemo(() => state.packages.filter((pkg) => pkg.status === "published"), [state.packages]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pkg of published) {
      counts.set(pkg.categoryId, (counts.get(pkg.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [published]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = published
      .map((pkg) => ({
        pkg,
        categoryName: state.categories.find((category) => category.id === pkg.categoryId)?.name ?? "Catering",
        managerName: state.managers.find((manager) => manager.id === pkg.managerId)?.businessName ?? "Catering partner",
      }))
      .filter(({ pkg, categoryName, managerName }) => {
        const matchesTerm =
          !term ||
          pkg.title.toLowerCase().includes(term) ||
          pkg.description.toLowerCase().includes(term) ||
          categoryName.toLowerCase().includes(term) ||
          managerName.toLowerCase().includes(term) ||
          pkg.location.toLowerCase().includes(term) ||
          pkg.tags.some((tag) => tag.toLowerCase().includes(term));
        const matchesCategory = categoryId === "all" || pkg.categoryId === categoryId;
        return matchesTerm && matchesCategory;
      });

    return list.sort((a, b) => {
      if (sortBy === "price-low") return a.pkg.pricePerPerson - b.pkg.pricePerPerson;
      if (sortBy === "price-high") return b.pkg.pricePerPerson - a.pkg.pricePerPerson;
      if (sortBy === "rating") return b.pkg.rating - a.pkg.rating || b.pkg.reviewCount - a.pkg.reviewCount;
      // "Recommended" puts featured packages first, then highest rated.
      if (a.pkg.featured !== b.pkg.featured) return a.pkg.featured ? -1 : 1;
      return b.pkg.rating - a.pkg.rating;
    });
  }, [published, state.categories, state.managers, query, categoryId, sortBy]);

  const menuCategory = menuPkg
    ? state.categories.find((category) => category.id === menuPkg.categoryId)?.name ?? "Catering"
    : "";
  const menuManager = menuPkg
    ? state.managers.find((manager) => manager.id === menuPkg.managerId)?.businessName ?? "Catering partner"
    : "";

  return (
    <div>
      <CustomerPageHeader
        eyebrow="Explore packages"
        title="Find the menu for your moment."
        subtitle="Curated catering packages from trusted partners. Open a package to see every dish before you book."
      />

      {/* Search + sort */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E8E2D6] bg-white p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a9d94]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dishes, occasions, partners or areas…"
            aria-label="Search packages"
            className={`${CUSTOMER_STYLES.input} pl-11`}
          />
        </div>
        <div className="flex items-center gap-2.5">
          <label htmlFor="pkg-sort" className="shrink-0 text-[12px] font-medium uppercase tracking-wide text-[#9a9d94]">
            Sort
          </label>
          <select
            id="pkg-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortKey)}
            className={`${CUSTOMER_STYLES.select} sm:w-48`}
          >
            <option value="recommended">Recommended</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div className="dash-scroll -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => setCategoryId("all")}
          aria-pressed={categoryId === "all"}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition",
            categoryId === "all"
              ? "border-[#242722] bg-[#242722] text-white"
              : "border-[#E8E2D6] bg-white text-[#5c5f57] hover:border-[#cfc6b4]",
          )}
        >
          All occasions
          <span className={cn("ml-1.5 text-[11px]", categoryId === "all" ? "text-white/70" : "text-[#9a9d94]")}>
            {published.length}
          </span>
        </button>
        {state.categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setCategoryId(category.id)}
            aria-pressed={categoryId === category.id}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition",
              categoryId === category.id
                ? "border-[#242722] bg-[#242722] text-white"
                : "border-[#E8E2D6] bg-white text-[#5c5f57] hover:border-[#cfc6b4]",
            )}
          >
            {category.name}
            <span
              className={cn("ml-1.5 text-[11px]", categoryId === category.id ? "text-white/70" : "text-[#9a9d94]")}
            >
              {categoryCounts.get(category.id) ?? 0}
            </span>
          </button>
        ))}
      </div>

      <p className="mt-5 text-[12.5px] text-[#8d9088]">
        Showing {filtered.length} {filtered.length === 1 ? "package" : "packages"}
        {categoryId !== "all"
          ? ` in ${state.categories.find((category) => category.id === categoryId)?.name ?? "this category"}`
          : ""}
        {query.trim() ? ` for “${query.trim()}”` : ""}.
      </p>

      {filtered.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            theme="customer"
            icon={UtensilsCrossed}
            title="No packages match your search"
            description="Try a different dish, occasion or area — or clear the filters to see every published package."
            action={
              <button
                type="button"
                className={CUSTOMER_STYLES.btnAccentSm}
                onClick={() => {
                  setQuery("");
                  setCategoryId("all");
                  setSortBy("recommended");
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(({ pkg, categoryName, managerName }) => (
            <article
              key={pkg.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E8E2D6] bg-white"
            >
              <div className="relative h-48 w-full bg-[#EFEAE0]">
                {/* eslint-disable-next-line @next/next/no-img-element -- covers may be custom URLs from the mock store */}
                <img src={pkg.image} alt={pkg.title} className="h-full w-full object-cover" />
                {pkg.featured ? (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#242722]/90 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-wide text-[#F8F5EF] backdrop-blur">
                    <Sparkles className="h-3 w-3 text-[#E9B79C]" />
                    Featured
                  </span>
                ) : null}
                <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#242722] shadow-sm">
                  {categoryName}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-playfair text-[23px] leading-tight text-[#242722]">{pkg.title}</h2>
                  {pkg.rating > 0 ? (
                    <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-[#242722]">
                      <Star className="h-3.5 w-3.5 fill-[#D69A62] text-[#D69A62]" />
                      {pkg.rating.toFixed(1)}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-[12.5px] text-[#8d9088]">{managerName}</p>
                <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-[#6f7269]">{pkg.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#7a7d74]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#9a9d94]" />
                    {pkg.minGuests}+ guests
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <UtensilsCrossed className="h-3.5 w-3.5 text-[#9a9d94]" />
                    {pkg.menu.length} dishes
                  </span>
                  {pkg.location ? (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#9a9d94]" />
                      <span className="max-w-[120px] truncate">{pkg.location}</span>
                    </span>
                  ) : null}
                </div>

                <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#EFEAE0] pt-4 sm:mt-5">
                  <div>
                    <p className="font-playfair text-[26px] leading-none text-[#242722]">
                      {formatMoney(pkg.pricePerPerson)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#8d9088]">per guest</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setMenuPkg(pkg)}
                      className={CUSTOMER_STYLES.btnOutlineSm}
                    >
                      View menu
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingPkg(pkg)}
                      className={CUSTOMER_STYLES.btnAccentSm}
                    >
                      Book now
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Menu / package details modal */}
      <Modal
        theme="customer"
        open={menuPkg !== null}
        onOpenChange={(open) => {
          if (!open) setMenuPkg(null);
        }}
        title="Package menu"
        description={menuPkg ? `${menuManager} · ${menuCategory}` : undefined}
        size="xl"
        footer={
          menuPkg ? (
            <>
              <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={() => setMenuPkg(null)}>
                Close
              </button>
              <button
                type="button"
                className={CUSTOMER_STYLES.btnAccentSm}
                onClick={() => {
                  const target = menuPkg;
                  setMenuPkg(null);
                  setBookingPkg(target);
                }}
              >
                <CalendarDays className="h-4 w-4" />
                Request this package
              </button>
            </>
          ) : null
        }
      >
        {menuPkg ? (
          <PackageDetails theme="customer" pkg={menuPkg} categoryName={menuCategory} managerName={menuManager} />
        ) : null}
      </Modal>

      {/* Booking request modal */}
      <Modal
        theme="customer"
        open={bookingPkg !== null}
        onOpenChange={(open) => {
          if (!open) setBookingPkg(null);
        }}
        title="Request a booking"
        description={
          bookingPkg
            ? `${bookingPkg.title} · ${formatMoney(bookingPkg.pricePerPerson)} per guest`
            : undefined
        }
        size="lg"
      >
        {bookingPkg ? (
          <BookingRequestForm pkg={bookingPkg} onClose={() => setBookingPkg(null)} />
        ) : null}
      </Modal>
    </div>
  );
}

function BookingRequestForm({ pkg, onClose }: { pkg: CateringPackage; onClose: () => void }) {
  const router = useRouter();
  const { createBooking } = useStore();
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [guestCount, setGuestCount] = useState(String(pkg.minGuests));
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const guests = Number(guestCount);
  const validGuests = Number.isFinite(guests) && guests >= pkg.minGuests && guests <= pkg.maxGuests;
  const estimate = validGuests ? guests * pkg.pricePerPerson : 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!eventType.trim()) {
      setError("Tell the caterer what kind of event you are planning.");
      return;
    }
    if (!eventDate) {
      setError("Choose an event date.");
      return;
    }
    if (eventDate < isoDaysFromNow(0)) {
      setError("Please choose an event date from today onwards.");
      return;
    }
    if (!location.trim()) {
      setError("Add the venue or area where the event will take place.");
      return;
    }
    if (!validGuests) {
      setError(`Guest count must be between ${pkg.minGuests} and ${pkg.maxGuests} for this package.`);
      return;
    }

    setSubmitting(true);
    const result = createBooking({
      packageId: pkg.id,
      eventType: eventType.trim(),
      eventDate,
      location: location.trim(),
      guestCount: guests,
      specialRequirements: specialRequirements.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(result.message ?? "Booking request sent to the caterer.");
    onClose();
    if (result.data) {
      router.push(`/dashboard/customer/bookings/${result.data.id}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex items-center gap-3 rounded-2xl bg-[#F8F5EF] px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#727C5822] text-[#4f5a38]">
          <UtensilsCrossed className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#242722]">{pkg.title}</p>
          <p className="text-[12px] text-[#7a7d74]">
            {pkg.minGuests}–{pkg.maxGuests} guests · {formatMoney(pkg.pricePerPerson)} per guest
          </p>
        </div>
      </div>

      {error ? (
        <div
          className="flex items-start gap-2.5 rounded-2xl border border-[#e4c4b6] bg-[#C77B5814] px-4 py-3 text-[13px] leading-relaxed text-[#9a4f2f]"
          role="alert"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="book-event-type" className={CUSTOMER_STYLES.label}>
            Event type
          </label>
          <input
            id="book-event-type"
            list="event-type-suggestions"
            value={eventType}
            onChange={(event) => setEventType(event.target.value)}
            className={CUSTOMER_STYLES.input}
            placeholder="e.g. Wedding Reception"
            required
          />
          <datalist id="event-type-suggestions">
            {EVENT_TYPE_SUGGESTIONS.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="book-event-date" className={CUSTOMER_STYLES.label}>
            Event date
          </label>
          <input
            id="book-event-date"
            type="date"
            min={isoDaysFromNow(0)}
            value={eventDate}
            onChange={(event) => setEventDate(event.target.value)}
            className={CUSTOMER_STYLES.input}
            required
          />
        </div>
        <div>
          <label htmlFor="book-location" className={CUSTOMER_STYLES.label}>
            Venue / area
          </label>
          <input
            id="book-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className={CUSTOMER_STYLES.input}
            placeholder="e.g. Gulshan, Dhaka"
            required
          />
        </div>
        <div>
          <label htmlFor="book-guests" className={CUSTOMER_STYLES.label}>
            Number of guests
          </label>
          <input
            id="book-guests"
            type="number"
            min={pkg.minGuests}
            max={pkg.maxGuests}
            step={1}
            value={guestCount}
            onChange={(event) => setGuestCount(event.target.value)}
            className={CUSTOMER_STYLES.input}
            required
          />
          <p className="mt-1 text-[11.5px] text-[#8d9088]">
            This package accepts {pkg.minGuests} to {pkg.maxGuests} guests.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="book-notes" className={CUSTOMER_STYLES.label}>
          Special requirements <span className="font-normal text-[#9a9d94]">(optional)</span>
        </label>
        <textarea
          id="book-notes"
          value={specialRequirements}
          onChange={(event) => setSpecialRequirements(event.target.value)}
          className={CUSTOMER_STYLES.textarea}
          placeholder="Dietary needs, serving time, décor requests…"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#242722] px-5 py-4 text-[#F8F5EF]">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#B9B6AC]">Estimated total</p>
          <p className="mt-0.5 font-playfair text-[28px] leading-none">
            {estimate > 0 ? formatMoney(estimate) : "—"}
          </p>
        </div>
        <p className="max-w-[230px] text-[11.5px] leading-relaxed text-[#B9B6AC]">
          No payment is taken now. You pay from your dashboard only after the event is completed.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E8E2D6] pt-4">
        <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={onClose} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className={CUSTOMER_STYLES.btnAccentSm} disabled={submitting}>
          <CalendarDays className="h-4 w-4" />
          {submitting ? "Sending request…" : "Send booking request"}
        </button>
      </div>
    </form>
  );
}
