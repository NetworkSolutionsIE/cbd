import type { Metadata } from "next";
import { getSiteData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Accessibility Statement",
  description:
    "Our commitment to WCAG 2.1 AA digital accessibility for all readers and workshop participants.",
};

export default function AccessibilityPage() {
  const site = getSiteData();

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 lg:px-10">
      <article className="rounded-sm border border-stone-300 bg-white/95 p-8 shadow-sm sm:p-12">
        <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
          Digital Inclusion
        </span>
        <h1 className="mt-2 text-4xl font-semibold text-stone-950 sm:text-5xl">
          Accessibility Statement
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Target Standard: Web Content Accessibility Guidelines (WCAG) 2.1 Level
          AA
        </p>

        <div className="mt-8 space-y-6 text-base leading-relaxed text-stone-800">
          <p>
            Clodagh Beresford Dunne is committed to ensuring that this website is
            accessible to all readers, students, and workshop participants,
            including people using screen readers, keyboard-only navigation, or
            assistive technologies.
          </p>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold text-stone-950">
              Measures Implemented
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Skip-to-content navigation link and semantic page landmarks.</li>
              <li>
                Keyboard-accessible navigation menus, dropdown controls, and{" "}
                <code>Escape</code> dismissal.
              </li>
              <li>
                Explicitly associated form labels, required field indicators,
                and live status/error announcements.
              </li>
              <li>
                High-contrast typography and support for operating system{" "}
                <code>prefers-reduced-motion</code> preferences.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-2xl font-semibold text-stone-950">
              Feedback &amp; Alternative Formats
            </h2>
            <p>
              If you encounter any accessibility barrier or require course
              materials or poems in an alternative format, please email{" "}
              <a
                href={`mailto:${site.email}`}
                className="font-semibold text-[#785a1e] underline hover:text-stone-950"
              >
                {site.email}
              </a>
              . We aim to respond within 5 working days.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
