import type { MetadataRoute } from "next";
import { indexingAllowed } from "@/config/site";

/**
 * Search engines stay out until ALLOW_INDEXING=1 is set on the live site (see .env.example),
 * so a preview with sample content never turns up in search results. The account and inbox
 * pages are kept out either way.
 */
export default function robots(): MetadataRoute.Robots {
  return indexingAllowed
    ? { rules: { userAgent: "*", allow: "/", disallow: ["/account", "/inbox", "/api/"] } }
    : { rules: { userAgent: "*", disallow: "/" } };
}
