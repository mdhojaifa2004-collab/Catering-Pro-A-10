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
import { authClient, useSession } from "./auth-client";
import { API_BASE_URL, apiRequest, getAuthToken } from "./api";

const EMPTY_STATE: StoreState = {
  version: 4,
  users: [],
  managers: [],
  categories: [],
  packages: [],
  bookings: [],
  transactions: [],
  currentUserId: null,
};

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string };

interface StoreContextValue {
  state: StoreState;
  hydrated: boolean;
  loadError: string | null;
  currentUser: User | null;
  currentManager: Manager | null;
  refreshWorkspace: () => Promise<void>;
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<User, "name" | "phone" | "address" | "avatar">>,
  ) => Promise<ActionResult<User>>;
  updateManagerProfile: (patch: Partial<Manager>) => Promise<ActionResult<Manager>>;
  createBooking: (input: {
    packageId: string;
    eventType: string;
    eventDate: string;
    location: string;
    guestCount: number;
    specialRequirements: string;
  }) => Promise<ActionResult<Booking>>;
  cancelBooking: (bookingId: string) => Promise<ActionResult<Booking>>;
  decideBooking: (bookingId: string, decision: "confirmed" | "rejected") => Promise<ActionResult<Booking>>;
  advanceEventStage: (bookingId: string) => Promise<ActionResult<Booking>>;
  payBooking: (
    bookingId: string,
    method: PaymentMethod,
  ) => Promise<ActionResult<{ gatewayUrl: string; transactionId: string }>>;
  savePackage: (input: PackageInput, managerId?: string) => Promise<ActionResult<CateringPackage>>;
  deletePackage: (packageId: string) => Promise<ActionResult<{ archived: boolean }>>;
  setPackageVisibility: (packageId: string, status: PackageStatus) => Promise<ActionResult<CateringPackage>>;
  saveCategory: (input: {
    id?: string;
    name: string;
    description: string;
    image: string;
    icon: Category["icon"];
  }) => Promise<ActionResult<Category>>;
  deleteCategory: (categoryId: string) => Promise<ActionResult>;
  setManagerStatus: (managerId: string, status: "active" | "inactive") => Promise<ActionResult<Manager>>;
  changeUserRole: (userId: string, role: Role) => Promise<ActionResult<User>>;
  uploadImage: (file: File) => Promise<ActionResult<{ url: string }>>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

