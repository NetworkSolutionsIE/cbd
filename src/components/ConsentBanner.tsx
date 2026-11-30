"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { ShieldCheck, Cookie } from "lucide-react";

export interface ConsentState {
  necessary: true;
  analytics: boolean;
  media: boolean;
  updatedAt: string;
}

const STORAGE_KEY = "cbd_cookie_consent_v1";
export const CONSENT_EVENT = "cbd-consent-updated";
export const OPEN_PREFS_EVENT = "cbd-open-cookie-prefs";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

export function readStoredConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      media: Boolean(parsed.media),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveStoredConsent(analytics: boolean, media: boolean): ConsentState {
  const next: ConsentState = {
    necessary: true,
    analytics,
    media,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: next }));
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: analytics ? "granted" : "denied",
      });
    }
  }
  return next;
}

export function useConsent(): ConsentState | null {
  const [consent, setConsent] = useState<ConsentState | null>(null);

  useEffect(() => {
    setConsent(readStoredConsent());
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<ConsentState>).detail;
      setConsent(detail || readStoredConsent());
    };
    window.addEventListener(CONSENT_EVENT, handler);
    return () => window.removeEventListener(CONSENT_EVENT, handler);
  }, []);

  return consent;
}

export function CookiePreferencesControl() {
  const [analytics, setAnalytics] = useState(false);
  const [media, setMedia] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    const current = readStoredConsent();
    if (current) {
      setAnalytics(current.analytics);
      setMedia(current.media);
      setSavedAt(current.updatedAt);
    }
  }, []);

  const handleSave = () => {
    const updated = saveStoredConsent(analytics, media);
    setSavedAt(updated.updatedAt);
  };

  return (
    <div className="space-y-4 rounded-sm border border-stone-300 bg-white p-6 shadow-xs">
      <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-stone-950">
            Strictly Necessary Cookies &amp; Storage
          </h2>
          <p className="mt-1 text-sm text-stone-700">
            Required for secure PayPal checkout navigation, admin session
            authentication, and remembering your privacy preferences. Always
            active.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-stone-900 px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-wider text-white">
          Always On
        </span>
      </div>

      <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <label
            htmlFor="pref-analytics"
            className="block text-xl font-semibold text-stone-950"
          >
            Optional Analytics (Microsoft Clarity &amp; Google Analytics)
          </label>
          <p className="mt-1 text-sm text-stone-700">
            Helps us understand readership patterns and improve usability without
            selling personal data. Disabled by default unless you opt in.
          </p>
        </div>
        <input
          id="pref-analytics"
          type="checkbox"
          checked={analytics}
          onChange={(e) => setAnalytics(e.target.checked)}
          className="mt-1.5 h-5 w-5 shrink-0 accent-[#785a1e]"
        />
      </div>

      <div className="flex items-start justify-between gap-4 pb-2">
        <div>
          <label
            htmlFor="pref-media"
            className="block text-xl font-semibold text-stone-950"
          >
            Optional Third-Party Maps (Google Maps)
          </label>
          <p className="mt-1 text-sm text-stone-700">
            Allows interactive embedded maps on the Contact page. Loading Google
            Maps transfers your IP address to Google and may set Google cookies.
          </p>
        </div>
        <input
          id="pref-media"
          type="checkbox"
          checked={media}
          onChange={(e) => setMedia(e.target.checked)}
          className="mt-1.5 h-5 w-5 shrink-0 accent-[#785a1e]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-full bg-stone-950 px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#785a1e]"
          >
            Save Preferences
          </button>
          <button
            type="button"
            onClick={() => {
              setAnalytics(false);
              setMedia(false);
              const updated = saveStoredConsent(false, false);
              setSavedAt(updated.updatedAt);
            }}
            className="rounded-full border border-stone-300 bg-white px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest text-stone-800 transition hover:border-stone-900"
          >
            Essential Only
          </button>
        </div>
        {savedAt && (
          <p role="status" aria-live="polite" className="text-xs text-emerald-800">
            Preferences saved ({new Date(savedAt).toLocaleString("en-IE")}).
          </p>
        )}
      </div>
    </div>
  );
}

export function CookieSettingsTrigger() {
  return (
    <button
      type="button"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(OPEN_PREFS_EVENT));
      }}
      className="hover:text-stone-950 hover:underline"
    >
      Cookie Preferences
    </button>
  );
}

export default function ConsentBanner() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [consent, setConsent] = useState<ConsentState | null>(null);

  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  useEffect(() => {
    setMounted(true);
    const existing = readStoredConsent();
    setConsent(existing);
    if (!existing) {
      setVisible(true);
    }

    const onOpen = () => setVisible(true);
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<ConsentState>).detail;
      setConsent(detail || readStoredConsent());
    };

    window.addEventListener(OPEN_PREFS_EVENT, onOpen);
    window.addEventListener(CONSENT_EVENT, onUpdated);
    return () => {
      window.removeEventListener(OPEN_PREFS_EVENT, onOpen);
      window.removeEventListener(CONSENT_EVENT, onUpdated);
    };
  }, []);

  const handleChoice = (analytics: boolean, media: boolean) => {
    const saved = saveStoredConsent(analytics, media);
    setConsent(saved);
    setVisible(false);
  };

  return (
    <>
      {/* Consent-gated Analytics Scripts (never injected prior to affirmative opt-in) */}
      {consent?.analytics && clarityId && (
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(
            clarityId
          )});`}
        </Script>
      )}

      {consent?.analytics && gaId && (
        <>
          <Script id="ga-consent-default" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{'ad_storage':'denied','analytics_storage':'granted','ad_user_data':'denied','ad_personalization':'denied'});gtag('js',new Date());gtag('config',${JSON.stringify(
              gaId
            )},{'anonymize_ip':true});`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
              gaId
            )}`}
            strategy="afterInteractive"
          />
        </>
      )}

      {mounted && visible && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Cookie and Privacy Preferences"
          className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-4xl rounded-sm border border-stone-300 bg-white/95 p-5 shadow-2xl backdrop-blur-md sm:p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Cookie
                className="mt-0.5 h-5 w-5 shrink-0 text-[#785a1e]"
                aria-hidden="true"
              />
              <div className="text-sm leading-relaxed text-stone-800">
                <p className="font-semibold text-stone-950">
                  Your Privacy &amp; Cookie Choices
                </p>
                <p className="mt-1 text-xs text-stone-700">
                  We use strictly necessary storage for PayPal checkout and site
                  security. Optional analytics and embedded maps remain off
                  unless you choose to allow them. Read our{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-[#785a1e] underline hover:text-stone-950"
                  >
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/cookies"
                    className="font-semibold text-[#785a1e] underline hover:text-stone-950"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleChoice(false, false)}
                className="rounded-full border border-stone-400 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-900 transition hover:border-stone-950"
              >
                Essential Only
              </button>
              <Link
                href="/cookies"
                onClick={() => setVisible(false)}
                className="rounded-full border border-stone-400 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-900 transition hover:border-stone-950"
              >
                Customise
              </Link>
              <button
                type="button"
                onClick={() => handleChoice(true, true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#785a1e]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Accept All</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
