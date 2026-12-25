type Env = Record<string, string | undefined>;

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]", "0.0.0.0"]);
const LOCAL_AUTH_URL = "http://localhost:3000";
const LOCAL_API_URL = "http://localhost:5000";

// Public, non-secret production fallbacks. Environment variables and Vercel
// system variables take precedence; these only prevent a production deployment
// from silently falling back to localhost when configuration is missing or stale.
export const DEFAULT_PRODUCTION_FRONTEND_ORIGIN = "https://cater-pro-indol.vercel.app";
export const DEFAULT_PRODUCTION_API_URL = "https://cater-pro-server-ten.vercel.app";

/** Validates an http(s) URL and strips trailing slashes from its path. */
export function normalizeHttpUrl(value: string | undefined | null): string | null {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    const pathname = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${pathname === "/" ? "" : pathname}`;
  } catch {
    return null;
  }
}

/** Returns the canonical scheme + host + port origin for an http(s) URL. */
export function normalizeHttpOrigin(value: string | undefined | null): string | null {
  const normalized = normalizeHttpUrl(value);
  if (!normalized) return null;
  return new URL(normalized).origin;
}

export function isLoopbackOrigin(value: string | undefined | null): boolean {
  const origin = normalizeHttpOrigin(value);
  if (!origin) return false;
  const hostname = new URL(origin).hostname.toLowerCase();
  return LOCAL_HOSTNAMES.has(hostname);
}

function toHttpsOrigin(hostOrUrl: string | undefined | null): string | null {
  const raw = typeof hostOrUrl === "string" ? hostOrUrl.trim() : "";
  if (!raw) return null;
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const origin = normalizeHttpOrigin(candidate);
  return origin && origin.startsWith("https://") ? origin : null;
}

function isVercelDeployment(env: Env): boolean {
  return Boolean(env.VERCEL || env.VERCEL_ENV || env.VERCEL_URL || env.VERCEL_PROJECT_PRODUCTION_URL);
}

function resolveVercelOrigin(env: Env): string | null {
  const candidates =
    env.VERCEL_ENV === "production"
      ? [env.VERCEL_PROJECT_PRODUCTION_URL, env.VERCEL_URL, env.VERCEL_BRANCH_URL]
      : [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL];

  for (const candidate of candidates) {
    const origin = toHttpsOrigin(candidate);
    if (origin) return origin;
  }
  return null;
}

/**
 * Resolves the public origin Better Auth should advertise for OAuth callbacks,
 * cookies, and JWT issuer/audience. In a Vercel deployment a stale localhost
 * BETTER_AUTH_URL is ignored in favor of the deployment's real https origin.
 */
export function resolveBetterAuthBaseURL(env: Env = process.env): string {
  const configured = normalizeHttpOrigin(env.BETTER_AUTH_URL);
  const onVercel = isVercelDeployment(env);

  if (configured && !(onVercel && isLoopbackOrigin(configured))) return configured;

  if (onVercel) {
    if (env.VERCEL_ENV === "production") {
      return toHttpsOrigin(env.VERCEL_PROJECT_PRODUCTION_URL) ?? DEFAULT_PRODUCTION_FRONTEND_ORIGIN;
    }
    const vercelOrigin = resolveVercelOrigin(env);
    if (vercelOrigin) return vercelOrigin;
  }

  if (configured) return configured;
  if (env.NODE_ENV !== "production") return LOCAL_AUTH_URL;

  throw new Error(
    "BETTER_AUTH_URL is not configured. Set it to the public https origin of the deployed app.",
  );
}

/**
 * Exact origins allowed to call Better Auth endpoints. Never uses wildcards.
 * Includes the resolved app origin plus known Vercel hostnames and any
 * explicitly configured BETTER_AUTH_TRUSTED_ORIGINS entries.
 */
export function resolveTrustedOrigins(env: Env, baseURL: string): string[] {
  const origins = new Set<string>();
  const add = (value: string | null | undefined) => {
    const origin = normalizeHttpOrigin(value);
    if (origin) origins.add(origin);
  };

  add(baseURL);

  if (isVercelDeployment(env)) {
    add(toHttpsOrigin(env.VERCEL_URL));
    add(toHttpsOrigin(env.VERCEL_BRANCH_URL));
    add(toHttpsOrigin(env.VERCEL_PROJECT_PRODUCTION_URL));
  }

  if (env.BETTER_AUTH_TRUSTED_ORIGINS) {
    for (const value of env.BETTER_AUTH_TRUSTED_ORIGINS.split(",")) add(value);
  }

  if (isLoopbackOrigin(baseURL)) {
    add("http://localhost:3000");
    add("http://127.0.0.1:3000");
  }

  return [...origins];
}

/**
 * Resolves the Express API base URL. A localhost value is only honored for a
 * local page; production browsers never fall back to localhost.
 */
export function resolveApiBaseUrl(env: Env = process.env, browserOrigin?: string | null): string {
  const configured = normalizeHttpUrl(env.NEXT_PUBLIC_API_URL);
  const pageOrigin = normalizeHttpOrigin(browserOrigin);
  const localPage = pageOrigin ? isLoopbackOrigin(pageOrigin) : env.NODE_ENV !== "production";

  if (configured && (!isLoopbackOrigin(configured) || localPage)) return configured;
  if (localPage) return LOCAL_API_URL;
  return DEFAULT_PRODUCTION_API_URL;
}
