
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
    <footer className="bg-[#e9e4ef] text-[#1d1b22]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
        {/* Main Footer Content */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.1fr_0.6fr_1.8fr] lg:gap-12">
          {/* Brand Information */}
          <div>
            <a
              href="#home"
              aria-label="Evelyn Rush Solutions home"
              className="inline-block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-4 focus-visible:ring-offset-[#e9e4ef]"
            >
              <span className="block text-2xl font-bold tracking-tight">
                Evelyn Rush
              </span>

              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#70438f]">
                Solutions
              </span>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#3d3846]">
              Personalized home services designed to bring
              comfort, care, and attention to detail to your space.
            </p>
          </div>

          {/* Footer Navigation */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#326b63]">
              Explore
            </h2>

            <nav
              aria-label="Footer navigation"
              className="mt-6 flex flex-col gap-y-5"
            >
              {footerLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="w-fit rounded-sm text-sm text-[#3d3846] transition-colors duration-200 hover:text-[#5a3574] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-4 focus-visible:ring-offset-[#e9e4ef]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Dynamic Business Information */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#326b63] sm:text-center">
              Business Information
            </h2>

            <Suspense fallback={null}>
              <ContactDetails />
            </Suspense>
          </div>
        </div>

        {/* Copyright and Admin Portal */}
        <div className="mt-12 flex flex-col gap-5 border-t border-[#cfc6d9] pt-7 text-xs text-[#5f5a66] sm:flex-row sm:items-center sm:justify-between">
          <Suspense fallback={<p>Evelyn Rush Solutions. All rights reserved.</p>}>
            <Copyright />
          </Suspense>

          <a
            href="/login"
            className="w-fit rounded-sm font-medium text-[#70438f] transition-colors duration-200 hover:text-[#5a3574] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7] focus-visible:ring-offset-4 focus-visible:ring-offset-[#e9e4ef]"
          >
            Admin Portal
          </a>
        </div>
      </div>
    </footer>
  );
}

// Retrieve public business contact information, hours,
// service location, and service areas from Supabase.
async function ContactDetails() {
  await connection();

  const supabase = await createClient();

  const { data: info, error } = await supabase
    .from("business_info")
    .select(
      "phone, email, hours, service_location_note, instagram_url, service_areas",
    )
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("Footer business information loading failed:", error);
    return null;
  }

  if (!info) return null;

  const instagramHandle = info.instagram_url
    ? info.instagram_url
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/\/$/, "")
    : "";

  const serviceAreas = info.service_areas ?? [];

  return (
    <div className="mt-6 grid gap-x-8 gap-y-6 text-sm text-[#3d3846] sm:grid-cols-2">
      {/* Business Hours */}
      {info.hours && (
        <section aria-labelledby="footer-business-hours">
          <h3
            id="footer-business-hours"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#326b63]"
          >
            Business Hours
          </h3>

          <p className="leading-6">{info.hours}</p>
        </section>
      )}

      {/* Service Location */}
      {info.service_location_note && (
        <section aria-labelledby="footer-service-location">
          <h3
            id="footer-service-location"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#326b63]"
          >
            Where I Work
          </h3>

          <p className="leading-6">{info.service_location_note}</p>
        </section>
      )}

      {/* Phone, email, and Instagram as round icon links */}
      {(info.phone || info.email || instagramHandle) && (
        <section aria-labelledby="footer-connect">
          <h3
            id="footer-connect"
            className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#326b63]"
          >
            Connect
          </h3>

          <ul className="flex gap-3">
            {info.phone && (
              <li>
                <a
                  href={`tel:${info.phone.replace(/[^\d+]/g, "")}`}
                  aria-label={`Call ${info.phone}`}
                  title={info.phone}
                  className={iconLinkClass}
                >
                  <ContactIcon name="phone" />
                </a>
              </li>
            )}

            {info.email && (
              <li>
                <a
                  href={`mailto:${info.email}`}
                  aria-label={`Email ${info.email}`}
                  title={info.email}
                  className={iconLinkClass}
                >
                  <ContactIcon name="email" />
                </a>
              </li>
            )}

            {instagramHandle && (
              <li>
                <a
                  href={info.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram @${instagramHandle} (opens in a new tab)`}
                  title={`@${instagramHandle}`}
                  className={iconLinkClass}
                >
                  <ContactIcon name="instagram" />
                </a>
              </li>
            )}
          </ul>
        </section>
      )}
      {/* Service Areas */}
      {serviceAreas.length > 0 && (
        <section aria-labelledby="footer-service-areas">
          <h3
            id="footer-service-areas"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#326b63]"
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

const iconLinkClass =
  "flex h-10 w-10 items-center justify-center rounded-full border border-[#70438f]/30 text-[#3d3846] transition-colors hover:border-[#70438f] hover:text-[#70438f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a87bc7]";

// Simple line icons that match the footer's thin, light style.
function ContactIcon({ name }: { name: "phone" | "email" | "instagram" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
    >
      {name === "phone" && (
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      )}

      {name === "email" && (
        <>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </>
      )}

      {name === "instagram" && (
        <>
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </>
      )}
    </svg>
  );
}

// The current year, read at request time so the notice never goes stale.
async function Copyright() {
  await connection();
  return (
    <p>
      {"\u00A9"} {new Date().getFullYear()} Evelyn Rush Solutions. All rights
      reserved.
    </p>
  );
}
