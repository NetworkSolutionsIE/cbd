"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { getSiteData } from "@/lib/content";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { useConsent } from "@/components/ConsentBanner";

const ENQUIRY_CATEGORIES = [
  "Poetry Workshop Booking",
  "Adult Course / Retreat Booking",
  "School Student Course (Leaving Cert)",
  "Group / School Visit Enquiry",
  "Tailor Made Event Enquiry",
  "One-to-One Consultation",
  "Cultural / Institutional Poem Commission",
  "Buy & Gifts (Framed Poem / Broadside / Gift Token)",
  "Reading / Public Speaking / Media Booking",
  "Waiting List",
  "General Enquiry",
];

function inferCategory(subject: string, offering: string): string {
  const combined = `${subject} ${offering}`.toLowerCase();
  if (combined.includes("waiting list")) return "Waiting List";
  if (combined.includes("workshop")) return "Poetry Workshop Booking";
  if (combined.includes("leaving cert") || combined.includes("friday"))
    return "School Student Course (Leaving Cert)";
  if (combined.includes("retreat") || combined.includes("adult"))
    return "Adult Course / Retreat Booking";
  if (combined.includes("school") || combined.includes("group"))
    return "Group / School Visit Enquiry";
  if (combined.includes("tailor")) return "Tailor Made Event Enquiry";
  if (combined.includes("consultation") || combined.includes("one-to-one"))
    return "One-to-One Consultation";
  if (combined.includes("commission"))
    return "Cultural / Institutional Poem Commission";
  if (
    combined.includes("framed") ||
    combined.includes("broadside") ||
    combined.includes("gift") ||
    combined.includes("order")
  )
    return "Buy & Gifts (Framed Poem / Broadside / Gift Token)";
  if (combined.includes("reading") || combined.includes("speaking"))
    return "Reading / Public Speaking / Media Booking";
  return "General Enquiry";
}

