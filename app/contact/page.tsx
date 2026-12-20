import type { Metadata } from "next";
import { ContactView } from "@/components/public/ContactView";
import { PublicShell } from "@/components/public/PublicShell";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a booking? Talk to the CaterPro team — we reply within one business day.",
};

export default function ContactPage() {
  return (
    <PublicShell>
      <ContactView />
    </PublicShell>
  );
}
