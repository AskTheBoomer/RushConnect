
import { Suspense } from "react";
import { connection } from "next/server";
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

          {/* Dynamic Business Contact Information */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9dd3cb]">
              Get in Touch
            </h2>

            <Suspense fallback={null}>
              <ContactDetails />
            </Suspense>
          </div>
        </div>

        {/* Copyright and Admin Portal */}
        <div className="mt-12 flex flex-col gap-5 border-t border-[#56535c] pt-7 text-xs text-[#b9b3c1] sm:flex-row sm:items-center sm:justify-between">
          <p>
            {"\u00A9"} 2026 Evelyn Rush Solutions. All rights reserved.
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

// Public contact information and service areas are retrieved
// dynamically from the business_info table.
async function ContactDetails() {
  await connection();

  const supabase = await createClient();

  const { data: info } = await supabase
    .from("business_info")
    .select("phone, email, instagram_url, service_areas")
    .eq("id", 1)
    .maybeSingle();

  if (!info) return null;

  const instagramHandle = info.instagram_url
    ? info.instagram_url
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/$/, "")
    : "";

  const serviceAreas = info.service_areas ?? [];

  return (
    <div className="mt-6 space-y-5 text-sm text-[#dedbe2]">
      {/* Phone */}
      {info.phone && (
        <p>
          <a
            href={`tel:${info.phone.replace(/[^\d+]/g, "")}`}
            className="transition-colors hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            {info.phone}
          </a>
        </p>
      )}

      {/* Email */}
      {info.email && (
        <p>
          <a
            href={`mailto:${info.email}`}
            className="break-words transition-colors hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            {info.email}
          </a>
        </p>
      )}

      {/* Instagram */}
      {instagramHandle && (
        <p>
          <a
            href={info.instagram_url!}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#9dd3cb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]"
          >
            @{instagramHandle}
          </a>
        </p>
      )}

      {/* Service Areas */}
      {serviceAreas.length > 0 && (
        <section aria-labelledby="footer-service-areas">
          <h3
            id="footer-service-areas"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9dd3cb]"
          >
            Service Areas
          </h3>

          <ul className="space-y-1">
            {serviceAreas.map((area: string) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
