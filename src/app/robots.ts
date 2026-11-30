import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://clodaghberesford.ie";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/checkout/success"],
      },
      {
        // EU DSM Directive Article 4(3) Text and Data Mining (TDM) reservation
        userAgent: [
          "GPTBot",
          "CCBot",
          "Google-Extended",
          "ClaudeBot",
          "anthropic-ai",
          "Bytespider",
          "Applebot-Extended",
        ],
        disallow: ["/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
