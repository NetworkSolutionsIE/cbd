import type { Metadata } from "next";
import { CookiePreferencesControl } from "@/components/ConsentBanner";

export const metadata: Metadata = {
  title: "Cookie Policy & Privacy Preferences",
  description:
    "Manage your cookie and third-party media preferences under EU ePrivacy and GDPR rules.",
};

export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14 lg:px-10">
      <article className="space-y-8 rounded-sm border border-stone-300 bg-white/95 p-8 shadow-sm sm:p-12">
        <div>
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
            ePrivacy &amp; Consent Management
          </span>
          <h1 className="mt-2 text-4xl font-semibold text-stone-950 sm:text-5xl">
            Cookie Policy &amp; Preferences
          </h1>
          <p className="mt-3 text-base leading-relaxed text-stone-700">
            In compliance with EU ePrivacy Regulations and Irish Data Protection
            Commission guidance, optional analytics and third-party embedded
            media are disabled until you actively choose to allow them. You can
            update or withdraw your consent below at any time.
          </p>
        </div>

        <CookiePreferencesControl />
      </article>
    </div>
  );
}
