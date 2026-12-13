import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// /robots.txt (FR-06, TC-05): search engines may visit the whole site and
// are pointed to the sitemap. Nothing is listed as off-limits on purpose:
// anyone can read this file, so listing the portal or the private login
// address would advertise them. Search engines get "page not found" at
// /admin, and the login page tells them not to index it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
