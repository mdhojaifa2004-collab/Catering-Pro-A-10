import Link from "next/link";
import { FeaturedPackages } from "@/components/public/FeaturedPackages";
import { PopularCategories } from "@/components/public/PopularCategories";
import { PublicShell } from "@/components/public/PublicShell";
import { StarRating } from "@/components/public/PackageCard";
import { PUBLIC_BTN, PUBLIC_STYLES, PUBLIC_WRAP } from "@/components/public/styles";
import { cn } from "@/lib/utils";

const HERO_STATS = [
  { value: "120+", label: "Verified caterers" },
  { value: "2,400", label: "Events served" },
  { value: "4.8", label: "Average rating" },
];

const STEPS = [
  {
    title: "Explore packages",
    copy: "Filter by category, price per person and minimum guests.",
  },
  {
    title: "Choose your menu",
    copy: "See every dish included in a package before you decide.",
  },
  {
    title: "Submit your booking",
    copy: "Send your event date, venue and guest count to the caterer.",
  },
  {
    title: "Enjoy your event",
    copy: "Pay securely once the caterer marks your event as completed.",
  },
];

const REASONS = [
  { title: "Verified catering partners", copy: "Every partner is reviewed and approved by our admin team." },
  { title: "Flexible packages", copy: "Menus built for weddings, offices, birthdays and family dinners." },
  { title: "Transparent pricing", copy: "Price per person is shown upfront. Total = price × guests." },
  { title: "Easy booking", copy: "One short form. Track every status update from your dashboard." },
  { title: "Secure payments", copy: "Pay only after your event is completed. No advance payment." },
];

const TESTIMONIALS = [
  {
    quote: "Our wedding for 300 guests ran smoothly. The menu matched the photos exactly.",
    name: "Nusrat Jahan",
    detail: "Wedding, Dhaka",
    initial: "N",
  },
  {
    quote: "Paying after the event gave us real peace of mind. Booking took five minutes.",
    name: "Rafiq Ahmed",
    detail: "Corporate lunch, Chattogram",
    initial: "R",
  },
  {
    quote: "Clear pricing and quick replies from the caterer. We booked again for Eid.",
    name: "Sadia Islam",
    detail: "Family gathering, Sylhet",
    initial: "S",
  },
];

