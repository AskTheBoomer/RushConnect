
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

const footerLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-[#36343b] text-white">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">

        {/* Main Footer Content */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">

          {/* Brand Information */}
          <div>
            <a
              href="#home"
              aria-label="Evelyn Rush Solutions home"
              className="inline-block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-4 focus-visible:ring-offset-[#36343b]"
            >
              <span className="block text-2xl font-bold tracking-tight">
                Evelyn Rush
              </span>

              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#a87bc7]">
                Solutions
              </span>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#dedbe2]">
              Personalized home services designed to bring
              comfort, care, and attention to detail to your space.
            </p>

            {/* Dynamic Business Contact Information */}
            <Suspense fallback={null}>
              <ContactDetails />
            </Suspense>
          </div>

          {/* Footer Navigation */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9dd3cb]">
              Explore
            </h2>

            <nav
              aria-label="Footer navigation"
              className="mt-6 grid grid-cols-2 gap-x-8 gap-y-5"
            >
              {footerLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="w-fit rounded-sm text-sm text-[#dedbe2] transition-colors duration-200 hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-4 focus-visible:ring-offset-[#36343b]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Business Hours */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9dd3cb]">
              Business Hours
            </h2>

            <div className="mt-6 space-y-5 text-sm">
              <div>
                <p className="font-medium text-white">
                  Monday – Friday
                </p>
                <p className="mt-1 text-[#dedbe2]">
                  10:00 AM – 4:00 PM
                </p>
              </div>

              <div>
                <p className="font-medium text-white">
                  Saturday – Sunday
                </p>
                <p className="mt-1 text-[#dedbe2]">
                  Closed
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright and Admin Portal */}
        <div className="mt-12 flex flex-col gap-5 border-t border-[#56535c] pt-7 text-xs text-[#b9b3c1] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Evelyn Rush Solutions. All rights reserved.
          </p>

          <a
            href="/login"
            className="w-fit rounded-sm font-medium text-[#a87bc7] transition-colors duration-200 hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-4 focus-visible:ring-offset-[#36343b]"
          >
            Admin Portal
          </a>
        </div>
      </div>
    </footer>
  );
}

// Phone, email, and Instagram come from business_info,
// allowing the owner to update contact information through the portal.
async function ContactDetails() {
  const supabase = await createClient();

  const { data: info } = await supabase
    .from("business_info")
    .select("phone, email, instagram_url")
    .eq("id", 1)
    .maybeSingle();

  if (!info) return null;

  const instagramHandle = info.instagram_url
    ? info.instagram_url
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/$/, "")
    : "";

  return (
    <ul className="mt-6 space-y-3 text-sm text-[#dedbe2]">
      {info.phone && (
        <li>
          <a
            href={`tel:${info.phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-3 rounded-sm transition-colors hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-[#9dd3cb]"
              aria-hidden="true"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72l.49 3.13a2 2 0 0 1-.57 2.11L7.76 10.24a16 16 0 0 0 6 6l1.28-1.28a2 2 0 0 1 2.11-.57l3.13.49A2 2 0 0 1 22 16.92z" />
            </svg>

            {info.phone}
          </a>
        </li>
      )}

      {info.email && (
        <li>
          <a
            href={`mailto:${info.email}`}
            className="flex items-center gap-3 rounded-sm transition-colors hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-[#9dd3cb]"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 6-10 7L2 6" />
            </svg>

            <span className="min-w-0 break-words">
              {info.email}
            </span>
          </a>
        </li>
      )}

      {instagramHandle && (
        <li>
          <a
            href={info.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-sm transition-colors hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-[#9dd3cb]"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
            </svg>

            <span className="min-w-0 break-words">
              @{instagramHandle}
            </span>
          </a>
        </li>
      )}
    </ul>
  );
}