function ContactFormContent() {
  const site = getSiteData();
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get("subject") || "";
  const initialOffering = searchParams.get("offering") || "";
  const consent = useConsent();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState(() =>
    inferCategory(initialSubject, initialOffering)
  );
  const [subject, setSubject] = useState(
    initialSubject || "Enquiry via Website"
  );
  const [message, setMessage] = useState(
    initialOffering
      ? `Hello Clodagh,\n\nI would like to enquire about: ${initialOffering}.\n\n`
      : ""
  );
  const [honeypot, setHoneypot] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);

  const createSubmission = useMutation(api.submissions.create);

  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    recipientEmail: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      await createSubmission({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        category,
        subject: subject.trim(),
        offering: initialOffering || undefined,
        message: message.trim(),
        honeypot: honeypot || undefined,
        privacyNoticeVersion: "2026-11",
        consentTimestamp: new Date().toISOString(),
      });

      setSubmittedData({
        recipientEmail: site.email,
      });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const showGoogleMap = Boolean(consent?.media || mapLoaded);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 lg:px-10">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Column: Get in touch text, Form, and Map */}
        <div className="space-y-6 lg:col-span-6">
          <h1 className="text-5xl text-stone-950 sm:text-6xl">Get in touch!</h1>

          <div className="space-y-4 text-base leading-relaxed text-stone-800">
            <p>Thank you for your interest in my work.</p>
            <p>
              For enquiries regarding poetry readings, publications,
              commissions, courses, retreats, workshops, school visits, signed
              editions, gift tokens, or other professional matters, please feel
              free to make contact using the details below.
            </p>
            <p>
              You may reach me by completing the enquiry form on this page, by
              email, or via WhatsApp/text. I endeavour to respond to all
              enquiries as promptly as possible.
            </p>
          </div>

          <div className="space-y-2.5 rounded-sm border border-stone-300 bg-white/90 p-5 text-sm text-stone-800">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#785a1e]" aria-hidden="true" />
              <span>
                <strong>Email:</strong>{" "}
                <a
                  href={`mailto:${site.email}`}
                  className="underline hover:text-[#785a1e]"
                >
                  {site.email}
                </a>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#785a1e]" aria-hidden="true" />
              <span>
                <strong>Student Courses (Text / WhatsApp):</strong>{" "}
                <a
                  href="https://wa.me/353868629283"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#785a1e]"
                >
                  {site.phone}
                </a>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#785a1e]" aria-hidden="true" />
              <span>
                <strong>Location:</strong> {site.location}
              </span>
            </div>
          </div>

          {/* Interactive Booking / Enquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-sm border border-stone-300 bg-white p-6 shadow-xs"
          >
            <h2 className="text-2xl font-semibold text-stone-950">
              Send an Enquiry or Booking Request
            </h2>

            {/* Honeypot field for automated spam mitigation */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Leave this blank</label>
              <input
                id="contact-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {submittedData && (
              <div
                role="status"
                aria-live="polite"
                className="space-y-2 rounded-xs border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Thank you! Your message has been received.</span>
                </div>
                <p className="text-xs leading-relaxed text-emerald-900">
                  Your enquiry has been received and logged securely. Clodagh
                  will reply to you as soon as possible.
                </p>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xs border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-900"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-red-700"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-sans text-xs font-semibold uppercase tracking-wider text-stone-700"
                >
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  aria-required="true"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-sans text-xs font-semibold uppercase tracking-wider text-stone-700"
                >
                  Your Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  aria-required="true"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
                  placeholder="jane@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-category"
                  className="block font-sans text-xs font-semibold uppercase tracking-wider text-stone-700"
                >
                  Enquiry Type *
                </label>
                <select
                  id="contact-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
                >
                  {ENQUIRY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="contact-phone"
                  className="block font-sans text-xs font-semibold uppercase tracking-wider text-stone-700"
                >
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
                  placeholder="086 123 4567"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block font-sans text-xs font-semibold uppercase tracking-wider text-stone-700"
              >
                Subject / Offering *
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                aria-required="true"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-sans text-xs font-semibold uppercase tracking-wider text-stone-700"
              >
                Message &amp; Details *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                aria-required="true"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Please include relevant details (preferred dates, course/workshop name, or poem choice) to assist with an accurate and timely response."
                className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-stone-950 px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#785a1e] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Enquiry</span>
                </>
              )}
            </button>

            <p className="text-xs leading-relaxed text-stone-600">
              Your details are used solely to reply to your enquiry and managed
              in accordance with our{" "}
              <Link
                href="/privacy-policy"
                className="font-semibold text-[#785a1e] underline hover:text-stone-950"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </form>

          {/* Consent-Gated Google Maps Embed for Dungarvan, Co. Waterford */}
          <div className="overflow-hidden rounded-sm border border-stone-300 bg-white/95 shadow-xs">
            {showGoogleMap ? (
              <iframe
                title="Dungarvan, Co. Waterford Map"
                src="https://www.google.com/maps?q=Dungarvan,+Co.+Waterford,+Ireland&output=embed"
                className="h-56 w-full border-0"
                loading="lazy"
              />
            ) : (
              <div className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-stone-950">
                    <MapPin
                      className="h-4 w-4 text-[#785a1e]"
                      aria-hidden="true"
                    />
                    <span>Dungarvan, Co. Waterford, Ireland</span>
                  </p>
                  <p className="text-xs leading-relaxed text-stone-600">
                    Interactive Google Maps is disabled by default to protect
                    your privacy. Loading it shares your IP address with Google.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMapLoaded(true)}
                    className="rounded-full bg-stone-900 px-4 py-1.5 font-sans text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-[#785a1e]"
                  >
                    Load Interactive Map
                  </button>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Dungarvan,+Co.+Waterford,+Ireland"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-stone-300 px-3.5 py-1.5 font-sans text-[11px] font-bold uppercase tracking-wider text-stone-800 hover:border-stone-900"
                  >
                    <span>Open Map</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Open Book Photography */}
        <div className="lg:col-span-6">
          <div className="sticky top-28 overflow-hidden rounded-xs shadow-xl">
            <img
              src="/images/site/contact-book.jpg"
              alt="Open book of poetry"
              width={800}
              height={1000}
              loading="lazy"
              decoding="async"
              className="h-[680px] w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <ConvexClientProvider>
      <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
        <ContactFormContent />
      </Suspense>
    </ConvexClientProvider>
  );
}
