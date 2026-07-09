import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/settings", "/profile", "/favorites", "/history", "/watch-later"],
    },
    sitemap: `${env.APP_URL}/sitemap.xml`,
  };
}
