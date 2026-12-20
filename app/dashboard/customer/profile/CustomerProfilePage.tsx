"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PEOPLE_IMAGES } from "@/lib/dashboard-options";
import { getCustomerOverview } from "@/lib/dashboard";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { Avatar } from "@/components/dashboard/shared/Avatar";
import { ConfirmDialog } from "@/components/dashboard/shared/ConfirmDialog";
import { CustomerPageHeader, CustomerPanel } from "@/components/dashboard/customer/CustomerUi";
import { CUSTOMER_STYLES } from "@/components/dashboard/shared/styles";

export default function CustomerProfilePage() {
  const { state, currentUser, updateProfile, logout, resetDemo } = useStore();
  const overview = getCustomerOverview(state, currentUser?.id ?? "");

  const [form, setForm] = useState(() => ({
    name: currentUser?.name ?? "",
    phone: currentUser?.phone ?? "",
    address: currentUser?.address ?? "",
    avatar: currentUser?.avatar ?? "",
  }));
  const [error, setError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const resetForm = () => {
    setForm({
      name: currentUser?.name ?? "",
      phone: currentUser?.phone ?? "",
      address: currentUser?.address ?? "",
      avatar: currentUser?.avatar ?? "",
    });
    setError(null);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!form.name.trim()) {
      setError("Please add your full name.");
      return;
    }
    if (!/^[0-9+\-\s()]{6,}$/.test(form.phone.trim())) {
      setError("Add a reachable phone number so your caterer can contact you.");
      return;
    }
    const result = updateProfile({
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
    toast.success("Profile updated. Your catering partners will see the new details.");
  };

  const handleResetDemo = () => {
    resetDemo();
    toast.success("Demo data restored. Sign in again to continue.");
  };

  const handleLogout = () => {
    logout();
    toast.success("Signed out. See you soon!");
  };

  return (
    <div>
      <CustomerPageHeader
        eyebrow="My profile"
        title="Your account, refined."
        subtitle="Keep your contact details up to date so catering partners can reach you about your events."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Charcoal summary card */}
        <div className="lg:col-span-4">
          <div className="overflow-hidden rounded-[26px] bg-[#242722] text-[#F8F5EF]">
            <div className="relative px-6 pt-7">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#E9B79C]">
                  <Sparkles className="h-3 w-3" />
                  Customer
                </span>
                <span className="font-playfair text-[22px] leading-none text-[#F8F5EF]">
                  CaterPro<span className="text-[#C77B58]">.</span>
                </span>
              </div>

              <div className="mt-7 flex items-center gap-4">
                <span className="rounded-full border-[3px] border-[#C77B58]/60">
                  <Avatar
                    src={currentUser?.avatar}
                    name={currentUser?.name ?? "Customer"}
                    size={78}
                    className="bg-[#727C58] text-[20px] text-[#F8F5EF]"
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-playfair text-[27px] leading-tight">
                    {currentUser?.name ?? "Customer"}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 truncate text-[12.5px] text-[#B9B6AC]">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{currentUser?.email}</span>
                  </p>
                </div>
              </div>

              <dl className="mt-6 space-y-3.5 border-t border-white/10 pt-5 text-[13px]">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E9B79C]" />
                  <div>
                    <dt className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#9b9d94]">Phone</dt>
                    <dd className="mt-0.5 text-[#F8F5EF]">{currentUser?.phone || "Not added"}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E9B79C]" />
                  <div>
                    <dt className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#9b9d94]">Address</dt>
                    <dd className="mt-0.5 leading-relaxed text-[#F8F5EF]">{currentUser?.address || "Not added"}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E9B79C]" />
                  <div>
                    <dt className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#9b9d94]">
                      Member since
                    </dt>
                    <dd className="mt-0.5 text-[#F8F5EF]">
                      {currentUser ? formatDate(currentUser.joinedAt) : "—"}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-7 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-white/[0.04]">
              <div className="px-3 py-4 text-center">
                <p className="font-playfair text-[26px] leading-none">{overview.stats.total}</p>
                <p className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#9b9d94]">Bookings</p>
              </div>
              <div className="px-3 py-4 text-center">
                <p className="font-playfair text-[26px] leading-none">{overview.stats.completed}</p>
                <p className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#9b9d94]">Events</p>
              </div>
              <div className="px-3 py-4 text-center">
                <p className="font-playfair text-[22px] leading-none">{formatMoney(overview.stats.totalPaid)}</p>
                <p className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#9b9d94]">Paid</p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-dashed border-[#DDD6C8] px-4 py-3.5 text-[12px] leading-relaxed text-[#8d9088]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#5c5f57]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#727C58]" />
              Your details stay on this device
            </span>
            <p className="mt-1">
              Until sign-in is connected to the CaterPro API, your profile is stored only in this browser&apos;s local
              data.
            </p>
          </div>
        </div>

        {/* Edit form + account tools */}
        <div className="space-y-6 lg:col-span-8">
          <CustomerPanel title="Edit profile" subtitle="These details are shared with the caterer when you book.">
            <form onSubmit={handleSave} className="space-y-5" noValidate>
              {error ? (
                <div
                  className="flex items-start gap-2.5 rounded-2xl border border-[#e4c4b6] bg-[#C77B5814] px-4 py-3 text-[13px] leading-relaxed text-[#9a4f2f]"
                  role="alert"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              <div>
                <span className={CUSTOMER_STYLES.label}>Profile photo</span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, avatar: "" })}
                    aria-pressed={form.avatar === ""}
                    title="Use initials"
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-full border-2 bg-[#F8F5EF] text-[11px] font-medium text-[#6f7269] transition",
                      form.avatar === ""
                        ? "border-[#C77B58] ring-2 ring-[#C77B58]/20"
                        : "border-[#E8E2D6] hover:border-[#cfc6b4]",
                    )}
                  >
                    Initials
                  </button>
                  {PEOPLE_IMAGES.map((image) => (
                    <button
                      key={image}
                      type="button"
                      onClick={() => setForm({ ...form, avatar: image })}
                      aria-label={`Use avatar ${image.split("/").pop()}`}
                      aria-pressed={form.avatar === image}
                      className={cn(
                        "h-14 w-14 overflow-hidden rounded-full border-2 transition",
                        form.avatar === image
                          ? "border-[#C77B58] ring-2 ring-[#C77B58]/20"
                          : "border-transparent hover:border-[#cfc6b4]",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- picker thumbnails from local assets */}
                      <img src={image} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cust-name" className={CUSTOMER_STYLES.label}>
                    Full name
                  </label>
                  <input
                    id="cust-name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className={CUSTOMER_STYLES.input}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="cust-email" className={CUSTOMER_STYLES.label}>
                    Email address
                  </label>
                  <input
                    id="cust-email"
                    value={currentUser?.email ?? ""}
                    readOnly
                    disabled
                    className={`${CUSTOMER_STYLES.input} cursor-not-allowed bg-[#F8F5EF] text-[#8d9088]`}
                  />
                  <p className="mt-1.5 text-[11.5px] text-[#8d9088]">
                    Email changes will be handled by the account service.
                  </p>
                </div>
                <div>
                  <label htmlFor="cust-phone" className={CUSTOMER_STYLES.label}>
                    Phone number
                  </label>
                  <input
                    id="cust-phone"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className={CUSTOMER_STYLES.input}
                    placeholder="+880 17xx-xxxxxx"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="cust-address" className={CUSTOMER_STYLES.label}>
                    Address
                  </label>
                  <textarea
                    id="cust-address"
                    value={form.address}
                    onChange={(event) => setForm({ ...form, address: event.target.value })}
                    className={CUSTOMER_STYLES.textarea}
                    placeholder="House, road, area, city — helps caterers plan delivery and setup."
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#EFEAE0] pt-4">
                <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={resetForm}>
                  Reset changes
                </button>
                <button type="submit" className={CUSTOMER_STYLES.btnAccentSm}>
                  <Save className="h-4 w-4" />
                  Save changes
                </button>
              </div>
            </form>
          </CustomerPanel>

          <CustomerPanel title="Account & security" subtitle="Sign-in is local to this browser until the auth API is connected.">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#727C5822] text-[#4f5a38]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13.5px] font-medium text-[#242722]">Signed in as {currentUser?.email}</p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#7a7d74]">
                    Demo password: <span className="font-medium text-[#5c5f57]">demo1234</span>. Real passwords, email
                    verification and session limits arrive with the auth service.
                  </p>
                </div>
              </div>
              <button type="button" className={CUSTOMER_STYLES.btnOutlineSm} onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-[#EFEAE0] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C77B5822] text-[#a4543a]">
                  <RotateCcw className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13.5px] font-medium text-[#242722]">Reset demo data</p>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#7a7d74]">
                    Restores the original sample customers, packages, bookings and payments. Changes made in this
                    browser are lost and you will be signed out.
                  </p>
                </div>
              </div>
              <button type="button" className={CUSTOMER_STYLES.btnDangerSm} onClick={() => setResetOpen(true)}>
                <RotateCcw className="h-4 w-4" />
                Reset demo data
              </button>
            </div>
          </CustomerPanel>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EFEAE0] px-5 py-4">
            <p className="flex items-center gap-2 text-[13px] text-[#5c5f57]">
              <UserRound className="h-4 w-4 text-[#727C58]" />
              Looking for a new menu for your next celebration?
            </p>
            <Link href="/dashboard/customer/packages" className={CUSTOMER_STYLES.btnPrimarySm}>
              <Wallet className="h-3.5 w-3.5" />
              Explore packages
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        theme="customer"
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all demo data?"
        description={
          <>
            Every customer, package, booking and payment returns to its original sample value, and you will be signed
            out. This can&apos;t be undone.
          </>
        }
        confirmLabel="Reset everything"
        tone="danger"
        onConfirm={handleResetDemo}
      />
    </div>
  );
}
