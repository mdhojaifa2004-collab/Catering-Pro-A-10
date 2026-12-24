"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  HandCoins,
  ImageIcon,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  PartyPopper,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { BUSINESS_IMAGES, PEOPLE_IMAGES, RESPONSE_TIME_OPTIONS } from "@/lib/dashboard-options";
import { getManagerOverview } from "@/lib/dashboard";
import {
  validateProfileAddress,
  validateProfileName,
  validateProfilePhone,
} from "@/lib/profile-validation";
import { cn, formatDate, formatMoney, formatNumber } from "@/lib/utils";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { ProfilePhotoEditor } from "@/components/dashboard/shared/ProfilePhotoEditor";
import { ManagerCard, ManagerPageHeader } from "@/components/dashboard/manager/ManagerUi";
import { MANAGER_STYLES } from "@/components/dashboard/shared/styles";
import type { Manager } from "@/lib/types";

interface ManagerProfileForm {
  name: string;
  phone: string;
  businessName: string;
  businessDescription: string;
  businessAddress: string;
  contactNumber: string;
  responseTime: string;
  avatar: string;
  businessImage: string;
}

function formFromManager(manager: Manager | null): ManagerProfileForm {
  return {
    name: manager?.name ?? "",
    phone: manager?.phone ?? "",
    businessName: manager?.businessName ?? "",
    businessDescription: manager?.businessDescription ?? "",
    businessAddress: manager?.businessAddress ?? "",
    contactNumber: manager?.contactNumber ?? "",
    responseTime: manager?.responseTime || RESPONSE_TIME_OPTIONS[0],
    avatar: manager?.avatar ?? "",
    businessImage: manager?.businessImage || BUSINESS_IMAGES[0],
  };
}

