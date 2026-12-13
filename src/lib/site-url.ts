// The website's official address, used for search engines and link previews
// (robots.txt, sitemap.xml, the canonical link and Open Graph tags; #104).
//
// 1. SITE_URL, if set in Vercel (Settings → Environment Variables).
// 2. Otherwise Vercel's production domain. Vercel picks the custom domain
//    once one is added, so this follows the move to the owner's domain.
// 3. Otherwise (running locally) http://localhost:3000.
export function siteUrl() {
  const configured = process.env.SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelDomain) return `https://${vercelDomain}`;

  return "http://localhost:3000";
}
