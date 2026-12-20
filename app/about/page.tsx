import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/public/PublicShell";
import { PUBLIC_BTN, PUBLIC_WRAP } from "@/components/public/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "CaterPro connects customers with professional caterers across Bangladesh — clear prices, verified partners and payment only after your event is completed.",
};

const MISSION_VISION = [
  {
    title: "Our mission",
    copy: "Help every host book reliable catering with no hidden costs and no guesswork.",
  },
  {
    title: "Our vision",
    copy: "A trusted marketplace where good caterers grow their business and every event is well served.",
  },
];

const BENEFITS = [
  { title: "Verified partners", copy: "Every caterer is approved by our admin team." },
  { title: "Clear pricing", copy: "Price per person is shown before you book." },
  { title: "Pay after the event", copy: "No advance payment. Pay when your event is completed." },
  { title: "Live booking status", copy: "Follow each booking from Pending to Completed." },
  { title: "Menus you can see", copy: "Every dish in a package is listed with photos." },
  { title: "Built for caterers", copy: "Partners manage packages, events and revenue in one place." },
];

const TEAM = [
  { name: "Tanvir Hasan", role: "Founder and CEO", image: "/images/people/tanvir.jpg" },
  { name: "Farhana Akter", role: "Head of Partnerships", image: "/images/people/mehjabin.jpg" },
  { name: "Imran Kabir", role: "Product Lead", image: "/images/people/arif.jpg" },
  { name: "Maliha Sultana", role: "Customer Success", image: "/images/people/sadia.jpg" },
];

const SECTION = "py-14 sm:py-[72px]";

export default function AboutPage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="bg-[#FFF3DC] py-14 sm:py-16">
        <div className={PUBLIC_WRAP}>
          <h1 className="mb-3.5 max-w-[720px] font-playfair text-[clamp(32px,4.4vw,52px)] leading-[1.1] text-[#0F3B3A]">
            We make catering easier to find, compare and trust.
          </h1>
          <p className="max-w-[560px] text-[17px] leading-relaxed text-[#46504d]">
            CaterPro connects customers with professional caterers across Bangladesh, with clear prices and a simple
            booking process.
          </p>
        </div>
      </section>

      {/* Why CaterPro exists */}
      <section className={SECTION}>
        <div className={cn(PUBLIC_WRAP, "grid items-center gap-12 lg:grid-cols-2")}>
          <div>
            <h2 className="mb-3.5 font-playfair text-[clamp(26px,3.2vw,36px)] leading-[1.15] text-[#0F3B3A]">
              Why CaterPro exists
            </h2>
            <p className="mb-3 max-w-[56ch] text-[15px] leading-relaxed text-[#46504d]">
              Booking a caterer used to mean phone calls, unclear quotes and paying before the food arrived.
            </p>
            <p className="max-w-[56ch] text-[15px] leading-relaxed text-[#46504d]">
              We built one place where partners list real packages with real prices, and customers pay only after the
              event is done.
            </p>
          </div>
          <div className="h-[240px] overflow-hidden rounded-[18px] bg-[#EFEAE0] sm:h-[300px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static asset from public/images */}
            <img
              src="/images/site/about-story.jpg"
              alt="A CaterPro partner kitchen team preparing dishes for an event"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="pb-14 sm:pb-[72px]">
        <div className={cn(PUBLIC_WRAP, "grid gap-6 md:grid-cols-2")}>
          {MISSION_VISION.map((item) => (
            <div key={item.title} className="rounded-[14px] border border-[#E6E1D6] bg-white p-7">
              <h2 className="mb-2 font-playfair text-[24px] leading-tight text-[#0F3B3A]">{item.title}</h2>
              <p className="text-[15px] leading-relaxed text-[#46504d]">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform benefits */}
      <section className={cn(SECTION, "bg-[#FBF8F2]")}>
        <div className={PUBLIC_WRAP}>
          <h2 className="font-playfair text-[clamp(26px,3.2vw,36px)] leading-[1.15] text-[#0F3B3A]">
            Platform benefits
          </h2>
          <div className="mt-7 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((benefit) => (
              <div key={benefit.title} className="border-t-2 border-[#E9A23B] pt-3.5">
                <h3 className="mb-1 text-base font-semibold text-[#1C2321]">{benefit.title}</h3>
                <p className="text-sm leading-relaxed text-[#5b625c]">{benefit.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className={SECTION}>
        <div className={PUBLIC_WRAP}>
          <h2 className="font-playfair text-[clamp(26px,3.2vw,36px)] leading-[1.15] text-[#0F3B3A]">Meet the team</h2>
          <ul className="mt-7 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {TEAM.map((member) => (
              <li key={member.name}>
                <div className="mb-2.5 h-[160px] overflow-hidden rounded-[14px] bg-[#EFEAE0] sm:h-[200px]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local static asset from public/images */}
                  <img src={member.image} alt={member.name} className="h-full w-full object-cover" />
                </div>
                <p className="font-semibold text-[#1C2321]">{member.name}</p>
                <p className="text-[13px] text-[#6B726F]">{member.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Partner CTA */}
      <section className="pb-14 sm:pb-[72px]">
        <div className={PUBLIC_WRAP}>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[18px] bg-[#0F3B3A] p-8 sm:p-12 lg:flex-row lg:items-center">
            <h2 className="max-w-[520px] font-playfair text-[clamp(24px,3vw,32px)] leading-[1.2] text-white">
              Run a catering business? Join CaterPro as a partner.
            </h2>
            <Link href="/contact" className={cn(PUBLIC_BTN.accent, "shrink-0")}>
              Become a Catering Partner
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