export default function ManagerProfilePage() {
  const { state, currentManager, currentUser, updateManagerProfile, logout } = useStore();
  const managerId = currentManager?.id ?? "";
  const overview = getManagerOverview(state, managerId);

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<ManagerProfileForm>(() => formFromManager(currentManager));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  if (!currentManager) return null;

  const busy = saving || uploadingAvatar;

  const responseTimeOptions = RESPONSE_TIME_OPTIONS.includes(form.responseTime) || !form.responseTime
    ? RESPONSE_TIME_OPTIONS
    : [form.responseTime, ...RESPONSE_TIME_OPTIONS];

  const startEdit = () => {
    setForm(formFromManager(currentManager));
    setError(null);
    setSuccess(null);
    setIsEditing(true);
  };

  const resetForm = () => {
    setForm(formFromManager(currentManager));
    setError(null);
  };

  const cancelEdit = () => {
    resetForm();
    setIsEditing(false);
  };

  const updateField = <K extends keyof ManagerProfileForm>(key: K, value: ManagerProfileForm[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const nameError = validateProfileName(form.name);
    if (nameError) {
      setError(nameError === "Full name is required." ? "Please add the primary contact name for your business." : nameError);
      return;
    }
    if (form.businessName.trim().length < 3) {
      setError("Business name must be at least 3 characters.");
      return;
    }
    if (form.businessName.trim().length > 120) {
      setError("Business name must be 120 characters or fewer.");
      return;
    }
    if (form.businessDescription.trim().length < 20) {
      setError("Please describe your catering business in at least 20 characters so customers know what you offer.");
      return;
    }
    if (form.businessDescription.trim().length > 2000) {
      setError("Business description must be 2000 characters or fewer.");
      return;
    }
    const phoneError = validateProfilePhone(form.phone, true);
    if (phoneError) {
      setError(phoneError);
      return;
    }
    const contactError = validateProfilePhone(form.contactNumber, true);
    if (contactError) {
      setError(contactError);
      return;
    }
    if (form.businessAddress.trim().length < 4) {
      setError("Please add your business address or service area.");
      return;
    }
    const addressError = validateProfileAddress(form.businessAddress);
    if (addressError) {
      setError(addressError);
      return;
    }
    if (!form.businessImage.trim()) {
      setError("Choose a cover image for your business profile.");
      return;
    }

    setSaving(true);
    try {
      const result = await updateManagerProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        businessName: form.businessName.trim(),
        businessDescription: form.businessDescription.trim(),
        businessAddress: form.businessAddress.trim(),
        contactNumber: form.contactNumber.trim(),
        responseTime: form.responseTime,
        avatar: form.avatar,
        businessImage: form.businessImage,
      });

      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }
      if (result.data) setForm(formFromManager(result.data));
      setIsEditing(false);
      const message = result.message ?? "Business profile saved. Customers will see the updated details.";
      setSuccess(message);
      toast.success(message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Signed out of the manager studio.");
  };

  // In edit mode the preview follows the form live; otherwise it reflects the
  // saved MongoDB record (which refreshes immediately after saving).
  const displayName = isEditing ? form.name.trim() || currentManager.name : currentManager.name;
  const displayBusiness = isEditing ? form.businessName.trim() || currentManager.businessName : currentManager.businessName;
  const displayDescription = isEditing
    ? form.businessDescription.trim() || currentManager.businessDescription
    : currentManager.businessDescription;
  const displayBusinessImage = isEditing
    ? form.businessImage || BUSINESS_IMAGES[0]
    : currentManager.businessImage || BUSINESS_IMAGES[0];
  const displayAvatar = isEditing ? form.avatar : currentManager.avatar;
  const displayContact = isEditing
    ? form.contactNumber.trim() || "Not added"
    : currentManager.contactNumber || currentManager.phone || "Not added";
  const displayResponseTime = isEditing ? form.responseTime : currentManager.responseTime;
  const displayAddress = isEditing
    ? form.businessAddress.trim() || "Not added"
    : currentManager.businessAddress || "Not added";

  return (
    <div>
      <ManagerPageHeader
        title="Business Profile"
        subtitle="This is how customers discover your kitchen. Keep your contact details, story and cover image up to date."
        actions={
          <>
            <Link href="/dashboard/manager/packages" className={MANAGER_STYLES.btnOutlineSm}>
              <Package className="h-4 w-4" />
              Manage packages
            </Link>
            {!isEditing ? (
              <button type="button" className={MANAGER_STYLES.btnPrimary} onClick={startEdit}>
                <Pencil className="h-4 w-4" />
                Edit Profile
              </button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Live public-facing preview card */}
        <div className="space-y-5 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl bg-[#253D32] text-[#F5F3ED] shadow-[0_18px_45px_rgba(37,61,50,0.18)]">
            <div className="relative h-36 w-full bg-[#1b2d25]">
              {/* eslint-disable-next-line @next/next/no-img-element -- business covers may be saved values from MongoDB */}
              <img
                src={displayBusinessImage}
                alt={displayBusiness}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#253D32] via-[#253D32]/35 to-transparent" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#253D32]/80 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D69A62] backdrop-blur">
                <Sparkles className="h-3 w-3" />
                {isEditing ? "Live preview" : "Public preview"}
              </span>
              <span
                className={cn(
                  "absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold backdrop-blur",
                  currentManager.status === "active"
                    ? "bg-[#2E8B57]/85 text-white"
                    : "bg-[#C0392B]/85 text-white",
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                {currentManager.status === "active" ? "Active partner" : "Deactivated"}
              </span>
            </div>

            <div className="px-5 pb-5">
              <div className="-mt-9 flex items-end justify-between gap-3">
                <span className="rounded-2xl border-[3px] border-[#253D32] bg-[#253D32]">
                  <Avatar
                    src={displayAvatar || undefined}
                    name={displayName}
                    size={70}
                    className="rounded-xl bg-[#D69A62] text-[#253D32]"
                  />
                </span>
                <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-[#F5F3ED]">
                  <Star className="h-3.5 w-3.5 fill-[#D69A62] text-[#D69A62]" />
                  {currentManager.rating > 0
                    ? `${currentManager.rating.toFixed(1)} (${currentManager.reviewCount})`
                    : "New partner"}
                </span>
              </div>

              <div className="mt-3.5">
                <div className="flex items-center gap-2">
                  <h2 className="min-w-0 truncate font-manrope text-[21px] font-bold leading-tight text-white">
                    {displayBusiness || "Your business"}
                  </h2>
                  <BadgeCheck className="h-4 w-4 shrink-0 text-[#D69A62]" />
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[#B9C4BC]">
                  <UserRound className="h-3.5 w-3.5 shrink-0 text-[#D69A62]" />
                  <span className="truncate">{displayName}</span>
                </p>
                <p className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-[#C9D3CC]">
                  {displayDescription || "Add a short description of your kitchen and services."}
                </p>
              </div>

              <dl className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-[12.5px]">
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D69A62]" />
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8aa093]">Contact</dt>
                    <dd className="mt-0.5 break-words text-[#F5F3ED]">
                      {displayContact}
                      {displayResponseTime ? (
                        <span className="text-[#A9B8AE]"> · replies {displayResponseTime.toLowerCase()}</span>
                      ) : null}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D69A62]" />
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8aa093]">Address</dt>
                    <dd className="mt-0.5 break-words text-[#F5F3ED]">{displayAddress}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D69A62]" />
                  <div className="min-w-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8aa093]">Email</dt>
                    <dd className="mt-0.5 truncate text-[#F5F3ED]">{currentManager.email}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D69A62]" />
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8aa093]">
                      Partner since
                    </dt>
                    <dd className="mt-0.5 text-[#F5F3ED]">
                      {currentManager.since} · joined {formatDate(currentManager.joinedAt)}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-white/[0.04]">
              <div className="px-3 py-3.5 text-center">
                <p className="font-manrope text-[20px] font-bold leading-none text-white">
                  {formatNumber(overview.stats.packages)}
                </p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A9B8AE]">
                  Packages
                </p>
              </div>
              <div className="px-3 py-3.5 text-center">
                <p className="font-manrope text-[20px] font-bold leading-none text-white">
                  {formatNumber(overview.stats.completedEvents)}
                </p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A9B8AE]">
                  Events
                </p>
              </div>
              <div className="px-3 py-3.5 text-center">
                <p className="font-manrope text-[18px] font-bold leading-none text-[#D69A62]">
                  {formatMoney(overview.stats.totalRevenue, true)}
                </p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A9B8AE]">
                  Revenue
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-[#DAD5C7] px-4 py-3.5 text-[12px] leading-relaxed text-[#8a8f88]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#5c625b]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#253D32]" />
              Saved to your account
            </span>
            <p className="mt-1">
              Your business details are saved in MongoDB. Customers see these details on their bookings.
            </p>
          </div>
        </div>

        {/* Edit form / profile details + account */}
        <div className="space-y-5 lg:col-span-8">
          {success ? (
            <div
              className="flex items-start gap-2.5 rounded-[10px] border border-[#bfe3d0] bg-[#2E8B5712] px-3.5 py-3 text-[13px] leading-relaxed text-[#1F6B43]"
              role="status"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          ) : null}

          {isEditing ? (
            <ManagerCard
              title="Edit business profile"
              subtitle="Changes are reflected instantly in the preview card and on future customer bookings."
            >
              <form onSubmit={handleSave} className="space-y-6" noValidate>
                {error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[10px] border border-[#e7c3be] bg-[#C0392B0d] px-3.5 py-3 text-[13px] leading-relaxed text-[#9a2c21]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                {/* Profile photo */}
                <section>
                  <ProfilePhotoEditor
                    theme="manager"
                    value={form.avatar}
                    name={form.name || currentManager.name}
                    onChange={(avatar) => updateField("avatar", avatar)}
                    onUploadingChange={setUploadingAvatar}
                    disabled={saving}
                  />
                  <span className={cn(MANAGER_STYLES.label, "mt-4")}>Or choose a preset</span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => updateField("avatar", "")}
                      aria-pressed={form.avatar === ""}
                      title="Use initials"
                      disabled={busy}
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-xl border-2 bg-[#FAF8F3] text-[11px] font-semibold text-[#6f756e] transition disabled:cursor-not-allowed disabled:opacity-50",
                        form.avatar === ""
                          ? "border-[#253D32] ring-2 ring-[#253D32]/15"
                          : "border-[#E6E2D6] hover:border-[#cfc7b7]",
                      )}
                    >
                      Initials
                    </button>
                    {PEOPLE_IMAGES.map((image) => (
                      <button
                        key={image}
                        type="button"
                        onClick={() => updateField("avatar", image)}
                        aria-label={`Use photo ${image.split("/").pop()}`}
                        aria-pressed={form.avatar === image}
                        disabled={busy}
                        className={cn(
                          "h-12 w-12 overflow-hidden rounded-xl border-2 transition disabled:cursor-not-allowed disabled:opacity-50",
                          form.avatar === image
                            ? "border-[#253D32] ring-2 ring-[#253D32]/15"
                            : "border-transparent hover:border-[#cfc7b7]",
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- picker thumbnails from local assets */}
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11.5px] text-[#8a8f88]">
                    Choosing a preset replaces the uploaded photo when you save.
                  </p>
                </section>

                {/* Business cover */}
                <section>
                  <span className={cn(MANAGER_STYLES.label, "flex items-center gap-1.5")}>
                    <ImageIcon className="h-3.5 w-3.5 text-[#D69A62]" />
                    Business cover image
                  </span>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
                    {BUSINESS_IMAGES.map((image) => (
                      <button
                        key={image}
                        type="button"
                        onClick={() => updateField("businessImage", image)}
                        aria-label={`Use cover ${image.split("/").pop()}`}
                        aria-pressed={form.businessImage === image}
                        disabled={busy}
                        className={cn(
                          "relative h-16 overflow-hidden rounded-xl border-2 transition disabled:cursor-not-allowed disabled:opacity-50 sm:h-20",
                          form.businessImage === image
                            ? "border-[#253D32] ring-2 ring-[#253D32]/15"
                            : "border-transparent hover:border-[#cfc7b7]",
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- picker thumbnails from local assets */}
                        <img src={image} alt="" className="h-full w-full object-cover" />
                        {form.businessImage === image ? (
                          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#253D32] text-white">
                            <CheckCircle2 className="h-3 w-3" />
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                  {form.businessImage && !BUSINESS_IMAGES.includes(form.businessImage) ? (
                    <p className="mt-2 text-[11.5px] leading-relaxed text-[#8a8f88]">
                      Your current cover image is kept unless you pick a new one from the gallery above.
                    </p>
                  ) : !form.businessImage ? (
                    <p className="mt-2 text-[11.5px] leading-relaxed text-[#9a2c21]">
                      Choose a cover image for your business profile.
                    </p>
                  ) : null}
                </section>

                {/* Business details */}
                <section className="space-y-4">
                  <h3 className="flex items-center gap-2 font-manrope text-[14px] font-bold text-[#253D32]">
                    <Building2 className="h-4 w-4 text-[#D69A62]" />
                    Business details
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="mgr-name" className={MANAGER_STYLES.label}>
                        Contact person
                      </label>
                      <input
                        id="mgr-name"
                        value={form.name}
                        onChange={(event) => updateField("name", event.target.value)}
                        className={MANAGER_STYLES.input}
                        placeholder="e.g. Nusrat Jahan"
                        maxLength={80}
                        disabled={busy}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="mgr-email" className={MANAGER_STYLES.label}>
                        Email address
                      </label>
                      <input
                        id="mgr-email"
                        value={currentManager.email}
                        readOnly
                        disabled
                        className={`${MANAGER_STYLES.input} cursor-not-allowed bg-[#FAF8F3] text-[#8a8f88]`}
                      />
                      <p className="mt-1 text-[11.5px] text-[#8a8f88]">
                        Sign-in email changes will be handled by the account service.
                      </p>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="mgr-business" className={MANAGER_STYLES.label}>
                        Business name
                      </label>
                      <input
                        id="mgr-business"
                        value={form.businessName}
                        onChange={(event) => updateField("businessName", event.target.value)}
                        className={MANAGER_STYLES.input}
                        placeholder="e.g. Saffron & Smoke Catering"
                        maxLength={120}
                        disabled={busy}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="mgr-description" className={MANAGER_STYLES.label}>
                      Business description
                    </label>
                    <textarea
                      id="mgr-description"
                      value={form.businessDescription}
                      onChange={(event) => updateField("businessDescription", event.target.value)}
                      className={MANAGER_STYLES.textarea}
                      placeholder="Tell customers about your kitchen, specialties, service style and what makes your events memorable."
                      maxLength={2000}
                      disabled={busy}
                      required
                    />
                    <p
                      className={cn(
                        "mt-1 text-[11.5px]",
                        form.businessDescription.trim().length > 0 && form.businessDescription.trim().length < 20
                          ? "text-[#9a2c21]"
                          : "text-[#8a8f88]",
                      )}
                    >
                      {form.businessDescription.trim().length} characters — at least 20 recommended.
                    </p>
                  </div>
                </section>

                {/* Contact & service */}
                <section className="space-y-4">
                  <h3 className="flex items-center gap-2 font-manrope text-[14px] font-bold text-[#253D32]">
                    <Phone className="h-4 w-4 text-[#D69A62]" />
                    Contact &amp; service area
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="mgr-phone" className={MANAGER_STYLES.label}>
                        Personal phone
                      </label>
                      <input
                        id="mgr-phone"
                        value={form.phone}
                        onChange={(event) => updateField("phone", event.target.value)}
                        className={MANAGER_STYLES.input}
                        placeholder="+880 17xx-xxxxxx"
                        maxLength={20}
                        disabled={busy}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="mgr-contact" className={MANAGER_STYLES.label}>
                        Business contact number
                      </label>
                      <input
                        id="mgr-contact"
                        value={form.contactNumber}
                        onChange={(event) => updateField("contactNumber", event.target.value)}
                        className={MANAGER_STYLES.input}
                        placeholder="Number customers should call"
                        maxLength={20}
                        disabled={busy}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="mgr-response" className={MANAGER_STYLES.label}>
                        Typical response time
                      </label>
                      <select
                        id="mgr-response"
                        value={form.responseTime}
                        onChange={(event) => updateField("responseTime", event.target.value)}
                        className={MANAGER_STYLES.select}
                        disabled={busy}
                      >
                        {responseTimeOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1 text-[11.5px] text-[#8a8f88]">
                        Shown to customers on your business profile and bookings.
                      </p>
                    </div>
                    <div>
                      <label htmlFor="mgr-address" className={MANAGER_STYLES.label}>
                        Business address / service area
                      </label>
                      <input
                        id="mgr-address"
                        value={form.businessAddress}
                        onChange={(event) => updateField("businessAddress", event.target.value)}
                        className={MANAGER_STYLES.input}
                        placeholder="e.g. Gulshan 2, Dhaka — serving across the city"
                        maxLength={300}
                        disabled={busy}
                        required
                      />
                    </div>
                  </div>
                </section>

                <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#EFEBE1] pt-4">
                  <button type="button" className={MANAGER_STYLES.btnOutline} onClick={cancelEdit} disabled={busy}>
                    Cancel
                  </button>
                  <button type="button" className={MANAGER_STYLES.btnOutline} onClick={resetForm} disabled={busy}>
                    Reset changes
                  </button>
                  <button type="submit" className={MANAGER_STYLES.btnPrimary} disabled={busy}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {saving ? "Saving…" : "Save profile"}
                  </button>
                </div>
              </form>
            </ManagerCard>
          ) : (
            <ManagerCard
              title="Business profile"
              subtitle="This is how customers discover your kitchen. Use Edit Profile to update these details."
            >
              <dl className="grid gap-5 sm:grid-cols-2">
                <Detail label="Contact person" value={currentManager.name || "Not added"} />
                <Detail label="Email address" value={currentManager.email || "Not added"} />
                <Detail label="Business name" value={currentManager.businessName || "Not added"} />
                <Detail label="Business contact" value={currentManager.contactNumber || currentManager.phone || "Not added"} />
                <Detail label="Personal phone" value={currentManager.phone || "Not added"} />
                <Detail label="Typical response time" value={currentManager.responseTime || "Not added"} />
                <div className="sm:col-span-2">
                  <Detail label="Business description" value={currentManager.businessDescription || "Not added"} />
                </div>
                <div className="sm:col-span-2">
                  <Detail label="Business address / service area" value={currentManager.businessAddress || "Not added"} />
                </div>
              </dl>
            </ManagerCard>
          )}

          <ManagerCard
            title="Account & security"
            subtitle="Your session is protected by Better Auth."
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2E8B571c] text-[#1F6B43]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-manrope text-[13.5px] font-bold text-[#253D32]">
                    Signed in as {currentUser?.email ?? currentManager.email}
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#6f756e]">
                    Your account uses email and password sign-in with a secure server session.
                  </p>
                </div>
              </div>
              <button type="button" className={MANAGER_STYLES.btnOutlineSm} onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </ManagerCard>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[#E8EFEA] px-5 py-4">
            <div className="flex items-center gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#253D32] text-[#D69A62]">
                <HandCoins className="h-4 w-4" />
              </span>
              <p className="text-[13px] text-[#3c5a4a]">
                {overview.stats.awaitingCount > 0
                  ? `${overview.stats.awaitingCount} completed event${overview.stats.awaitingCount === 1 ? "" : "s"} awaiting customer payment (${formatMoney(overview.stats.awaitingAmount)}).`
                  : "All completed events are settled. Keep your packages fresh to win more bookings."}
              </p>
            </div>
            <Link href="/dashboard/manager/payments" className={MANAGER_STYLES.btnPrimarySm}>
              <PartyPopper className="h-3.5 w-3.5" />
              Payments &amp; revenue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8a8f88]">{label}</dt>
      <dd className="mt-1 break-words text-[13.5px] leading-relaxed text-[#252923]">{value}</dd>
    </div>
  );
}
