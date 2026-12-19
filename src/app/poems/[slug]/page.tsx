import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Gift } from "lucide-react";
import { getPoems, getPoemBySlug } from "@/lib/content";

export async function generateStaticParams() {
  return getPoems().map((poem) => ({
    slug: poem.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const poem = getPoemBySlug(slug);
  if (!poem) {
    return { title: "Poem Not Found" };
  }
  return {
    title: `${poem.title} — Poem`,
    description:
      poem.description ||
      `Read '${poem.title}' by Irish poet Clodagh Beresford Dunne.`,
    openGraph: {
      title: `${poem.title} | Clodagh Beresford Dunne`,
      description:
        poem.description ||
        `Read '${poem.title}' by Irish poet Clodagh Beresford Dunne.`,
      type: "article",
    },
  };
}

export default async function PoemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const poems = getPoems();
  const poem = getPoemBySlug(slug);

  if (!poem) {
    notFound();
  }

  const currentIndex = poems.findIndex((p) => p.id === poem.id);
  const prevPoem = currentIndex > 0 ? poems[currentIndex - 1] : null;
  const nextPoem =
    currentIndex < poems.length - 1 ? poems[currentIndex + 1] : null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clodaghberesford.ie";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: poem.title,
        author: {
          "@type": "Person",
          name: "Clodagh Beresford Dunne",
        },
        inLanguage: "en-IE",
        url: `${siteUrl}/poems/${poem.slug}`,
        description: poem.description,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Poems",
            item: `${siteUrl}/poems`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: poem.title,
            item: `${siteUrl}/poems/${poem.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Breadcrumb */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/poems"
          className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-stone-700 transition hover:text-stone-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All {poems.length} Poems</span>
        </Link>

        <Link
          href={`/contact?subject=${encodeURIComponent(
            `Framed Signed Edition / Broadside Enquiry: ${poem.title}`
          )}&offering=${encodeURIComponent(
            `Signed Print of '${poem.title}'`
          )}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-400 bg-white/80 px-4 py-1.5 font-sans text-xs font-semibold text-stone-800 transition hover:border-[#785a1e] hover:text-[#785a1e]"
        >
          <Gift className="h-3.5 w-3.5 text-[#785a1e]" aria-hidden="true" />
          <span>Order Signed Broadside or Framed Print of This Poem</span>
        </Link>
      </div>

      {/* Poem Title Header above the Manuscript Sheet */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-normal tracking-wide text-stone-950 sm:text-4xl">
          {poem.externalUrl ? (
            <a
              href={poem.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-stone-400 underline-offset-8 transition hover:text-[#785a1e] hover:decoration-[#785a1e]"
            >
              {poem.title}
            </a>
          ) : (
            poem.title
          )}
        </h1>
        {poem.subtitle && (
          <p className="mt-2 text-lg italic text-stone-700">{poem.subtitle}</p>
        )}
      </div>

      {/* MANUSCRIPT SHEET */}
      <article className="manuscript-sheet relative mx-auto max-w-3xl rounded-xs border border-stone-200 px-8 py-12 sm:py-16 sm:pr-14 sm:pl-20">
        {/* Subtle binder holes on the left margin */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 bottom-10 left-5 hidden flex-col justify-between sm:flex"
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="h-3.5 w-3.5 rounded-full bg-stone-300/75 shadow-inner"
            />
          ))}
        </div>

        {/* Visual Manuscript Title (marked aria-hidden to avoid duplicating the page <h1>) */}
        <div aria-hidden="true" className="mb-8 text-left">
          <p className="text-[22px] font-normal text-stone-950">{poem.title}</p>
          {poem.subtitle && (
            <p className="mt-1 text-base italic text-stone-700">
              {poem.subtitle}
            </p>
          )}
        </div>

        {/* Optional Epigraph */}
        {poem.epigraph && (
          <div className="mb-8 max-w-xl whitespace-pre-line text-left text-[17px] italic leading-relaxed text-stone-800">
            {poem.epigraph}
          </div>
        )}

        {/* Poem Body */}
        <div className="space-y-6 overflow-x-auto text-left text-[17.5px] leading-[1.65] text-stone-950">
          {poem.stanzas.map((stanza, sIdx) => (
            <div key={sIdx} className="space-y-0.5">
              {stanza.map((line, lIdx) => (
                <div
                  key={lIdx}
                  className={
                    poem.layout === "spatial"
                      ? "whitespace-pre font-serif"
                      : "whitespace-pre-wrap font-serif"
                  }
                  dangerouslySetInnerHTML={{ __html: line }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Optional Accompanying Illustration */}
        {poem.artworkImage && (
          <div className="mt-10 flex justify-center">
            <img
              src={poem.artworkImage}
              alt={poem.artworkAlt || `Illustration for ${poem.title}`}
              width={976}
              height={601}
              loading="lazy"
              decoding="async"
              className="h-auto w-full max-w-sm rounded-xs object-contain"
            />
          </div>
        )}

        {/* Author Copyright & Publication Footer */}
        <div className="mt-14 border-t border-stone-200/80 pt-6 text-left text-[15px] leading-relaxed text-stone-800">
          <p>Clodagh Beresford Dunne &copy;</p>
          {poem.publication &&
            poem.publication !== "Clodagh Beresford Dunne ©" && (
              <p className="mt-1">{poem.publication}</p>
            )}
          {poem.externalUrl && (
            <p className="mt-2">
              <a
                href={poem.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[#2b6288] underline underline-offset-4 hover:text-stone-950"
              >
                <span>View original publication</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </p>
          )}
        </div>
      </article>

      {/* Prev / Next Poem Navigation */}
      <div className="mx-auto mt-12 flex max-w-3xl items-center justify-between border-t border-stone-300 pt-6">
        {prevPoem ? (
          <Link
            href={`/poems/${prevPoem.slug}`}
            className="group flex items-center gap-2 text-left text-stone-800 hover:text-[#785a1e]"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            />
            <div>
              <span className="block font-sans text-[10px] uppercase tracking-widest text-stone-600">
                Previous Poem
              </span>
              <span className="text-lg italic">{prevPoem.title}</span>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextPoem ? (
          <Link
            href={`/poems/${nextPoem.slug}`}
            className="group flex items-center gap-2 text-right text-stone-800 hover:text-[#785a1e]"
          >
            <div>
              <span className="block font-sans text-[10px] uppercase tracking-widest text-stone-600">
                Next Poem
              </span>
              <span className="text-lg italic">{nextPoem.title}</span>
            </div>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
