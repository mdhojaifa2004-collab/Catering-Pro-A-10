import Link from "next/link";
import { FooterNewsletter } from "./FooterNewsletter";
import { PublicLogo } from "./PublicLogo";
import { PUBLIC_WRAP } from "./styles";
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaXTwitter } from "react-icons/fa6";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];


const SERVICE_LINKS = [
  { label: "Wedding Catering", href: "/packages?category=wedding-catering" },
  { label: "Corporate Catering", href: "/packages?category=corporate-catering" },
  { label: "Birthday Catering", href: "/packages?category=birthday-catering" },
  { label: "Outdoor Events", href: "/packages?category=outdoor-catering" },
];

// 1. Social links
const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/mdhojaifa2004",
  linkedin: "https://www.linkedin.com/in/sami-hasan-hojaifa-020360367/",
  instagram: "https://www.instagram.com/hmsamihasan/",
  x: "https://x.com/your-username",
};

// 2. Social icons with links
const SOCIALS = [
  { name: "Facebook", url: SOCIAL_LINKS.facebook, icon: FaFacebookF },
  { name: "LinkedIn", url: SOCIAL_LINKS.linkedin, icon: FaLinkedinIn },
  { name: "Instagram", url: SOCIAL_LINKS.instagram, icon: FaInstagram },
  { name: "X", url: SOCIAL_LINKS.x, icon: FaXTwitter },
];

/** Public site footer with quick links, service categories, contact info and newsletter. */
export function PublicFooter() {
  return (
    <footer className="bg-[#092726] pb-7 pt-16 text-sm text-white/70">
      <div className={PUBLIC_WRAP}>
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1.4fr]">
          <div>
            <PublicLogo variant="light" />
            <p className="mt-3.5 max-w-[300px] leading-relaxed">
              A catering marketplace that connects customers with trusted professional caterers across Bangladesh.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {SOCIALS.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition hover:bg-[#E9A23B] hover:text-[#092726]"
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-3.5 text-[15px] font-semibold text-white">Quick links</h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-[#E9A23B]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-[15px] font-semibold text-white">Quick links</h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-[#E9A23B]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-[15px] font-semibold text-white">Services</h3>
            <ul className="space-y-2.5">
              {SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-[#E9A23B]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3.5 text-[15px] font-semibold text-white">Contact</h3>
            <p>House 12, Road 5, Banani, Dhaka</p>
            <p className="mt-1.5">
              <a href="tel:+8801407-628041" className="transition hover:text-[#E9A23B]">
                +880 1407-628041
              </a>
            </p>
            <p className="mt-1.5">
              <a href="mailto:mdhojaifa2004@gmail.com" className="transition hover:text-[#E9A23B]">
                mdhojaifa2004@gmail.com
              </a>
            </p>
            <FooterNewsletter />
          </div>
        </div>

        <div className="mt-11 flex flex-col justify-between gap-2 border-t border-white/10 pt-[22px] text-[13px] md:flex-row">
          <span>© 2026 CaterPro. All rights reserved.</span>
          <span>
            Privacy Policy &nbsp;·&nbsp; Terms of Service
          </span>
        </div>
      </div>
    </footer>
  );
}
