import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsentBanner from "@/components/ConsentBanner";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clodaghberesford.ie";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Clodagh Beresford Dunne — Poet & Creative Writing Facilitator",
    template: "%s | Clodagh Beresford Dunne",
  },
  description:
    "Award-winning Irish poet Clodagh Beresford Dunne — winner of the Irish Book Awards Irish Poem of the Year ('Seven Sugar Cubes') and UK Clarissa Luard Emerging Writer Award. Published poems, courses, retreats, workshops, school visits, and signed limited editions.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "en_IE",
    siteName: "Clodagh Beresford Dunne Poet",
    title: "Clodagh Beresford Dunne — Poet & Creative Writing Facilitator",
    description:
      "Award-winning Irish poet based in Dungarvan, Co. Waterford. Read published poems, book courses & workshops, and order signed editions.",
    images: [
      {
        url: "/images/site/clodagh-portrait.jpg",
        alt: "Portrait of Irish poet Clodagh Beresford Dunne",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clodagh Beresford Dunne — Poet & Creative Writing Facilitator",
    description:
      "Award-winning Irish poet based in Dungarvan, Co. Waterford.",
    images: ["/images/site/clodagh-portrait.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IE" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-sm focus:bg-stone-950 focus:px-4 focus:py-2 focus:font-sans focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-hidden">
          {children}
        </main>
        <Footer />
        <ConsentBanner />
      </body>
    </html>
  );
}
