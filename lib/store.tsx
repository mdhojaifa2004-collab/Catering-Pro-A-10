"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  Booking,
  Category,
  CateringPackage,
  Manager,
  PackageInput,
  PackageStatus,
  PaymentMethod,
  Role,
  StoreState,
  Transaction,
  User,
} from "./types";
import { DEMO_PASSWORD, IMG, STORE_VERSION, createSeedState } from "./seed";
import { isoDaysFromNow, nextEventStatus, slugify, uid } from "./utils";
import { authClient, useSession } from "./auth-client";
import { resolveRole, type AuthUser } from "./auth-user";

const STORAGE_KEY = "caterpro-platform-store";

export type ActionResult<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string };

interface StoreContextValue {
  state: StoreState;
  hydrated: boolean;
  currentUser: User | null;
  currentManager: Manager | null;
  login: (email: string, password: string) => ActionResult<User>;
  loginAs: (role: Role) => ActionResult<User>;
  register: (input: { name: string; email: string; password: string; phone: string; avatar?: string }) => ActionResult<User>;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "phone" | "address" | "avatar">>) => ActionResult<User>;
  updateManagerProfile: (patch: Partial<Manager>) => ActionResult<Manager>;
  createBooking: (input: {
    packageId: string;
    eventType: string;
    eventDate: string;
    location: string;
    guestCount: number;
    specialRequirements: string;
  }) => ActionResult<Booking>;
  cancelBooking: (bookingId: string) => ActionResult<Booking>;
  decideBooking: (bookingId: string, decision: "confirmed" | "rejected") => ActionResult<Booking>;
  advanceEventStage: (bookingId: string) => ActionResult<Booking>;
  payBooking: (bookingId: string, method: PaymentMethod, simulateFailure?: boolean, cardLast4?: string) => ActionResult<Transaction>;
  savePackage: (input: PackageInput, managerId?: string) => ActionResult<CateringPackage>;
  deletePackage: (packageId: string) => ActionResult<{ archived: boolean }>;
  setPackageVisibility: (packageId: string, status: PackageStatus) => ActionResult<CateringPackage>;
  saveCategory: (input: { id?: string; name: string; description: string; image: string; icon: Category["icon"] }) => ActionResult<Category>;
  deleteCategory: (categoryId: string) => ActionResult;
  addManager: (input: { name: string; email: string; businessName: string; phone: string }) => ActionResult<Manager>;
  setManagerStatus: (managerId: string, status: "active" | "inactive") => ActionResult<Manager>;
  changeUserRole: (userId: string, role: Role) => ActionResult<User>;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadState(): StoreState {
  if (typeof window === "undefined") return createSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed.version === STORE_VERSION && Array.isArray(parsed.packages)) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt local demo state and reseed.
  }
  return createSeedState();
}

