"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PUBLIC_BTN } from "./styles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Footer newsletter signup (frontend-only until the backend is connected). */
export function FooterNewsletter() {
  const [email, setEmail] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      toast.error("Enter a valid email address to subscribe.");
      return;
    }
    toast.success("You're on the list! Seasonal menus and partner stories are on the way.");
    setEmail("");
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex gap-2" noValidate>
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email"
        aria-label="Email address"
        autoComplete="email"
        className="min-w-0 flex-1 rounded-[10px] border border-white/20 bg-white/10 px-3.5 py-[11px] text-sm text-white outline-none transition placeholder:text-white/45 focus:border-[#E9A23B]"
      />
      <button type="submit" className={cn(PUBLIC_BTN.accent, PUBLIC_BTN.sm, "shrink-0")}>
        Subscribe
      </button>
    </form>
  );
}
