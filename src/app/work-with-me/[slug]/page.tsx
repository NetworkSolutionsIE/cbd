import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import {
  getOfferingCategories,
  getOfferingCategoryBySlug,
  featuredOfferingLinks,
} from "@/lib/content";
import OfferingBreakdown from "@/components/OfferingBreakdown";

export async function generateStaticParams() {
  return getOfferingCategories().map((cat) => ({
    slug: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getOfferingCategoryBySlug(slug);
  if (!category) {
    return { title: "Offerings Not Found" };
  }
  return {
    title: category.title,
    description: category.intro,
  };
}

export default async function OfferingCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allCategories = getOfferingCategories();
  const category = getOfferingCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://clodaghberesford.ie";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Work With Me",
            item: `${siteUrl}/work-with-me`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.title,
            item: `${siteUrl}/work-with-me/${category.slug}`,
          },
        ],
      },
      ...category.items.map((item) => ({
        "@type": "Course",
        name: item.title,
        description: item.longDescription,
        provider: {
          "@type": "Person",
          name: "Clodagh Beresford Dunne",
        },
      })),
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Breadcrumb & Category Switcher */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/work-with-me"
          className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-stone-700 hover:text-stone-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All ‘Work With Me’ Categories</span>
        </Link>

        <Link
          href="/buy-gifts/gift-tokens"
          className="font-sans text-xs font-semibold text-[#785a1e] underline underline-offset-4 hover:text-stone-950"
        >
          Looking to gift a place? Gift Tokens available →
        </Link>
      </div>

      {/* Category Switcher Tabs */}
      <div className="mb-12 flex flex-wrap gap-2 border-b border-stone-300 pb-6">
        {allCategories.map((cat) => {
          const active = cat.slug === category.slug;
          return (
            <Link
              key={cat.slug}
              href={`/work-with-me/${cat.slug}`}
              className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-wider transition ${
                active
                  ? "bg-stone-900 text-white shadow-xs"
                  : "border border-stone-300 bg-white/80 text-stone-700 hover:border-stone-700 hover:text-stone-950"
              }`}
            >
              {cat.title}
            </Link>
          );
        })}
        {featuredOfferingLinks.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-full border border-[#9a7b38] bg-[#fdfaf3] px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-wider text-[#785a1e] transition hover:bg-[#785a1e] hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </div>

      {/* Category Header */}
      <div className="mb-10 max-w-4xl">
        <div className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Work With Me</span>
        </div>
        <h1 className="mt-2 text-4xl font-semibold uppercase tracking-wide text-stone-950 sm:text-5xl">
          {category.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-700">
          {category.intro}
        </p>
      </div>

      {/* 4-Part Breakdown for Each Offering */}
      <div className="space-y-12">
        {category.items.map((item) => (
          <OfferingBreakdown key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
