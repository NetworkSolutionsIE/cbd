import type { MetadataRoute } from "next";
import {
  getPoems,
  getOfferingCategories,
  getGiftCategories,
} from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://clodaghberesford.ie";
  const now = new Date();

  const staticRoutes = [
    "",
    "/about",
    "/poems",
    "/work-with-me",
    "/buy-gifts",
    "/gallery",
    "/news-events",
    "/testimonials",
    "/contact",
    "/checkout",
    "/privacy-policy",
    "/terms",
    "/cookies",
    "/accessibility",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "" ? 1.0 : 0.8,
  }));

  const poemRoutes = getPoems().map((poem) => ({
    url: `${siteUrl}/poems/${poem.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const offeringRoutes = getOfferingCategories().map((cat) => ({
    url: `${siteUrl}/work-with-me/${cat.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const giftRoutes = getGiftCategories().map((cat) => ({
    url: `${siteUrl}/buy-gifts/${cat.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...poemRoutes, ...offeringRoutes, ...giftRoutes];
}
