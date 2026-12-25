"use client";

import { authClient } from "./auth-client";
import { resolveApiBaseUrl } from "./deployment-urls";

/** Base URL of the CaterPro Express API (configurable through `.env`). */
export const API_BASE_URL = resolveApiBaseUrl(
  process.env,
  typeof window !== "undefined" ? window.location.origin : undefined,
);

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  message: string;
}

/** Reads the current Better Auth session token from the browser client. */
export async function getAuthToken(): Promise<string | null> {
  try {
    const session = await authClient.getSession();
    const token = (session?.data?.session as { token?: string } | undefined)?.token;
    if (token) return token;
  } catch {
    // Fall through to the localStorage fallback below.
  }
  if (typeof window !== "undefined") {
    try {
      return window.localStorage.getItem("better-auth.session_token");
    } catch {
      return null;
    }
  }
  return null;
}

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Bearer token for authenticated endpoints. Omit for public reads. */
  token?: string | null;
}

/**
 * Small fetch wrapper for the Express API.
 * It attaches the Bearer token, parses JSON safely and turns network errors
 * into friendly messages instead of exposing a raw "Failed to fetch".
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const { method = "GET", body, token } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });

    let data: T | null = null;
    const text = await response.text();
    if (text) {
      try {
        data = JSON.parse(text) as T;
      } catch {
        data = null;
      }
    }

    const payload = (data ?? {}) as { message?: string; error?: string };
    const message =
      payload.message ||
      payload.error ||
      (response.ok ? "Request completed." : `Request failed (${response.status}).`);

    return { ok: response.ok, status: response.status, data, message };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message:
        "Could not reach the CaterPro API. Please check your connection and make sure the backend server is running.",
    };
  }
}