/** Small helper that adds the standard "signed in" error for private actions. */
async function getTokenOrNull(): Promise<string | null> {
  return getAuthToken();
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const stateRef = useRef(state);
  const requestIdRef = useRef(0);
  const { data: authSession, isPending: authPending } = useSession();
  const authUserId = authSession?.user?.id ?? null;

  // Loads the role-aware workspace (public catalogue for guests, scoped data
  // for signed-in users) directly from the Express + MongoDB backend.
  const refreshWorkspace = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const token = await getAuthToken();
    const result = await apiRequest<{ state?: StoreState }>("/api/workspace", { token });
    if (requestId !== requestIdRef.current) return;

    if (!result.ok || !result.data?.state) {
      setLoadError(result.message || "Could not load workspace data.");
      setHydrated(true);
      return;
    }

    const nextState = result.data.state;
    stateRef.current = nextState;
    setState(nextState);
    setLoadError(null);
    setHydrated(true);
  }, []);

  // Refetch whenever the Better Auth session changes (sign in, sign out or switch user).
  useEffect(() => {
    if (authPending) return;
    // Loading external workspace data is the intended purpose of this effect;
    // state updates happen asynchronously after the API response arrives.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshWorkspace();
  }, [authPending, authUserId, refreshWorkspace]);

  const currentUser = useMemo(
    () => state.users.find((user) => user.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );
  const currentManager = useMemo(() => {
    if (!currentUser) return null;
    return (
      state.managers.find((manager) => manager.id === currentUser.managerId) ??
      state.managers.find(
        (manager) => manager.email.toLowerCase() === currentUser.email.toLowerCase(),
      ) ??
      null
    );
  }, [state.managers, currentUser]);

  const logout = useCallback(() => {
    void (async () => {
      try {
        await authClient.signOut();
      } catch {
        // The local workspace is refreshed below even if the request fails.
      }
      await refreshWorkspace();
    })();
  }, [refreshWorkspace]);

  const updateProfile = useCallback<StoreContextValue["updateProfile"]>(
    async (patch) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ user?: User }>("/api/profile", {
        method: "PATCH",
        token,
        body: patch,
      });
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      const updated =
        stateRef.current.users.find((user) => user.id === stateRef.current.currentUserId) ??
        result.data?.user;
      if (!updated) return { ok: false, error: "Profile was updated but could not be reloaded." };
      return { ok: true, data: updated, message: result.message };
    },
    [refreshWorkspace],
  );

  const updateManagerProfile = useCallback<StoreContextValue["updateManagerProfile"]>(
    async (patch) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ manager?: Manager }>("/api/manager/profile", {
        method: "PATCH",
        token,
        body: patch,
      });
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      const current = stateRef.current;
      const user = current.users.find((item) => item.id === current.currentUserId);
      const updated =
        current.managers.find((manager) => manager.id === user?.managerId) ??
        result.data?.manager;
      if (!updated) return { ok: false, error: "Manager profile was updated but could not be reloaded." };
      return { ok: true, data: updated, message: result.message };
    },
    [refreshWorkspace],
  );

  const createBooking = useCallback<StoreContextValue["createBooking"]>(
    async (input) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "Please sign in as a customer to request a booking." };

      const result = await apiRequest<{ booking?: Booking }>("/api/bookings", {
        method: "POST",
        token,
        body: input,
      });
      if (!result.ok) return { ok: false, error: result.message };
      if (!result.data?.booking) return { ok: false, error: "Booking was created but the response was incomplete." };

      await refreshWorkspace();
      return { ok: true, data: result.data.booking, message: result.message };
    },
    [refreshWorkspace],
  );

  const cancelBooking = useCallback<StoreContextValue["cancelBooking"]>(
    async (bookingId) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ booking?: Booking }>(`/api/bookings/${bookingId}/cancel`, {
        method: "PATCH",
        token,
      });
      if (!result.ok) return { ok: false, error: result.message };
      if (!result.data?.booking) return { ok: false, error: "Booking was updated but the response was incomplete." };

      await refreshWorkspace();
      return { ok: true, data: result.data.booking, message: result.message };
    },
    [refreshWorkspace],
  );

  const decideBooking = useCallback<StoreContextValue["decideBooking"]>(
    async (bookingId, decision) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ booking?: Booking }>(
        `/api/manager/bookings/${bookingId}/decision`,
        { method: "POST", token, body: { decision } },
      );
      if (!result.ok) return { ok: false, error: result.message };
      if (!result.data?.booking) return { ok: false, error: "Booking was updated but the response was incomplete." };

      await refreshWorkspace();
      return { ok: true, data: result.data.booking, message: result.message };
    },
    [refreshWorkspace],
  );

  const uploadImage = useCallback<StoreContextValue["uploadImage"]>(
    async (file) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const formData = new FormData();
      formData.append("image", file);

      try {
        const res = await fetch(`${API_BASE_URL}/api/upload`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.success || !data.url) {
          return { ok: false, error: data.message || "Image upload failed" };
        }

        return { ok: true, data: { url: data.url }, message: data.message };
      } catch {
        return {
          ok: false,
          error: "Could not reach the image upload service. Please check your connection and try again.",
        };
      }
    },
    [],
  );

  const advanceEventStage = useCallback<StoreContextValue["advanceEventStage"]>(
    async (bookingId) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ booking?: Booking }>(
        `/api/manager/bookings/${bookingId}/advance`,
        { method: "POST", token },
      );
      if (!result.ok) return { ok: false, error: result.message };
      if (!result.data?.booking) return { ok: false, error: "Event was updated but the response was incomplete." };

      await refreshWorkspace();
      return { ok: true, data: result.data.booking, message: result.message };
    },
    [refreshWorkspace],
  );

  const payBooking = useCallback<StoreContextValue["payBooking"]>(
    async (bookingId, method) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{
        success?: boolean;
        gatewayUrl: string;
        transactionId: string;
      }>(`/api/bookings/${bookingId}/pay`, {
        method: "POST",
        token,
        body: { method },
      });
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      if (result.data?.success === false) {
        return { ok: false, error: result.message || "Payment could not be completed." };
      }
      if (!result.data?.gatewayUrl || !result.data?.transactionId) {
        return { ok: false, error: "Payment response was incomplete." };
      }
      return {
        ok: true,
        data: { gatewayUrl: result.data.gatewayUrl, transactionId: result.data.transactionId },
        message: result.message
      };
    },
    [refreshWorkspace],
  );

  const savePackage = useCallback<StoreContextValue["savePackage"]>(
    async (input, managerIdOverride) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const body: Record<string, unknown> = { ...input };
      if (managerIdOverride) body.managerId = managerIdOverride;

      const endpoint = input.id ? `/api/packages/${input.id}` : "/api/packages";
      const method = input.id ? "PATCH" : "POST";
      const result = await apiRequest<{ package?: CateringPackage; success?: boolean }>(endpoint, {
        method,
        token,
        body,
      });
      if (!result.ok || result.data?.success === false) {
        return { ok: false, error: result.message || "Failed to save package." };
      }
      if (!result.data?.package) {
        return { ok: false, error: "Package was saved but the response was incomplete." };
      }

      await refreshWorkspace();
      return { ok: true, data: result.data.package, message: result.message };
    },
    [refreshWorkspace],
  );

  const deletePackage = useCallback<StoreContextValue["deletePackage"]>(
    async (packageId) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ archived?: boolean }>(`/api/packages/${packageId}`, {
        method: "DELETE",
        token,
      });
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      return { ok: true, data: { archived: Boolean(result.data?.archived) }, message: result.message };
    },
    [refreshWorkspace],
  );

  const setPackageVisibility = useCallback<StoreContextValue["setPackageVisibility"]>(
    async (packageId, status) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ package?: CateringPackage }>(`/api/packages/${packageId}`, {
        method: "PATCH",
        token,
        body: { status },
      });
      if (!result.ok) return { ok: false, error: result.message };
      if (!result.data?.package) return { ok: false, error: "Package was updated but the response was incomplete." };

      await refreshWorkspace();
      return { ok: true, data: result.data.package, message: `Package marked as ${status}.` };
    },
    [refreshWorkspace],
  );

  const saveCategory = useCallback<StoreContextValue["saveCategory"]>(
    async (input) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const endpoint = input.id ? `/api/categories/${input.id}` : "/api/categories";
      const method = input.id ? "PATCH" : "POST";
      const result = await apiRequest<{ category?: Category }>(endpoint, {
        method,
        token,
        body: {
          name: input.name,
          description: input.description,
          image: input.image,
          icon: input.icon,
        },
      });
      if (!result.ok) return { ok: false, error: result.message };
      if (!result.data?.category) return { ok: false, error: "Category was saved but the response was incomplete." };

      await refreshWorkspace();
      return { ok: true, data: result.data.category, message: result.message };
    },
    [refreshWorkspace],
  );

  const deleteCategory = useCallback<StoreContextValue["deleteCategory"]>(
    async (categoryId) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest(`/api/categories/${categoryId}`, { method: "DELETE", token });
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      return { ok: true, message: result.message };
    },
    [refreshWorkspace],
  );

  const setManagerStatus = useCallback<StoreContextValue["setManagerStatus"]>(
    async (managerId, status) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest(`/api/admin/managers/${managerId}/status`, {
        method: "PATCH",
        token,
        body: { status },
      });
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      const existing = stateRef.current.managers.find((manager) => manager.id === managerId);
      const updated: Manager | undefined = existing ? { ...existing, status } : undefined;
      if (!updated) return { ok: false, error: "Manager status changed but the profile could not be reloaded." };
      return {
        ok: true,
        data: updated,
        message: `${updated.businessName} has been ${status === "active" ? "activated" : "deactivated"}.`,
      };
    },
    [refreshWorkspace],
  );

  const changeUserRole = useCallback<StoreContextValue["changeUserRole"]>(
    async (userId, role) => {
      const token = await getTokenOrNull();
      if (!token) return { ok: false, error: "You need to be signed in." };

      const result = await apiRequest<{ user?: { name?: string; role?: Role } }>(
        `/api/admin/users/${userId}/role`,
        { method: "PATCH", token, body: { role } },
      );
      if (!result.ok) return { ok: false, error: result.message };

      await refreshWorkspace();
      const updated =
        stateRef.current.users.find((user) => user.id === userId) ??
        (result.data?.user ? ({ ...result.data.user, id: userId } as User) : undefined);
      if (!updated) return { ok: false, error: "Role changed but the user could not be reloaded." };
      return { ok: true, data: updated, message: result.message };
    },
    [refreshWorkspace],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      hydrated,
      loadError,
      currentUser,
      currentManager,
      refreshWorkspace,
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
      setManagerStatus,
      changeUserRole,
      uploadImage,
    }),
    [
      state,
      hydrated,
      loadError,
      currentUser,
      currentManager,
      refreshWorkspace,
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
      setManagerStatus,
      changeUserRole,
      uploadImage,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
