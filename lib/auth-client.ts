"use client";

import { createAuthClient } from "better-auth/react";

/** The base URL of the auth server (optional if you're using the same domain). */
export const authClient = createAuthClient({
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
});

export const { signIn, signUp, useSession } = authClient;
