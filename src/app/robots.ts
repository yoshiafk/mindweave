import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/pricing", "/login", "/register"],
      disallow: ["/api/", "/journal", "/stories", "/insights", "/settings", "/admin", "/onboarding"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
