import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_PRODUCTION_API_URL,
  DEFAULT_PRODUCTION_FRONTEND_ORIGIN,
  isLoopbackOrigin,
  normalizeHttpOrigin,
  normalizeHttpUrl,
  resolveApiBaseUrl,
  resolveBetterAuthBaseURL,
  resolveTrustedOrigins,
} from "../lib/deployment-urls.ts";

test("normalizeHttpUrl/origin validate http(s) URLs and strip trailing slashes", () => {
  assert.equal(normalizeHttpUrl(" https://example.com/ "), "https://example.com");
  assert.equal(normalizeHttpUrl("https://example.com/api/v1///"), "https://example.com/api/v1");
  assert.equal(normalizeHttpUrl("javascript:alert(1)"), null);
  assert.equal(normalizeHttpUrl("https://user:pass@example.com"), null);
  assert.equal(normalizeHttpOrigin("https://cater-pro-indol.vercel.app/api/auth/"), "https://cater-pro-indol.vercel.app");
  assert.equal(isLoopbackOrigin("http://localhost:3000"), true);
  assert.equal(isLoopbackOrigin("http://127.0.0.1:3000"), true);
  assert.equal(isLoopbackOrigin("https://cater-pro-indol.vercel.app"), false);
});

test("resolveBetterAuthBaseURL ignores stale localhost on Vercel production", () => {
  const prod = resolveBetterAuthBaseURL({
    VERCEL_ENV: "production",
    VERCEL_PROJECT_PRODUCTION_URL: "cater-pro-indol.vercel.app",
    VERCEL_URL: "cater-abc123-sami-1368.vercel.app",
    BETTER_AUTH_URL: "http://localhost:3000",
    NODE_ENV: "production",
  });
  assert.equal(prod, "https://cater-pro-indol.vercel.app");

  const fallback = resolveBetterAuthBaseURL({
    VERCEL_ENV: "production",
    BETTER_AUTH_URL: "http://localhost:3000",
    NODE_ENV: "production",
  });
  assert.equal(fallback, DEFAULT_PRODUCTION_FRONTEND_ORIGIN);
});

test("resolveBetterAuthBaseURL preserves valid explicit and preview deployment origins", () => {
  assert.equal(
    resolveBetterAuthBaseURL({
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "cater-pro-indol.vercel.app",
      BETTER_AUTH_URL: "https://auth.example.com/",
    }),
    "https://auth.example.com",
  );
  assert.equal(
    resolveBetterAuthBaseURL({
      VERCEL_ENV: "preview",
      VERCEL_URL: "cater-preview-123-sami-1368.vercel.app",
      BETTER_AUTH_URL: "http://localhost:3000",
    }),
    "https://cater-preview-123-sami-1368.vercel.app",
  );
  assert.equal(
    resolveBetterAuthBaseURL({ BETTER_AUTH_URL: "http://localhost:3000", NODE_ENV: "development" }),
    "http://localhost:3000",
  );
  assert.equal(resolveBetterAuthBaseURL({ NODE_ENV: "development" }), "http://localhost:3000");
  assert.throws(() => resolveBetterAuthBaseURL({ NODE_ENV: "production" }), /BETTER_AUTH_URL is not configured/);
});

test("resolveTrustedOrigins uses exact hosts and never a wildcard", () => {
  const origins = resolveTrustedOrigins(
    {
      VERCEL_ENV: "production",
      VERCEL_PROJECT_PRODUCTION_URL: "cater-pro-indol.vercel.app",
      VERCEL_URL: "cater-abc123-sami-1368.vercel.app",
      BETTER_AUTH_TRUSTED_ORIGINS: "https://www.example.com/, *, not-a-url ,https://example.com/path",
      NODE_ENV: "production",
    },
    "https://cater-pro-indol.vercel.app",
  );
  assert.equal(origins.includes("*"), false);
  assert.equal(origins.some((origin) => origin.includes("*")), false);
  assert.equal(origins.includes("https://cater-pro-indol.vercel.app"), true);
  assert.equal(origins.includes("https://cater-abc123-sami-1368.vercel.app"), true);
  assert.equal(origins.includes("https://www.example.com"), true);
  assert.equal(origins.includes("https://example.com"), true);
  assert.equal(origins.includes("http://localhost:3000"), false);

  const localOrigins = resolveTrustedOrigins({}, "http://localhost:3000");
  assert.equal(localOrigins.includes("http://localhost:3000"), true);
  assert.equal(localOrigins.includes("http://127.0.0.1:3000"), true);
});

test("resolveApiBaseUrl never sends production browsers to localhost", () => {
  assert.equal(
    resolveApiBaseUrl({ NODE_ENV: "production" }, "https://cater-pro-indol.vercel.app"),
    DEFAULT_PRODUCTION_API_URL,
  );
  assert.equal(
    resolveApiBaseUrl(
      { NODE_ENV: "production", NEXT_PUBLIC_API_URL: "http://localhost:5000" },
      "https://cater-pro-indol.vercel.app",
    ),
    DEFAULT_PRODUCTION_API_URL,
  );
  assert.equal(
    resolveApiBaseUrl(
      { NODE_ENV: "production", NEXT_PUBLIC_API_URL: "https://cater-pro-server-ten.vercel.app/" },
      "https://cater-pro-indol.vercel.app",
    ),
    "https://cater-pro-server-ten.vercel.app",
  );
  assert.equal(
    resolveApiBaseUrl(
      { NODE_ENV: "production", NEXT_PUBLIC_API_URL: "https://api.example.com/v1/" },
      "https://cater-pro-indol.vercel.app",
    ),
    "https://api.example.com/v1",
  );
});

test("resolveApiBaseUrl keeps local development on localhost when appropriate", () => {
  assert.equal(
    resolveApiBaseUrl({ NODE_ENV: "development" }, "http://localhost:3000"),
    "http://localhost:5000",
  );
  assert.equal(
    resolveApiBaseUrl(
      { NODE_ENV: "development", NEXT_PUBLIC_API_URL: "http://localhost:5000/" },
      "http://localhost:3000",
    ),
    "http://localhost:5000",
  );
  assert.equal(
    resolveApiBaseUrl(
      { NODE_ENV: "development", NEXT_PUBLIC_API_URL: "https://cater-pro-server-ten.vercel.app" },
      "http://localhost:3000",
    ),
    "https://cater-pro-server-ten.vercel.app",
  );
});
