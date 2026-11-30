import type { Metadata } from "next";
import Link from "next/link";
import { getSiteData } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy Policy (GDPR)",
  description:
    "How Clodagh Beresford Dunne collects, protects, and manages personal data under the EU GDPR and Irish Data Protection Act 2018.",
};

export default function PrivacyPolicyPage() {
  const site = getSiteData();

  return (
    <div className="mx-auto max-w-4xl px-6 py-14 lg:px-10">
      <article className="rounded-sm border border-stone-300 bg-white/95 p-8 shadow-sm sm:p-12">
        <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
          Data Protection &amp; Privacy Notice
        </span>
        <h1 className="mt-2 text-4xl font-semibold text-stone-950 sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Last updated: 30 November 2026 • Version 2026-11
        </p>

        <div className="mt-8 space-y-8 text-base leading-relaxed text-stone-800">
          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              1. Data Controller
            </h2>
            <p>
              <strong>Clodagh Beresford Dunne</strong> (&ldquo;we&rdquo;,
              &ldquo;us&rdquo;, or &ldquo;our&rdquo;), based in Dungarvan, Co.
              Waterford, Ireland, is the Data Controller responsible for personal
              data collected via this website in accordance with the EU General
              Data Protection Regulation (GDPR) and the Irish Data Protection Act
              2018.
            </p>
            <p>
              For any data protection queries or rights requests, please email{" "}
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
              2. Personal Data We Collect &amp; Lawful Bases
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Enquiries &amp; Course Bookings (Contact Form)</strong>:
                Name, email address, optional telephone/WhatsApp number, and
                message details. Processed under{" "}
                <strong>Consent (GDPR Art. 6(1)(a))</strong> and{" "}
                <strong>Pre-contractual Steps (Art. 6(1)(b))</strong> to respond
                to your enquiry.
              </li>
              <li>
                <strong>Orders &amp; Workshop Registrations (Checkout)</strong>:
                Name, email address, optional telephone number, delivery postal
                address (for framed prints/broadsides), poem choices, and order
                references. Payment card details are processed directly by PayPal
                and are <em>never</em> stored on this website. Processed under{" "}
                <strong>Contractual Necessity (Art. 6(1)(b))</strong> and{" "}
                <strong>Legal Obligation (Art. 6(1)(c))</strong> for Irish
                accounting records.
              </li>
              <li>
                <strong>Optional Analytics &amp; Embedded Maps</strong>:
                Loaded strictly after your affirmative opt-in consent under{" "}
                <strong>Consent (Art. 6(1)(a))</strong>. See our{" "}
                <Link
                  href="/cookies"
                  className="font-semibold text-[#785a1e] underline hover:text-stone-950"
                >
                  Cookie Policy
                </Link>
                .
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              3. Service Providers &amp; International Transfers
            </h2>
            <p>
              We do not sell or rent your personal data. We share data solely
              with essential technical sub-processors operating under data
              processing agreements and EU Standard Contractual Clauses (SCCs)
              where applicable:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Convex</strong> — Encrypted cloud database storage for
                enquiries and order logs.
              </li>
              <li>
                <strong>PayPal (Europe) S.à r.l. et Cie, S.C.A.</strong> —
                Payment processing for online bookings and gift purchases.
              </li>
              <li>
                <strong>Resend</strong> — Transactional email delivery for
                enquiry and booking notifications.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              4. Data Retention
            </h2>
            <p>
              Archived website enquiries are retained for up to{" "}
              <strong>24 months</strong> and purged automatically thereafter.
              Order financial records are retained for <strong>6 years</strong>{" "}
              to comply with Irish Revenue statutory accounting requirements.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-stone-950">
              5. Your Rights Under GDPR
            </h2>
            <p>
              Under Irish and EU law, you have the right to request access to
              your personal data (Art. 15), rectification (Art. 16), erasure
              (&ldquo;Right to be Forgotten&rdquo;, Art. 17), restriction of
              processing (Art. 18), data portability in machine-readable format
              (Art. 20), and to withdraw consent at any time without penalty.
            </p>
            <p>
              To exercise any of these rights, contact{" "}
              <a
                href={`mailto:${site.email}`}
                className="font-semibold text-[#785a1e] underline hover:text-stone-950"
              >
                {site.email}
              </a>
              . You also have the right to lodge a complaint with the Irish{" "}
              <strong>Data Protection Commission (DPC)</strong> at{" "}
              <a
                href="https://www.dataprotection.ie"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#785a1e] underline hover:text-stone-950"
              >
                www.dataprotection.ie
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
