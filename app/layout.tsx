import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/instrument-serif";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: {
    default: "CaterPro — Catering Marketplace",
    template: "%s · CaterPro",
  },
  description:
    "CaterPro connects customers with trusted catering managers, packages and event planning tools.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans">
        {/*
          The workspace store loads data asynchronously from the API after mount.
          Keeping it inside a Suspense boundary lets the static shell prerender cleanly.
        */}
        <Suspense fallback={<div className="min-h-screen bg-[#F3F5F9]" />}>
          <StoreProvider>
            {children}
            <Toaster
              position="top-right"
              richColors
              closeButton
              toastOptions={{ style: { fontFamily: "var(--font-sans)" } }}
            />
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