export default function HomePage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="bg-[#FFF3DC] pb-[72px] pt-14 sm:pb-[88px] sm:pt-16">
        <div className={cn(PUBLIC_WRAP, "grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14")}>
          <div>
            <h1 className="mb-5 font-playfair text-[clamp(38px,5vw,60px)] leading-[1.1] tracking-[-0.01em] text-[#0F3B3A]">
              Exceptional Catering. Unforgettable Moments.
            </h1>
            <p className="mb-8 max-w-[480px] text-[17px] leading-relaxed text-[#46504d] sm:text-lg">
              Compare verified catering partners, pick a menu that fits your guest list, and book your event in
              minutes. You pay only after the food has been served.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/packages" className={PUBLIC_BTN.primary}>
                Explore Catering Services
              </Link>
              <Link href="/contact" className={PUBLIC_BTN.outline}>
                Become a Catering Partner
              </Link>
            </div>

            <dl className="mt-11 flex flex-wrap gap-x-9 gap-y-4 border-t border-[#eadfc6] pt-7">
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block font-playfair text-[28px] leading-none text-[#0F3B3A]">{stat.value}</span>
                    <span className="mt-1.5 block text-[13px] text-[#6B726F]">{stat.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid grid-cols-[1.2fr_1fr] grid-rows-[170px_150px] gap-3.5 sm:grid-rows-[230px_200px]">
            <div className="relative row-span-2 overflow-hidden rounded-[18px] bg-[#0F3B3A]">
              {/* eslint-disable-next-line @next/next/no-img-element -- local static asset from public/images */}
              <img
                src="/images/site/hero-main.jpg"
                alt="A lavish wedding catering spread served at a Dhaka celebration"
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3.5 top-3.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0F3B3A] shadow-sm">
                Wedding feast, Dhaka
              </span>
            </div>
            <div className="relative overflow-hidden rounded-[18px] bg-[#E9A23B]">
              {/* eslint-disable-next-line @next/next/no-img-element -- local static asset from public/images */}
              <img
                src="/images/site/chef-plating.jpg"
                alt="A CaterPro partner chef carefully plating a dish"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="relative overflow-hidden rounded-[18px] bg-[#6a3a28]">
              {/* eslint-disable-next-line @next/next/no-img-element -- local static asset from public/images */}
              <img
                src="/images/site/hero-food.jpg"
                alt="Signature dishes plated and ready to serve"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <FeaturedPackages />

      <PopularCategories />

      {/* How it works */}
      <section className="bg-white py-[60px] sm:py-[88px]">
        <div className={PUBLIC_WRAP}>
          <div className="mb-10">
            <h2 className={PUBLIC_STYLES.sectionHead}>How CaterPro works</h2>
            <p className={PUBLIC_STYLES.sectionCopy}>From first search to the last plate, in four steps.</p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {STEPS.map((step, index) => (
              <li key={step.title} className="lg:pr-6">
                <span className="mb-[18px] grid h-[46px] w-[46px] place-items-center rounded-full border border-[#E9A23B] bg-[#FFF3DC] font-playfair text-[20px] leading-none text-[#0F3B3A]">
                  {index + 1}
                </span>
                <h3 className="mb-1.5 font-playfair text-[21px] leading-tight text-[#0F3B3A]">{step.title}</h3>
                <p className="text-sm leading-relaxed text-[#6B726F]">{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why choose CaterPro */}
      <section className="bg-[#FFF3DC] py-[60px] sm:py-[88px]">
        <div className={cn(PUBLIC_WRAP, "grid items-start gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14")}>
          <div>
            <h2 className={cn(PUBLIC_STYLES.sectionHead, "mb-3.5")}>Why choose CaterPro?</h2>
            <p className="max-w-[380px] text-[15px] leading-relaxed text-[#5b625c]">
              Everything you need to book a caterer with confidence, without chasing quotes over phone calls.
            </p>
          </div>
          <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {REASONS.map((reason) => (
              <div key={reason.title} className="border-t-2 border-[#E9A23B] pt-3.5">
                <h3 className="mb-1 text-base font-semibold text-[#1C2321]">{reason.title}</h3>
                <p className="text-sm leading-relaxed text-[#5b625c]">{reason.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-[60px] sm:py-[88px]">
        <div className={PUBLIC_WRAP}>
          <div className="mb-10">
            <h2 className={PUBLIC_STYLES.sectionHead}>What our customers say</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure key={item.name} className="rounded-[14px] border border-[#E6E1D6] bg-white p-7">
                <StarRating rating={5} />
                <blockquote className="mb-5 mt-3 font-playfair text-[22px] leading-[1.4] text-[#0F3B3A]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="flex items-center gap-3 text-sm">
                  <span
                    aria-hidden="true"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E9A23B] font-semibold text-[#1C2321]"
                  >
                    {item.initial}
                  </span>
                  <span>
                    <span className="block font-medium text-[#1C2321]">{item.name}</span>
                    <span className="block text-[13px] text-[#6B726F]">{item.detail}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Partner CTA */}
      <section className="bg-white pb-[60px] pt-0 sm:pb-[88px]">
        <div className={PUBLIC_WRAP}>
          <div className="flex flex-col items-start justify-between gap-8 rounded-[18px] bg-[#0F3B3A] p-8 sm:p-12 lg:flex-row lg:items-center lg:p-16">
            <div>
              <h2 className="max-w-[520px] font-playfair text-[clamp(26px,3vw,36px)] leading-[1.2] text-white">
                Run a catering business? Reach more customers with CaterPro.
              </h2>
              <p className="mt-2.5 max-w-[480px] text-[15px] leading-relaxed text-white/70">
                List your packages, manage booking requests and track revenue from one dashboard.
              </p>
            </div>
            <Link href="/contact" className={cn(PUBLIC_BTN.accent, "shrink-0")}>
              Become a Catering Partner
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