function persistState(state: StoreState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full with large uploaded images; the in-memory demo still works.
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);
  const { data: authSession, isPending: authPending } = useSession();
  const authUser = authSession?.user as AuthUser | undefined;

  // Keep action callbacks reading the most recently committed demo state.
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const loaded = loadState();
    // Persisted demo data can only be read after mount so the server render
    // and the first client render stay identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loaded);
    stateRef.current = loaded;
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) persistState(state);
  }, [state, hydrated]);

  // Keep the workspace identity aligned with the real Better Auth session.
  // The mock store only supplies seeded business data; it never signs users in.
  useEffect(() => {
    if (!hydrated || authPending) return;

    if (!authUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clears stale local identity once auth resolves
      setState((prev) => (prev.currentUserId === null ? prev : { ...prev, currentUserId: null }));
      return;
    }

    setState((prev) => {
      const existing = prev.users.find((user) => user.id === authUser.id || user.email.toLowerCase() === authUser.email.toLowerCase());
      const joinedAt = authUser.createdAt
        ? new Date(authUser.createdAt).toISOString()
        : existing?.joinedAt ?? isoDaysFromNow(0);
      const nextUser: User = {
        id: authUser.id,
        name: authUser.name,
        email: authUser.email,
        phone: authUser.phone || existing?.phone || "",
        address: existing?.address || "",
        avatar: authUser.image || existing?.avatar || "",
        role: resolveRole(authUser) || existing?.role || "customer",
        status: "active",
        joinedAt,
        managerId: existing?.managerId,
      };
      const unchanged =
        prev.currentUserId === nextUser.id &&
        existing &&
        existing.id === nextUser.id &&
        existing.name === nextUser.name &&
        existing.email === nextUser.email &&
        existing.phone === nextUser.phone &&
        existing.avatar === nextUser.avatar &&
        existing.role === nextUser.role &&
        existing.managerId === nextUser.managerId;
      if (unchanged) return prev;
      return {
        ...prev,
        users: existing ? prev.users.map((user) => (user.id === existing.id ? nextUser : user)) : [...prev.users, nextUser],
        currentUserId: nextUser.id,
      };
    });
  }, [hydrated, authPending, authUser]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );
  const currentManager = useMemo(
    () => (currentUser ? state.managers.find((m) => m.id === currentUser.managerId) ?? null : null),
    [state.managers, currentUser],
  );

  const login = useCallback((email: string, password: string): ActionResult<User> => {
    const normalized = email.trim().toLowerCase();
    const user = stateRef.current.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user) return { ok: false, error: "We couldn't find an account with that email address." };
    if (user.demoPassword !== password) return { ok: false, error: "That password doesn't look right. Please try again." };
    if (user.status === "inactive") return { ok: false, error: "This account has been deactivated. Please contact support." };
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    return { ok: true, data: user };
  }, []);

  const loginAs = useCallback((role: Role): ActionResult<User> => {
    const email =
      role === "admin" ? "admin@caterpro.demo" : role === "manager" ? "nusrat@saffronandsmoke.com" : "rafiq@caterpro.demo";
    return login(email, DEMO_PASSWORD);
  }, [login]);

  const register = useCallback(
    (input: { name: string; email: string; password: string; phone: string; avatar?: string }): ActionResult<User> => {
      const email = input.email.trim().toLowerCase();
      const name = input.name.trim();
      if (!name || !email || !input.phone.trim() || input.password.length < 8) {
        return { ok: false, error: "Please complete every required field with a valid password." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
      if (stateRef.current.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: "An account with this email already exists. Try signing in instead." };
      }
      const user: User = {
        id: uid("u"),
        name,
        email,
        phone: input.phone.trim(),
        address: "",
        avatar: input.avatar || "",
        role: "customer",
        status: "active",
        joinedAt: isoDaysFromNow(0),
        demoPassword: input.password,
      };
      setState((prev) => ({ ...prev, users: [...prev.users, user], currentUserId: user.id }));
      return { ok: true, data: user, message: "Welcome to CaterPro!" };
    },
    [],
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    // Clear the real Better Auth session as well as the local identity.
    void authClient.signOut().catch(() => undefined);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, "name" | "phone" | "address" | "avatar">>): ActionResult<User> => {
      const user = stateRef.current.users.find((u) => u.id === stateRef.current.currentUserId);
      if (!user) return { ok: false, error: "You need to be signed in." };
      const updated = { ...user, ...patch, name: patch.name?.trim() || user.name };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? updated : u)),
        managers: prev.managers.map((m) =>
          m.userId === user.id ? { ...m, name: updated.name, phone: updated.phone || m.phone, avatar: updated.avatar || m.avatar } : m,
        ),
      }));
      return { ok: true, data: updated };
    },
    [],
  );

  const updateManagerProfile = useCallback((patch: Partial<Manager>): ActionResult<Manager> => {
    const current = stateRef.current;
    const managerId = current.users.find((u) => u.id === current.currentUserId)?.managerId;
    const manager = current.managers.find((m) => m.id === managerId);
    if (!manager) return { ok: false, error: "Manager profile not found." };
    const updated: Manager = { ...manager, ...patch, id: manager.id, userId: manager.userId };
    setState((prev) => ({
      ...prev,
      managers: prev.managers.map((m) => (m.id === updated.id ? updated : m)),
      users: prev.users.map((u) =>
        u.id === updated.userId
          ? { ...u, name: updated.name, phone: updated.phone, address: updated.businessAddress, avatar: updated.avatar }
          : u,
      ),
    }));
    return { ok: true, data: updated, message: "Profile updated successfully." };
  }, []);

  const createBooking = useCallback<StoreContextValue["createBooking"]>((input) => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    if (!user) return { ok: false, error: "Please sign in as a customer to request a booking." };
    if (user.role !== "customer") return { ok: false, error: "Only customer accounts can submit booking requests." };
    const pkg = current.packages.find((p) => p.id === input.packageId);
    if (!pkg) return { ok: false, error: "This package is no longer available." };
    if (pkg.status !== "published") return { ok: false, error: "This package isn't currently accepting bookings." };
    const guestCount = Number(input.guestCount);
    if (!Number.isFinite(guestCount) || guestCount < pkg.minGuests) {
      return { ok: false, error: `This package requires at least ${pkg.minGuests} guests.` };
    }
    if (guestCount > pkg.maxGuests) {
      return { ok: false, error: `This package accepts a maximum of ${pkg.maxGuests} guests.` };
    }
    if (!input.eventDate || input.eventDate < isoDaysFromNow(0)) {
      return { ok: false, error: "Please choose an event date from today onwards." };
    }
    if (!input.location.trim() || !input.eventType.trim()) {
      return { ok: false, error: "Please add your event type and venue location." };
    }
    const year = new Date().getFullYear().toString().slice(-2);
    const month = String(new Date().getMonth() + 1).padStart(2, "0");
    let reference = "";
    do {
      reference = `CP-${year}${month}-${Math.floor(1000 + Math.random() * 8999)}`;
    } while (current.bookings.some((b) => b.reference === reference));
    const booking: Booking = {
      id: uid("bk"),
      reference,
      customerId: user.id,
      packageId: pkg.id,
      managerId: pkg.managerId,
      eventType: input.eventType.trim(),
      eventDate: input.eventDate,
      location: input.location.trim(),
      guestCount,
      specialRequirements: input.specialRequirements.trim(),
      pricePerPerson: pkg.pricePerPerson,
      totalAmount: pkg.pricePerPerson * guestCount,
      status: "pending",
      paymentStatus: "unpaid",
      createdAt: isoDaysFromNow(0),
      updatedAt: isoDaysFromNow(0),
    };
    setState((prev) => ({ ...prev, bookings: [booking, ...prev.bookings] }));
    return { ok: true, data: booking, message: "Booking request sent to the caterer." };
  }, []);

  const cancelBooking = useCallback((bookingId: string): ActionResult<Booking> => {
    const current = stateRef.current;
    const booking = current.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: "Booking not found." };
    if (booking.customerId !== current.currentUserId) return { ok: false, error: "You can only cancel your own booking." };
    if (booking.status !== "pending") return { ok: false, error: "Only pending requests can be cancelled." };
    const updated: Booking = { ...booking, status: "cancelled", updatedAt: isoDaysFromNow(0) };
    setState((prev) => ({ ...prev, bookings: prev.bookings.map((b) => (b.id === bookingId ? updated : b)) }));
    return { ok: true, data: updated, message: "Booking request cancelled." };
  }, []);

  const decideBooking = useCallback((bookingId: string, decision: "confirmed" | "rejected"): ActionResult<Booking> => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    const booking = current.bookings.find((b) => b.id === bookingId);
    if (!user || user.role !== "manager" || !user.managerId) return { ok: false, error: "Only catering managers can review requests." };
    if (!booking || booking.managerId !== user.managerId) return { ok: false, error: "Booking not found for your kitchen." };
    if (booking.status !== "pending") return { ok: false, error: "This request has already been reviewed." };
    const updated: Booking = { ...booking, status: decision, updatedAt: isoDaysFromNow(0) };
    setState((prev) => ({ ...prev, bookings: prev.bookings.map((b) => (b.id === bookingId ? updated : b)) }));
    return {
      ok: true,
      data: updated,
      message: decision === "confirmed" ? "Booking accepted and added to your events." : "Booking request rejected.",
    };
  }, []);

  const advanceEventStage = useCallback((bookingId: string): ActionResult<Booking> => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    const booking = current.bookings.find((b) => b.id === bookingId);
    if (!user || user.role !== "manager" || !user.managerId) return { ok: false, error: "Only catering managers can update events." };
    if (!booking || booking.managerId !== user.managerId) return { ok: false, error: "Event not found for your kitchen." };
    const next = nextEventStatus(booking.status);
    if (!next) return { ok: false, error: "This event can no longer be advanced." };
    const updated: Booking = { ...booking, status: next, updatedAt: isoDaysFromNow(0) };
    setState((prev) => ({ ...prev, bookings: prev.bookings.map((b) => (b.id === bookingId ? updated : b)) }));
    const messages: Record<string, string> = {
      preparation: "Event moved to Preparation.",
      in_progress: "Event service is now In Progress.",
      completed: "Event marked Completed. The customer can now pay.",
    };
    return { ok: true, data: updated, message: messages[next] };
  }, []);

  const payBooking = useCallback(
    (bookingId: string, method: PaymentMethod, simulateFailure = false, cardLast4?: string): ActionResult<Transaction> => {
      const current = stateRef.current;
      const booking = current.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, error: "Booking not found." };
      if (booking.customerId !== current.currentUserId) return { ok: false, error: "You can only pay for your own booking." };
      if (booking.status !== "completed") return { ok: false, error: "Payment becomes available only after the event is completed." };
      if (booking.paymentStatus === "paid") return { ok: false, error: "This booking has already been paid." };
      if (current.transactions.some((t) => t.bookingId === bookingId && t.status === "successful")) {
        return { ok: false, error: "A successful payment already exists for this booking." };
      }
      const pkg = current.packages.find((p) => p.id === booking.packageId);
      const txnId = `CP-TXN-${Math.floor(10000 + Math.random() * 89999)}`;
      const txn: Transaction = {
        id: txnId,
        bookingId: booking.id,
        customerId: booking.customerId,
        managerId: booking.managerId,
        packageName: pkg?.title ?? "Catering package",
        amount: booking.totalAmount,
        method,
        date: isoDaysFromNow(0),
        status: simulateFailure ? "failed" : "successful",
        cardLast4: method === "Card" ? cardLast4 || "4242" : undefined,
        note: simulateFailure ? "Payment was declined by the issuing bank. No amount was captured." : "Full payment received after event completion.",
      };
      setState((prev) => ({
        ...prev,
        transactions: [txn, ...prev.transactions],
        bookings: prev.bookings.map((b) =>
          b.id === booking.id
            ? {
                ...b,
                paymentStatus: simulateFailure ? ("failed" as const) : ("paid" as const),
                transactionId: simulateFailure ? b.transactionId : txnId,
                updatedAt: isoDaysFromNow(0),
              }
            : b,
        ),
      }));
      if (simulateFailure) return { ok: false, error: `Payment failed (ref ${txnId}). No amount was captured — you can try again.` };
      return { ok: true, data: txn, message: "Payment successful. Your receipt is ready." };
    },
    [],
  );

  const savePackage = useCallback((input: PackageInput, managerIdOverride?: string): ActionResult<CateringPackage> => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    if (!user) return { ok: false, error: "You need to be signed in." };
    const managerId = managerIdOverride || user.managerId;
    if (!managerId || (user.role !== "manager" && user.role !== "admin")) {
      return { ok: false, error: "Only catering managers or admins can save packages." };
    }
    const title = input.title.trim();
    if (title.length < 4) return { ok: false, error: "Package name must be at least 4 characters." };
    if (!input.description.trim() || input.description.trim().length < 20) {
      return { ok: false, error: "Please write a description of at least 20 characters." };
    }
    if (!current.categories.some((c) => c.id === input.categoryId)) return { ok: false, error: "Please select a category." };
    if (!Number.isFinite(input.pricePerPerson) || input.pricePerPerson < 100) {
      return { ok: false, error: "Price per person must be at least ৳100." };
    }
    if (!Number.isFinite(input.minGuests) || input.minGuests < 1) return { ok: false, error: "Minimum guests must be at least 1." };
    if (!input.image) return { ok: false, error: "Please add a cover image for the package." };
    const validMenu = input.menu.filter((m) => m.name.trim());
    if (validMenu.length === 0) return { ok: false, error: "Add at least one menu item to the package." };

    const existing = input.id ? current.packages.find((p) => p.id === input.id) : undefined;
    if (existing && user.role === "manager" && existing.managerId !== managerId) {
      return { ok: false, error: "You can only edit your own packages." };
    }
    const category = current.categories.find((c) => c.id === input.categoryId)!;
    let saved: CateringPackage;
    if (existing) {
      saved = {
        ...existing,
        title,
        description: input.description.trim(),
        categoryId: input.categoryId,
        managerId: input.managerId || existing.managerId,
        image: input.image,
        gallery: input.gallery?.length ? input.gallery : [input.image, ...existing.gallery.slice(1)],
        pricePerPerson: Math.round(input.pricePerPerson),
        minGuests: Math.round(input.minGuests),
        maxGuests: input.maxGuests && input.maxGuests > 0 ? Math.round(input.maxGuests) : Math.max(existing.maxGuests, Math.round(input.minGuests)),
        status: input.status || existing.status,
        additionalInfo: input.additionalInfo.filter((a) => a.trim()),
        menu: validMenu.map((m) => ({ ...m, name: m.name.trim(), id: m.id || uid("menu") })),
        location: input.location?.trim() || existing.location,
        tags: input.tags?.length ? input.tags.filter(Boolean) : [category.name, "Freshly prepared"],
      };
    } else {
      saved = {
        id: uid("pkg"),
        title,
        description: input.description.trim(),
        categoryId: input.categoryId,
        managerId,
        image: input.image,
        gallery: input.gallery?.length ? input.gallery : [input.image],
        pricePerPerson: Math.round(input.pricePerPerson),
        minGuests: Math.round(input.minGuests),
        maxGuests: input.maxGuests && input.maxGuests > 0 ? Math.round(input.maxGuests) : Math.max(200, Math.round(input.minGuests)),
        status: input.status || "published",
        featured: false,
        additionalInfo: input.additionalInfo.filter((a) => a.trim()),
        menu: validMenu.map((m) => ({ ...m, name: m.name.trim(), id: m.id || uid("menu") })),
        rating: 0,
        reviewCount: 0,
        location: input.location?.trim() || "Dhaka, Bangladesh",
        tags: input.tags?.length ? input.tags.filter(Boolean) : [category.name, "Freshly prepared"],
        createdAt: isoDaysFromNow(0),
      };
    }
    setState((prev) => ({
      ...prev,
      packages: existing ? prev.packages.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev.packages],
    }));
    return { ok: true, data: saved, message: existing ? "Package updated successfully." : "Package created successfully." };
  }, []);

  const deletePackage = useCallback((packageId: string): ActionResult<{ archived: boolean }> => {
    const current = stateRef.current;
    const pkg = current.packages.find((p) => p.id === packageId);
    if (!pkg) return { ok: false, error: "Package not found." };
    const hasBookings = current.bookings.some((b) => b.packageId === packageId);
    if (hasBookings) {
      setState((prev) => ({
        ...prev,
        packages: prev.packages.map((p) => (p.id === packageId ? { ...p, status: "archived" as const } : p)),
      }));
      return {
        ok: true,
        data: { archived: true },
        message: "Package archived to keep historical bookings intact.",
      };
    }
    setState((prev) => ({ ...prev, packages: prev.packages.filter((p) => p.id !== packageId) }));
    return { ok: true, data: { archived: false }, message: "Package deleted." };
  }, []);

  const setPackageVisibility = useCallback((packageId: string, status: PackageStatus): ActionResult<CateringPackage> => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    const pkg = current.packages.find((p) => p.id === packageId);
    if (!pkg) return { ok: false, error: "Package not found." };
    if (!user || (user.role !== "admin" && !(user.role === "manager" && pkg.managerId === user.managerId))) {
      return { ok: false, error: "You don't have permission to change this package." };
    }
    const updated = { ...pkg, status };
    setState((prev) => ({ ...prev, packages: prev.packages.map((p) => (p.id === packageId ? updated : p)) }));
    return { ok: true, data: updated, message: `Package marked as ${status}.` };
  }, []);

  const saveCategory = useCallback<StoreContextValue["saveCategory"]>((input) => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    if (!user || user.role !== "admin") return { ok: false, error: "Only admins can manage categories." };
    const name = input.name.trim();
    if (name.length < 3) return { ok: false, error: "Category name must be at least 3 characters." };
    if (!input.description.trim()) return { ok: false, error: "Please add a short description." };
    if (current.categories.some((c) => c.name.toLowerCase() === name.toLowerCase() && c.id !== input.id)) {
      return { ok: false, error: "A category with this name already exists." };
    }
    const existing = input.id ? current.categories.find((c) => c.id === input.id) : undefined;
    if (input.id && !existing) return { ok: false, error: "Category not found." };
    let saved: Category;
    if (existing) {
      saved = { ...existing, name, description: input.description.trim(), image: input.image || existing.image, icon: input.icon };
    } else {
      saved = {
        id: uid("cat"),
        name,
        slug: slugify(name),
        description: input.description.trim(),
        image: input.image || "/images/packages/grand-buffet.jpg",
        icon: input.icon,
      };
    }
    setState((prev) => ({
      ...prev,
      categories: existing ? prev.categories.map((c) => (c.id === saved.id ? saved : c)) : [...prev.categories, saved],
    }));
    return { ok: true, data: saved, message: existing ? "Category updated." : "Category created." };
  }, []);

  const deleteCategory = useCallback((categoryId: string): ActionResult => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    if (!user || user.role !== "admin") return { ok: false, error: "Only admins can manage categories." };
    const count = current.packages.filter((p) => p.categoryId === categoryId).length;
    if (count > 0) return { ok: false, error: `This category still has ${count} package${count > 1 ? "s" : ""}. Move or remove them first.` };
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== categoryId) }));
    return { ok: true, message: "Category deleted." };
  }, []);

  const addManager = useCallback<StoreContextValue["addManager"]>((input) => {
    const current = stateRef.current;
    const user = current.users.find((u) => u.id === current.currentUserId);
    if (!user || user.role !== "admin") return { ok: false, error: "Only admins can authorize managers." };
    const email = input.email.trim().toLowerCase();
    if (!input.name.trim() || !input.businessName.trim() || !input.phone.trim()) {
      return { ok: false, error: "Please complete all fields." };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
    if (current.users.some((u) => u.email.toLowerCase() === email)) return { ok: false, error: "This email is already registered." };
    const managerId = uid("mgr");
    const userId = uid("u");
    const newManager: Manager = {
      id: managerId,
      userId,
      name: input.name.trim(),
      email,
      phone: input.phone.trim(),
      businessName: input.businessName.trim(),
      businessDescription: `${input.businessName.trim()} is a newly authorized catering partner on CaterPro.`,
      businessAddress: "Dhaka, Bangladesh",
      contactNumber: input.phone.trim(),
      avatar: "",
      businessImage: "/images/packages/grand-buffet.jpg",
      status: "active",
      joinedAt: isoDaysFromNow(0),
      rating: 0,
      reviewCount: 0,
      responseTime: "Within 2 hours",
      since: new Date().getFullYear().toString(),
    };
    const newUser: User = {
      id: userId,
      name: input.name.trim(),
      email,
      phone: input.phone.trim(),
      avatar: "",
      role: "manager",
      status: "active",
      joinedAt: isoDaysFromNow(0),
      managerId,
      demoPassword: DEMO_PASSWORD,
    };
    setState((prev) => ({
      ...prev,
      managers: [newManager, ...prev.managers],
      users: [...prev.users, newUser],
    }));
    return { ok: true, data: newManager, message: `${newManager.businessName} is now an authorized partner.` };
  }, []);

  const setManagerStatus = useCallback((managerId: string, status: "active" | "inactive"): ActionResult<Manager> => {
    const current = stateRef.current;
    const manager = current.managers.find((m) => m.id === managerId);
    if (!manager) return { ok: false, error: "Manager not found." };
    const updated = { ...manager, status };
    setState((prev) => ({
      ...prev,
      managers: prev.managers.map((m) => (m.id === managerId ? updated : m)),
      users: prev.users.map((u) => (u.id === manager.userId ? { ...u, status } : u)),
    }));
    return { ok: true, data: updated, message: `${manager.businessName} has been ${status === "active" ? "activated" : "deactivated"}.` };
  }, []);

  const changeUserRole = useCallback((userId: string, role: Role): ActionResult<User> => {
    const current = stateRef.current;
    const admin = current.users.find((u) => u.id === current.currentUserId);
    const target = current.users.find((u) => u.id === userId);
    if (!admin || admin.role !== "admin") return { ok: false, error: "Only admins can change user roles." };
    if (!target) return { ok: false, error: "User not found." };
    if (target.id === admin.id) return { ok: false, error: "You cannot change your own admin role." };
    let managerId = target.managerId;
    let managersNext = current.managers;
    if (role === "manager" && !managerId) {
      const newManager: Manager = {
        id: uid("mgr"),
        userId: target.id,
        name: target.name,
        email: target.email,
        phone: target.phone,
        businessName: `${target.name.split(" ")[0]}'s Kitchen`,
        businessDescription: "Newly promoted catering partner. Business profile awaiting completion.",
        businessAddress: target.address || "Dhaka, Bangladesh",
        contactNumber: target.phone,
        avatar: target.avatar || "",
        businessImage: "/images/packages/family-dinner.jpg",
        status: "active",
        joinedAt: isoDaysFromNow(0),
        rating: 0,
        reviewCount: 0,
        responseTime: "Within 2 hours",
        since: new Date().getFullYear().toString(),
      };
      managerId = newManager.id;
      managersNext = [newManager, ...current.managers];
    }
    if (target.role === "manager" && role !== "manager" && target.managerId) {
      managersNext = managersNext.map((m) => (m.id === target.managerId ? { ...m, status: "inactive" as const } : m));
    }
    if (role === "manager" && managerId) {
      managersNext = managersNext.map((m) => (m.id === managerId ? { ...m, status: "active" as const } : m));
    }
    const updated: User = { ...target, role, managerId: role === "manager" ? managerId : target.managerId, status: role === "manager" ? "active" : target.status };
    setState((prev) => ({
      ...prev,
      managers: managersNext,
      users: prev.users.map((u) => (u.id === userId ? updated : u)),
    }));
    return { ok: true, data: updated, message: `${target.name} is now ${role === "admin" ? "an Admin" : role === "manager" ? "a Catering Manager" : "a Customer"}.` };
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    persistState(fresh);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      hydrated,
      currentUser,
      currentManager,
      login,
      loginAs,
      register,
      logout,
      updateProfile,
      updateManagerProfile,
      createBooking,
      cancelBooking,
      decideBooking,
      advanceEventStage,
      payBooking,
      savePackage,
      deletePackage,
      setPackageVisibility,
      saveCategory,
      deleteCategory,
      addManager,
      setManagerStatus,
      changeUserRole,
      resetDemo,
    }),
    [
      state,
      hydrated,
      currentUser,
      currentManager,
      login,
      loginAs,
      register,
      logout,
      updateProfile,
      updateManagerProfile,
      createBooking,
      cancelBooking,
      decideBooking,
      advanceEventStage,
      payBooking,
      savePackage,
      deletePackage,
      setPackageVisibility,
      saveCategory,
      deleteCategory,
      addManager,
      setManagerStatus,
      changeUserRole,
      resetDemo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}

export { IMG };
