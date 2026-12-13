import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// /sitemap.xml (FR-06, TC-05). The public website is a single page with
// sections (Services, About, Reviews, Contact), so it lists the homepage.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl()}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
