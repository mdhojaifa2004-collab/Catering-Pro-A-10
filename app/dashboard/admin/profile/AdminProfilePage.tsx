"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PEOPLE_IMAGES } from "@/lib/dashboard-options";
import { getAdminOverview } from "@/lib/dashboard";
import {
  validateProfileAddress,
  validateProfileName,
  validateProfilePhone,
} from "@/lib/profile-validation";
import { cn, formatDate } from "@/lib/utils";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { ProfilePhotoEditor } from "@/components/dashboard/shared/ProfilePhotoEditor";
import { AdminCard, AdminPageHeader } from "@/components/dashboard/admin/AdminUi";
import { ADMIN_STYLES } from "@/components/dashboard/shared/styles";

interface AdminProfileForm {
  name: string;
  phone: string;
  address: string;
  avatar: string;
}

function formFromUser(user: { name?: string; phone?: string; address?: string; avatar?: string } | null): AdminProfileForm {
  return {
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    avatar: user?.avatar ?? "",
  };
}

export default function AdminProfilePage() {
  const { state, currentUser, updateProfile, logout } = useStore();
  const overview = getAdminOverview(state);

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<AdminProfileForm>(() => formFromUser(currentUser));
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const busy = saving || uploadingAvatar;

  const startEdit = () => {
    setForm(formFromUser(currentUser));
    setError(null);
    setSuccess(null);
    setIsEditing(true);
  };

  const resetForm = () => {
    setForm(formFromUser(currentUser));
    setError(null);
  };

  const cancelEdit = () => {
    resetForm();
    setIsEditing(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const nameError = validateProfileName(form.name);
    if (nameError) {
      setError(nameError);
      return;
    }
    const phoneError = validateProfilePhone(form.phone);
    if (phoneError) {
      setError(phoneError);
      return;
    }
    const addressError = validateProfileAddress(form.address);
    if (addressError) {
      setError(addressError);
      return;
    }

    setSaving(true);
    try {
      const result = await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        avatar: form.avatar,
      });
      if (!result.ok) {
        setError(result.error);
        toast.error(result.error);
        return;
      }
      if (result.data) setForm(formFromUser(result.data));
      setIsEditing(false);
      const message = result.message ?? "Profile updated successfully.";
      setSuccess(message);
      toast.success(message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Signed out of the admin console.");
  };

  // Live preview while editing; otherwise reflect the saved account record
  // (which the store reloads right after a successful save).
  const displayName = isEditing ? form.name.trim() || currentUser?.name || "Administrator" : currentUser?.name ?? "Administrator";
  const displayAvatar = isEditing ? form.avatar : currentUser?.avatar ?? "";
  const displayPhone = isEditing ? form.phone.trim() || "Not added" : currentUser?.phone || "Not added";
  const displayAddress = isEditing ? form.address.trim() || "Not added" : currentUser?.address || "Not added";

  return (
    <div>
      <AdminPageHeader
        title="My Profile"
        subtitle="Manage your administrator account details."
        actions={
          !isEditing ? (
            <button type="button" className={ADMIN_STYLES.btnPrimary} onClick={startEdit}>
              <Pencil className="h-4 w-4" />
              Edit Profile
            </button>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Profile summary */}
        <div className="lg:col-span-4">
          <div className="overflow-hidden rounded-lg border border-[#E4E8F0] bg-white">
            <div className="h-24 bg-gradient-to-r from-[#202A44] via-[#2c3a63] to-[#5269B0]" />
            <div className="px-5 pb-5">
              <div className="-mt-10 flex items-end justify-between">
                <span className="rounded-full border-4 border-white bg-white">
                  <Avatar src={displayAvatar} name={displayName} size={76} className="bg-[#202A44] text-[19px] text-white" />
                </span>
                <span className="mb-1 inline-flex items-center gap-1.5 rounded-md bg-[#EEF1F8] px-2.5 py-1 text-[11px] font-semibold text-[#3a4f94]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Administrator
                </span>
              </div>
              <h2 className="mt-3 text-[18px] font-bold leading-tight text-[#20263A]">{displayName}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-[#6B7488]">
                <Mail className="h-3.5 w-3.5" />
                {currentUser?.email}
              </p>

              <dl className="mt-4 space-y-2.5 border-t border-[#EEF1F6] pt-4 text-[12.5px]">
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a93a6]" />
                  <div>
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">Phone</dt>
                    <dd className="mt-0.5 text-[#20263A]">{displayPhone}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a93a6]" />
                  <div>
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">Address</dt>
                    <dd className="mt-0.5 text-[#20263A]">{displayAddress}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CalendarCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a93a6]" />
                  <div>
                    <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">Member since</dt>
                    <dd className="mt-0.5 text-[#20263A]">{currentUser ? formatDate(currentUser.joinedAt) : "—"}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#EEF1F6] pt-4">
                <Summary label="Customers" value={overview.stats.customers} icon={Users} />
                <Summary label="Managers" value={overview.stats.managers} icon={ChefHat} />
                <Summary label="Packages" value={overview.stats.packages} icon={Package} />
                <Summary label="Bookings" value={overview.stats.totalBookings} icon={CalendarCheck} />
              </div>
            </div>
          </div>
        </div>

        {/* Profile details / edit form + session tools */}
        <div className="space-y-4 lg:col-span-8">
          {success ? (
            <div
              className="flex items-start gap-2 rounded-lg border border-[#bfe3d0] bg-[#1F9D6B0d] px-3 py-2.5 text-[12px] text-[#12744e]"
              role="status"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          ) : null}

          {isEditing ? (
            <AdminCard title="Edit profile" subtitle="Changes are saved to your account in MongoDB.">
              <form onSubmit={handleSave} className="space-y-5" noValidate>
                {error ? (
                  <div className="flex items-start gap-2 rounded-lg border border-[#f1c9c6] bg-[#D0443B0d] px-3 py-2.5 text-[12px] text-[#a32f27]" role="alert">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <ProfilePhotoEditor
                  theme="admin"
                  value={form.avatar}
                  name={form.name || currentUser?.name || "Admin"}
                  onChange={(avatar) => setForm((previous) => ({ ...previous, avatar }))}
                  onUploadingChange={setUploadingAvatar}
                  disabled={saving}
                />

                <div>
                  <span className={ADMIN_STYLES.label}>Or choose a preset</span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setForm((previous) => ({ ...previous, avatar: "" }))}
                      aria-pressed={form.avatar === ""}
                      disabled={busy}
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-lg border-2 bg-[#F8F9FC] text-[11px] font-semibold text-[#4b5466] transition disabled:cursor-not-allowed disabled:opacity-50",
                        form.avatar === "" ? "border-[#5269B0] ring-2 ring-[#5269B0]/20" : "border-[#E4E8F0] hover:border-[#C9D2E3]",
                      )}
                      title="Use initials"
                    >
                      Initials
                    </button>
                    {PEOPLE_IMAGES.map((image) => (
                      <button
                        key={image}
                        type="button"
                        onClick={() => setForm((previous) => ({ ...previous, avatar: image }))}
                        aria-label={`Use avatar ${image.split("/").pop()}`}
                        aria-pressed={form.avatar === image}
                        disabled={busy}
                        className={cn(
                          "h-12 w-12 overflow-hidden rounded-lg border-2 transition disabled:cursor-not-allowed disabled:opacity-50",
                          form.avatar === image ? "border-[#5269B0] ring-2 ring-[#5269B0]/20" : "border-transparent hover:border-[#C9D2E3]",
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- picker thumbnails from local assets */}
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#8a93a6]">
                    Choosing a preset replaces the uploaded photo when you save.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-name" className={ADMIN_STYLES.label}>
                      Full name
                    </label>
                    <input
                      id="admin-name"
                      value={form.name}
                      onChange={(event) => setForm((previous) => ({ ...previous, name: event.target.value }))}
                      className={ADMIN_STYLES.input}
                      maxLength={80}
                      disabled={busy}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-email" className={ADMIN_STYLES.label}>
                      Email address
                    </label>
                    <input id="admin-email" value={currentUser?.email ?? ""} readOnly disabled className={`${ADMIN_STYLES.input} cursor-not-allowed bg-[#F8F9FC] text-[#7a8499]`} />
                    <p className="mt-1 text-[11px] text-[#8a93a6]">Email changes will be handled by the auth service.</p>
                  </div>
                  <div>
                    <label htmlFor="admin-phone" className={ADMIN_STYLES.label}>
                      Phone number
                    </label>
                    <input
                      id="admin-phone"
                      value={form.phone}
                      onChange={(event) => setForm((previous) => ({ ...previous, phone: event.target.value }))}
                      className={ADMIN_STYLES.input}
                      placeholder="+880 17xx-xxxxxx"
                      maxLength={20}
                      disabled={busy}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="admin-address" className={ADMIN_STYLES.label}>
                      Address
                    </label>
                    <textarea
                      id="admin-address"
                      value={form.address}
                      onChange={(event) => setForm((previous) => ({ ...previous, address: event.target.value }))}
                      className={ADMIN_STYLES.textarea}
                      placeholder="Office or billing address"
                      maxLength={300}
                      disabled={busy}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#E4E8F0] pt-4">
                  <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={cancelEdit} disabled={busy}>
                    Cancel
                  </button>
                  <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={resetForm} disabled={busy}>
                    Reset
                  </button>
                  <button type="submit" className={ADMIN_STYLES.btnPrimary} disabled={busy}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            </AdminCard>
          ) : (
            <AdminCard title="Profile details" subtitle="Your account information is saved in MongoDB.">
              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail label="Full name" value={currentUser?.name || "Not added"} />
                <Detail label="Email address" value={currentUser?.email || "Not added"} />
                <Detail label="Phone number" value={currentUser?.phone || "Not added"} />
                <Detail label="Role" value="Administrator" />
                <div className="sm:col-span-2">
                  <Detail label="Address" value={currentUser?.address || "Not added"} />
                </div>
              </dl>
            </AdminCard>
          )}

          <AdminCard title="Session tools">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12.5px] font-semibold text-[#20263A]">Sign out of this device</p>
                <p className="mt-0.5 text-[12px] text-[#6B7488]">You will return to the admin sign-in screen.</p>
              </div>
              <button type="button" className={ADMIN_STYLES.btnSecondary} onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8a93a6]">{label}</dt>
      <dd className="mt-1 break-words text-[13px] text-[#20263A]">{value}</dd>
    </div>
  );
}

function Summary({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Users }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg bg-[#F8F9FC] px-3 py-2.5">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#EEF1F8] text-[#5269B0]">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8a93a6]">{label}</p>
        <p className="text-[15px] font-bold leading-tight text-[#20263A]">{value}</p>
      </div>
    </div>
  );
}
