import type { NextConfig } from "next";
import poemsData from "./src/data/poems.json";
import legacyRedirects from "./src/data/legacy-redirects.json";

/**
 * `npm run build:static` sets NEXT_PUBLIC_STATIC_EXPORT=1 to produce a plain
 * HTML/CSS/JS export (folder: `dist-static`) for ordinary web hosting.
 * The normal `npm run build` (Netlify / Node hosting) is unchanged.
 */
const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

const SECURITY_HEADERS = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.paypal.com https://www.sandbox.paypal.com https://www.clarity.ms https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.convex.cloud wss://*.convex.cloud https://*.paypal.com https://www.clarity.ms https://www.google-analytics.com",
      "frame-src 'self' https://www.paypal.com https://www.sandbox.paypal.com https://www.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://www.paypal.com https://www.sandbox.paypal.com",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
};

if (isStaticExport) {
  nextConfig.output = "export";
  nextConfig.trailingSlash = true; // /about/ -> about/index.html (works on any host)
  nextConfig.distDir = "dist-static";
} else {
  // Redirects and HTTP headers are handled natively by Next.js server / Netlify;
  // the static build writes equivalent rules into .htaccess (see scripts/build-static.mjs).
  nextConfig.headers = async () => [
    {
      source: "/(.*)",
      headers: SECURITY_HEADERS,
    },
  ];

  nextConfig.redirects = async () => {
    const poemRedirects = poemsData.map((poem) => ({
      source: `/${poem.slug}`,
      destination: `/poems/${poem.slug}`,
      permanent: true,
    }));

    return [
      ...legacyRedirects.map((r) => ({ ...r, permanent: true })),
      ...poemRedirects,
    ];
  };
}

export default nextConfig;
