import type { Metadata } from "next";
import Link from "next/link";
import { getSiteData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms of Use, Sales, Copyright & AI Notice",
  description:
    "Terms of website use, online course and gift sales under the Irish Consumer Rights Act 2022, literary copyright, and EU AI Act & TDM notice.",
};

export default function TermsPage() {
  const site = getSiteData();

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 lg:px-10">
      <article className="rounded-sm border border-stone-300 bg-white/95 p-8 shadow-sm sm:p-12">
        <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
          Legal, Consumer Rights &amp; Copyright
        </span>
        <h1 className="mt-2 text-4xl font-semibold text-stone-950 sm:text-5xl">
          Terms of Use, Sales &amp; Copyright
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Last updated: 30 November 2026 • Governed by the laws of Ireland
        </p>

        <div className="mt-8 space-y-8 text-base leading-relaxed text-stone-800">
          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              1. Literary Copyright &amp; Permissions
            </h2>
            <p>
              All poems, prose texts, course handouts, and literary commentary
              published on this website are copyright &copy;{" "}
              {new Date().getFullYear()} <strong>Clodagh Beresford Dunne</strong>{" "}
              unless otherwise credited to original journal publishers (including{" "}
              <em>The Irish Times</em>, <em>Poetry Magazine</em>,{" "}
              <em>The Stinging Fly</em>, <em>Magma Poetry</em>, and others).
              Visual artworks featured on this website are copyright &copy;{" "}
              <strong>Bríd Kenneally</strong> and reproduced with permission.
            </p>
            <p>
              No poem, excerpt, artwork, or photograph may be reproduced,
              republished, or distributed commercially without prior written
              consent. For permissions or reading enquiries, contact{" "}
              <a
                href={`mailto:${site.email}`}
                className="font-semibold text-[#785a1e] underline hover:text-stone-950"
              >
                {site.email}
              </a>
              .
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              2. AI Transparency &amp; Text and Data Mining (TDM) Opt-Out
            </h2>
            <p>
              In accordance with the <strong>EU Artificial Intelligence Act</strong>
              , all literary works, teaching materials, and editorial copy on
              this website are 100% human-authored. No automated decision-making
              or AI profiling is applied to visitor enquiries, workshop
              applications, or orders.
            </p>
            <p>
              Pursuant to <strong>Article 4(3) of EU Directive 2019/790</strong>{" "}
              (Copyright in the Digital Single Market), Clodagh Beresford Dunne
              expressly reserves all rights regarding Text and Data Mining (TDM).
              Automated scraping, indexing, or ingestion of any poems, text, or
              artwork on this domain for training or fine-tuning artificial
              intelligence models is strictly prohibited.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              3. Terms of Sale &amp; Irish Consumer Rights Act 2022
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Pricing &amp; Currency</strong>: All prices are listed in
                Euro (EUR &euro;) and include standard packaging unless noted.
                Payments are processed securely via PayPal.
              </li>
              <li>
                <strong>Workshops, Courses &amp; Retreats (Dated Leisure Services)</strong>:
                Under Section 109 of the Irish Consumer Rights Act 2022 (and EU
                Consumer Rights Directive Art. 16(l)), bookings for specific
                scheduled workshop or retreat dates are exempt from the 14-day
                automatic cancellation right. If you cannot attend, please
                contact us at least 14 days in advance to discuss a transfer to a
                future date where space permits.
              </li>
              <li>
                <strong>Signed Limited Editions &amp; Bespoke Broadsides</strong>:
                Standard non-customised goods may be cancelled within 14 days of
                delivery in unused condition. Under statutory consumer exemptions
                for goods made to a consumer&rsquo;s specifications or clearly
                personalised (such as custom-requested poem prints or bespoke
                dedications), orders cannot be cancelled once signing/printing
                has commenced, save where faulty or damaged in transit.
              </li>
              <li>
                <strong>Gift Tokens</strong>: Valid for 5 years from issue in
                line with Irish Consumer Protection (Gift Vouchers) legislation.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              4. Governing Law
            </h2>
            <p>
              These terms are governed by and construed in accordance with the
              laws of Ireland. Any disputes shall be subject to the exclusive
              jurisdiction of the courts of Ireland, without prejudice to your
              mandatory consumer rights in your EU member state of residence. See
              also our{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-[#785a1e] underline hover:text-stone-950"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
