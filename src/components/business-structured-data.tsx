import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getVisibleServices } from "@/lib/site-services";
import { siteUrl } from "@/lib/site-url";

// Business details for search engines, as schema.org structured data
// (JSON-LD; FR-06, TC-05). Nothing is shown on the page. It reads the same
// business information and services the owner edits in the portal, so it
// stays current. Empty fields (such as a phone number that isn't listed)
// are left out. There is no street address because the business travels to
// customers in its service area.
export default async function BusinessStructuredData() {
  await connection();

  const supabase = await createClient();
  const [{ data: info, error }, services] = await Promise.all([
    supabase
      .from("business_info")
      .select("name, tagline, phone, email, service_areas, instagram_url")
      .eq("id", 1)
      .maybeSingle(),
    getVisibleServices(),
  ]);

  if (error || !info) {
    if (error) console.error("Structured data business information loading failed:", error);
    return null;
  }

  const url = `${siteUrl()}/`;
  const areas = (info.service_areas ?? []).filter((area: string) => area?.trim());

  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${url}#business`,
    name: info.name || "Evelyn Rush Solutions",
    url,
    image: `${siteUrl()}/hero-background.webp`,
    ...(info.tagline && { slogan: info.tagline }),
    ...(info.phone?.trim() && { telephone: info.phone.trim() }),
    ...(info.email?.trim() && { email: info.email.trim() }),
    ...(areas.length > 0 && {
      areaServed: areas.map((area: string) => ({ "@type": "Place", name: area.trim() })),
    }),
    ...(info.instagram_url?.trim() && { sameAs: [info.instagram_url.trim()] }),
    ...(services &&
      services.length > 0 && {
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              ...(service.description && { description: service.description }),
            },
          })),
        },
      }),
  };

  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps text the owner typed from ending the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
