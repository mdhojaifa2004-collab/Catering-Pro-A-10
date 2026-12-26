"use client";

import { useId, useState, type FormEvent } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaXTwitter } from "react-icons/fa6";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PUBLIC_BTN, PUBLIC_STYLES, PUBLIC_WRAP } from "./styles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ERROR_INPUT = "border-[#C0392B] focus:border-[#C0392B] focus:ring-[#C0392B]/20";


const FAQS = [
  {
    question: "When do I pay for my booking?",
    answer:
      "You pay only after the caterer marks your event as Completed. There is no advance or partial payment.",
  },
  {
    question: "Can I cancel a booking request?",
    answer:
      "Yes, while the request is still Pending. Once the caterer confirms it, please contact support.",
  },
  {
    question: "How is the total amount calculated?",
    answer: "Total amount is the package price per person multiplied by your guest count.",
  },
  {
    question: "How can my catering business join?",
    answer:
      "Contact us with your business details. Our admin team reviews and authorizes new catering managers.",
  },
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
interface ContactErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

/** Public contact screen: validated message form, contact details and FAQ. */
export function ContactView() {
  const fieldId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sent, setSent] = useState(false);

  const clearError = (field: keyof ContactErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(false);

    const nextErrors: ContactErrors = {};
    if (!name.trim()) nextErrors.name = "Please enter your name.";
    if (!EMAIL_PATTERN.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!subject.trim()) nextErrors.subject = "Add a short subject.";
    if (!message.trim()) nextErrors.message = "Please write a message before sending.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Frontend-only for now: the message is not sent anywhere until the backend is connected.
    setSent(true);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    toast.success("Message sent. We will reply within one business day.");
  };

  return (
    <>
      {/* Page head */}
      <section className="bg-[#FFF3DC] py-14 sm:py-16">
        <div className={PUBLIC_WRAP}>
          <h1 className="mb-3.5 font-playfair text-[clamp(32px,4.4vw,52px)] leading-[1.1] text-[#0F3B3A]">
            Questions about a booking? Talk to us.
          </h1>
          <p className="max-w-[560px] text-[17px] leading-relaxed text-[#46504d]">
            Our team replies within one business day.
          </p>
        </div>
      </section>

      <div className={PUBLIC_WRAP}>
        <div className="grid items-start gap-10 pb-6 pt-12 sm:pt-14 lg:grid-cols-[1.3fr_1fr]">
          {/* Message form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid gap-[18px] rounded-[18px] border border-[#E6E1D6] bg-white p-[22px] shadow-[0_2px_12px_rgba(15,59,58,0.06)] sm:grid-cols-2 sm:p-8"
          >
            <h2 className="font-playfair text-[26px] leading-tight text-[#0F3B3A] sm:col-span-2">Send a message</h2>

            <div>
              <label htmlFor={`${fieldId}-name`} className={PUBLIC_STYLES.label}>
                Name
              </label>
              <input
                id={`${fieldId}-name`}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
                placeholder="Your full name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${fieldId}-name-error` : undefined}
                className={cn(PUBLIC_STYLES.input, errors.name && ERROR_INPUT)}
              />
              {errors.name ? (
                <p id={`${fieldId}-name-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor={`${fieldId}-email`} className={PUBLIC_STYLES.label}>
                Email
              </label>
              <input
                id={`${fieldId}-email`}
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearError("email");
                }}
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${fieldId}-email-error` : undefined}
                className={cn(PUBLIC_STYLES.input, errors.email && ERROR_INPUT)}
              />
              {errors.email ? (
                <p id={`${fieldId}-email-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-subject`} className={PUBLIC_STYLES.label}>
                Subject
              </label>
              <input
                id={`${fieldId}-subject`}
                value={subject}
                onChange={(event) => {
                  setSubject(event.target.value);
                  clearError("subject");
                }}
                placeholder="What is this about?"
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? `${fieldId}-subject-error` : undefined}
                className={cn(PUBLIC_STYLES.input, errors.subject && ERROR_INPUT)}
              />
              {errors.subject ? (
                <p id={`${fieldId}-subject-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.subject}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-message`} className={PUBLIC_STYLES.label}>
                Message
              </label>
              <textarea
                id={`${fieldId}-message`}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  clearError("message");
                }}
                placeholder="Tell us how we can help"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? `${fieldId}-message-error` : undefined}
                className={cn(PUBLIC_STYLES.textarea, "min-h-[130px]", errors.message && ERROR_INPUT)}
              />
              {errors.message ? (
                <p id={`${fieldId}-message-error`} className={cn(PUBLIC_STYLES.errorText, "mt-1.5")}>
                  {errors.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <button type="submit" className={PUBLIC_BTN.primary}>
                Send message
              </button>
            </div>

            {sent ? (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-[10px] border border-[#E6E1D6] border-l-4 border-l-[#2E8B57] bg-white px-4 py-3 text-sm text-[#1C2321] shadow-[0_2px_12px_rgba(15,59,58,0.06)] sm:col-span-2"
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#2E8B57]" />
                <span>Message sent. We will reply within one business day.</span>
              </div>
            ) : null}
          </form>

          {/* Contact info */}
          <aside className="grid gap-3.5" aria-label="Contact information">
            <div className="flex items-start gap-3 rounded-[14px] border border-[#E6E1D6] bg-white px-[20px] py-[18px]">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#9a5f0a]" />
              <div>
                <p className="text-[13px] text-[#6B726F]">Business address</p>
                <p className="mt-0.5 text-[15px] text-[#1C2321]">House 12, Road 5, Banani, Dhaka 1213</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-[14px] border border-[#E6E1D6] bg-white px-[20px] py-[18px]">
              <Phone aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#9a5f0a]" />
              <div>
                <p className="text-[13px] text-[#6B726F]">Phone</p>
                <p className="mt-0.5 text-[15px] text-[#1C2321]">
                  <a href="tel:+8801700000000" className="transition hover:text-[#0F3B3A] hover:underline">
                    +880 1700-000000
                  </a>
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-[14px] border border-[#E6E1D6] bg-white px-[20px] py-[18px]">
              <Mail aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#9a5f0a]" />
              <div>
                <p className="text-[13px] text-[#6B726F]">Email</p>
                <p className="mt-0.5 text-[15px] text-[#1C2321]">
                  <a href="mailto:hello@caterpro.com" className="transition hover:text-[#0F3B3A] hover:underline">
                    hello@caterpro.com
                  </a>
                </p>
              </div>
            </div>
            <div className="rounded-[14px] border border-[#E6E1D6] bg-white px-[20px] py-[18px]">
              <p className="text-[13px] text-[#6B726F]">Follow us</p>
              <div className="mt-2 flex gap-2.5">
                {SOCIALS.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className="grid h-[38px] w-[38px] place-items-center rounded-full border border-[#E6E1D6] text-[#0F3B3A] transition hover:bg-[#E9A23B] hover:text-[#092726]"
                    >
                      <Icon size={16} />
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {/* FAQ */}
        <section className="max-w-[820px] pb-14 pt-10 sm:pb-[72px] sm:pt-14" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="mb-3 font-playfair text-[clamp(26px,3vw,30px)] leading-tight text-[#0F3B3A]">
            Frequently asked questions
          </h2>
          {FAQS.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="group border-b border-[#E6E1D6] py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-[#1C2321] [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <span aria-hidden="true" className="text-xl leading-none text-[#9a5f0a] group-open:hidden">
                  +
                </span>
                <span aria-hidden="true" className="hidden text-xl leading-none text-[#9a5f0a] group-open:inline">
                  –
                </span>
              </summary>
              <p className="mt-2.5 max-w-[70ch] text-[15px] leading-relaxed text-[#46504d]">{faq.answer}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  );
}
