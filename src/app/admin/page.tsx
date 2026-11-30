"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  Sparkles,
  Gift,
  BookOpen,
  Calendar,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
  CreditCard,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  AlertCircle,
  Shield,
} from "lucide-react";
import {
  getOfferingCategories,
  getGiftCategories,
  getPoems,
  getSiteData,
  OfferingCategory,
  GiftCategory,
  Poem,
} from "@/lib/content";
import type { SubmissionRecord, OrderRecord } from "@/lib/types";


export default function AdminStudioPage() {
  // Authentication State
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "inbox" | "orders" | "offerings" | "gifts" | "poems" | "events" | "privacy"
  >("inbox");

  const [dsarEmail, setDsarEmail] = useState("");
  const [dsarLoading, setDsarLoading] = useState(false);
  const [dsarMessage, setDsarMessage] = useState<string | null>(null);

  // Submissions Inbox State
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [inboxBackend, setInboxBackend] = useState<"convex" | "local">("local");
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "new" | "read" | "replied" | "archived"
  >("all");

  // PayPal Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [offerings, setOfferings] = useState<OfferingCategory[]>(() =>
    getOfferingCategories()
  );
  const [selectedCatIndex, setSelectedCatIndex] = useState(0);

  const [gifts, setGifts] = useState<GiftCategory[]>(() => getGiftCategories());
  const [selectedGiftCatIndex, setSelectedGiftCatIndex] = useState(0);

  const [poems, setPoems] = useState<Poem[]>(() => getPoems());
  const [selectedPoemIndex, setSelectedPoemIndex] = useState(0);

  const [site, setSite] = useState(() => getSiteData());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchSubmissions = useCallback(async () => {
    setLoadingInbox(true);
    try {
      const res = await fetch("/api/submissions");
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.items || []);
        setInboxBackend(data.backend || "local");
      }
    } catch {
      // ignore
    } finally {
      setLoadingInbox(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const fetchCmsContent = useCallback(async () => {
    try {
      const [offeringsRes, giftsRes, poemsRes, siteRes] = await Promise.all([
        fetch("/api/content?type=offerings"),
        fetch("/api/content?type=gifts"),
        fetch("/api/content?type=poems"),
        fetch("/api/content?type=site"),
      ]);
      if (offeringsRes.ok) {
        const data = await offeringsRes.json();
        if (Array.isArray(data) && data.length > 0) setOfferings(data);
      }
      if (giftsRes.ok) {
        const data = await giftsRes.json();
        if (Array.isArray(data) && data.length > 0) setGifts(data);
      }
      if (poemsRes.ok) {
        const data = await poemsRes.json();
        if (Array.isArray(data) && data.length > 0) setPoems(data);
      }
      if (siteRes.ok) {
        const data = await siteRes.json();
        if (data && typeof data === "object") setSite(data);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/auth");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setIsAuthenticated(true);
            setAdminEmail(data.email || "clodaghberesford@yahoo.com");
            fetchSubmissions();
            fetchOrders();
            fetchCmsContent();
          }
        }
      } catch {
        // ignore
      } finally {
        setAuthChecked(true);
      }
    }
    checkSession();
  }, [fetchSubmissions, fetchOrders, fetchCmsContent]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error || "Invalid email/username or password.");
        return;
      }
      setIsAuthenticated(true);
      setAdminEmail(data.email || loginEmail);
      setLoginPassword("");
      fetchSubmissions();
      fetchOrders();
      fetchCmsContent();
    } catch {
      setLoginError("Could not sign in. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAuthenticated(false);
    setAdminEmail("");
    setSubmissions([]);
    setOrders([]);
  };

  const handleUpdateOrderStatus = async (
    id: string,
    status: OrderRecord["status"]
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === id ? { ...o, status } : o))
    );
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  };

  const handleDeleteOrder = async (id: string) => {
    setOrders((prev) => prev.filter((o) => o._id !== id));
    await fetch(`/api/orders?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const handleUpdateSubmissionStatus = async (
    id: string,
    status: SubmissionRecord["status"]
  ) => {
    setSubmissions((prev) =>
      prev.map((item) => (item._id === id ? { ...item, status } : item))
    );
    await fetch("/api/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  };

  const handleDeleteSubmission = async (id: string) => {
    setSubmissions((prev) => prev.filter((item) => item._id !== id));
    await fetch(`/api/submissions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const saveContent = async (
    type: "offerings" | "gifts" | "poems" | "site",
    data: unknown
  ) => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, data }),
      });
      const json = await res.json();
      if (res.ok) {
        setStatusMessage(
          json.message ||
            `Saved ${type} to Convex backend database! Refresh any page to see your updates live.`
        );
      } else {
        setStatusMessage(json.error || "Could not save file.");
      }
    } catch {
      setStatusMessage(
        "Saved in browser session. Use 'Download JSON' if deployed on static hosting."
      );
    } finally {
      setSaving(false);
    }
  };

  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddOffering = () => {
    const updated = [...offerings];
    const currentCat = updated[selectedCatIndex];
    currentCat.items.push({
      id: `offering-${Date.now()}`,
      title: "New Course / Workshop Offering",
      advert: {
        colorTheme: "sky",
        badge: currentCat.title.toUpperCase(),
        heading: "NEW WORKSHOP OR COURSE TITLE",
        subheading: "“SUBTITLE OR SPECIAL FOCUS”",
        facilitator: "with POET, CLODAGH BERESFORD DUNNE",
        level: "ALL LEVELS WELCOME",
        date: "Upcoming Date TBD",
        venue: "Colligan Falls, Dungarvan, Co. Waterford (X35 YC66)",
        time: "10:00 am – 5:00 pm",
        price: "€150 pp",
        notes: "Numbers strictly limited.",
        bookingContact: "clodaghberesford@yahoo.com",
        emblemImage: "/images/offerings/book-leaves-emblem.jpg",
      },
      longDescription:
        "Enter the longer description of this course, workshop, or retreat here.",
      bullets: [
        "Key highlight or learning outcome 1",
        "Key highlight or learning outcome 2",
      ],
      photos: [
        {
          src: "/images/gallery/carlow-workshop.jpg",
          caption: "Workshop photo",
        },
      ],
      testimonials: [
        {
          quote: "Her passion and commitment to poetry is infectious.",
          author: "Professor Michael Paul Thomas",
          role: "Monmouth University",
        },
      ],
      bookingEmail: "clodaghberesford@yahoo.com",
      bookingSubject: "WORKSHOP ENQUIRY",
    });
    setOfferings(updated);
  };

  const handleDeleteOffering = (itemIdx: number) => {
    const updated = [...offerings];
    updated[selectedCatIndex].items.splice(itemIdx, 1);
    setOfferings(updated);
  };

  const handleAddGiftItem = () => {
    const updated = [...gifts];
    updated[selectedGiftCatIndex].items.push({
      id: `gift-${Date.now()}`,
      title: "New Signed Edition / Gift Token",
      subtitle: "Limited Collector's Edition",
      price: "€95",
      edition: "Hand-Signed by Clodagh Beresford Dunne",
      description: "Describe the framed poem, broadside, or gift token here.",
      features: [
        "Individually hand-signed by the poet",
        "Archival presentation quality",
      ],
      poemPreview: "“Enter a short quote or preview line here...”",
      inStock: true,
    });
    setGifts(updated);
  };

  const handleDeleteGiftItem = (itemIdx: number) => {
    const updated = [...gifts];
    updated[selectedGiftCatIndex].items.splice(itemIdx, 1);
    setGifts(updated);
  };

  const handleAddPoem = () => {
    const newPoem: Poem = {
      id: `poem-${Date.now()}`,
      slug: `new-poem-${Date.now()}`,
      title: "New Poem Title",
      subtitle: "",
      featured: false,
      epigraph: "",
      layout: "standard",
      stanzas: [["First line of stanza one", "Second line of stanza one"]],
      publication: "This poem was first published in [Journal Name, Year]",
      externalUrl: "",
      description: "Short description of the poem.",
      originalImage: "",
    };
    setPoems([newPoem, ...poems]);
    setSelectedPoemIndex(0);
  };

  const newCount = submissions.filter((s) => s.status === "new").length;
  const filteredSubmissions =
    statusFilter === "all"
      ? submissions
      : submissions.filter((s) => s.status === statusFilter);

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <RefreshCw className="mx-auto h-6 w-6 animate-spin text-[#9a7b38]" />
        <p className="mt-3 font-sans text-xs uppercase tracking-widest text-stone-500">
          Verifying Admin Session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-6 py-20">
        <div className="rounded-sm border border-stone-300 bg-white p-8 shadow-md sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5efe2] text-[#8a6a28]">
              <Lock className="h-5 w-5" />
            </div>
            <span className="mt-3 font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
              Protected Administration Area
            </span>
            <h1 className="mt-1 text-3xl font-semibold text-stone-950">
              Admin Sign In
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Sign in to access Clodagh Beresford Dunne’s Bookings Inbox, PayPal
              Orders, and Content Studio.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-2 rounded-xs border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-900"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
              >
                Email Address
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                aria-required="true"
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="clodaghberesford@yahoo.com"
                className="mt-1 w-full rounded-xs border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="admin-login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  aria-required="true"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xs border border-stone-300 py-2.5 pr-10 pl-3.5 text-sm text-stone-900 focus:border-[#785a1e] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-500 hover:text-stone-900"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-stone-950 px-6 py-3 font-sans text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#9a7b38] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{loggingIn ? "Signing In..." : "Sign In to Admin"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-6">
        <div>
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#9a7b38]">
            Self-Service Content &amp; Bookings Manager
          </span>
          <h1 className="mt-1 text-4xl font-semibold text-stone-950 sm:text-5xl">
            Website Content Studio &amp; Bookings Inbox
          </h1>
          <p className="mt-2 max-w-3xl text-base text-stone-700">
            View and reply to incoming bookings and enquiries, or add, edit, and
            remove courses, colour-coded adverts, gift items, news events, and
            poems at any time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-sans text-xs text-stone-600">
            Signed in as <strong>{adminEmail}</strong>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-400 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-800 hover:border-stone-950 hover:bg-stone-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 flex items-center gap-2 rounded-sm border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main Section Tabs */}
      <div className="mt-8 flex flex-wrap gap-3 border-b border-stone-300 pb-4">
        <button
          type="button"
          onClick={() => setActiveTab("inbox")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "inbox"
              ? "bg-stone-950 text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <Inbox className="h-3.5 w-3.5" />
          <span>Bookings &amp; Messages ({submissions.length})</span>
          {newCount > 0 && (
            <span className="ml-1 rounded-full bg-[#9a7b38] px-2 py-0.5 text-[10px] text-white">
              {newCount} new
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "orders"
              ? "bg-[#0070ba] text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <CreditCard className="h-3.5 w-3.5" />
          <span>PayPal Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("offerings")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "offerings"
              ? "bg-stone-950 text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Work With Me &amp; Adverts (8 Dropdowns)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("gifts")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "gifts"
              ? "bg-stone-950 text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <Gift className="h-3.5 w-3.5" />
          <span>Buy &amp; Gifts (3 Dropdowns)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("poems")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "poems"
              ? "bg-stone-950 text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Poems Repository ({poems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("events")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "events"
              ? "bg-stone-950 text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          <span>News &amp; Events</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("privacy")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-xs font-bold uppercase tracking-widest transition ${
            activeTab === "privacy"
              ? "bg-stone-950 text-white"
              : "border border-stone-300 bg-white text-stone-700 hover:border-stone-800"
          }`}
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Privacy &amp; DSAR (GDPR)</span>
        </button>
      </div>

      {/* TAB 0: BOOKINGS & MESSAGES INBOX (Backed by Convex + Local Fallback) */}
      {activeTab === "inbox" && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", "new", "read", "replied", "archived"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-wider transition ${
                      statusFilter === st
                        ? "bg-[#9a7b38] text-white"
                        : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-xs border border-stone-300 bg-white px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                Storage:{" "}
                <strong className="text-stone-950">
                  {inboxBackend === "convex"
                    ? "Convex Cloud Real-Time DB"
                    : "Local JSON (Set NEXT_PUBLIC_CONVEX_URL for Cloud)"}
                </strong>
              </span>

              <button
                type="button"
                onClick={fetchSubmissions}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-400 bg-white px-4 py-1.5 font-sans text-xs font-semibold text-stone-800 hover:bg-stone-100"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    loadingInbox ? "animate-spin" : ""
                  }`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="rounded-sm border border-stone-300 bg-white p-12 text-center">
              <Inbox className="mx-auto h-10 w-10 text-stone-400" />
              <h3 className="mt-3 text-2xl font-semibold text-stone-900">
                No messages in this view yet
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                When visitors submit a booking or enquiry on the Contact page,
                it will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSubmissions.map((sub) => (
                <div
                  key={sub._id}
                  className={`rounded-sm border bg-white p-6 shadow-xs transition ${
                    sub.status === "new"
                      ? "border-l-4 border-stone-300 border-l-[#9a7b38]"
                      : "border-stone-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-xs px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-widest ${
                            sub.status === "new"
                              ? "bg-[#9a7b38] text-white"
                              : sub.status === "replied"
                              ? "bg-emerald-700 text-white"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {sub.status}
                        </span>
                        <span className="rounded-xs bg-[#f5efe2] px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-[#8a6a28]">
                          {sub.category}
                        </span>
                        <span className="font-sans text-xs text-stone-500">
                          {new Date(sub.createdAt).toLocaleString("en-IE")}
                        </span>
                      </div>

                      <h3 className="mt-2 text-2xl font-semibold text-stone-950">
                        {sub.subject}
                      </h3>
                      {sub.offering && (
                        <p className="text-sm italic text-[#9a7b38]">
                          Selected Offering: {sub.offering}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={sub.status}
                        onChange={(e) =>
                          handleUpdateSubmissionStatus(
                            sub._id,
                            e.target.value as SubmissionRecord["status"]
                          )
                        }
                        className="rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 font-sans text-xs font-semibold uppercase text-stone-800"
                      >
                        <option value="new">Mark: New</option>
                        <option value="read">Mark: Read</option>
                        <option value="replied">Mark: Replied</option>
                        <option value="archived">Mark: Archived</option>
                      </select>

                      <a
                        href={`mailto:${sub.email}?subject=${encodeURIComponent(
                          `Re: ${sub.subject}`
                        )}&body=${encodeURIComponent(
                          `Dear ${sub.name},\n\nThank you for your message regarding "${sub.subject}".\n\nWarm regards,\nClodagh Beresford Dunne`
                        )}`}
                        onClick={() =>
                          handleUpdateSubmissionStatus(sub._id, "replied")
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-4 py-1.5 font-sans text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9a7b38]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Reply by Email</span>
                      </a>

                      {sub.phone && (
                        <a
                          href={`https://wa.me/${sub.phone
                            .replace(/\s+/g, "")
                            .replace(/^0/, "353")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-stone-400 px-3.5 py-1.5 font-sans text-xs font-semibold text-stone-800 hover:bg-stone-100"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteSubmission(sub._id)}
                        className="rounded-xs p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700"
                        title="Delete submission"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-6 font-sans text-xs text-stone-600">
                    <div>
                      <strong>From:</strong> {sub.name} (
                      <a
                        href={`mailto:${sub.email}`}
                        className="underline hover:text-stone-950"
                      >
                        {sub.email}
                      </a>
                      )
                    </div>
                    {sub.phone && (
                      <div>
                        <strong>Phone / WhatsApp:</strong> {sub.phone}
                      </div>
                    )}
                    <div>
                      <strong>Routed To:</strong> {sub.recipientEmail}
                    </div>
                  </div>

                  <div className="mt-4 whitespace-pre-wrap rounded-xs border-l-4 border-[#9a7b38] bg-stone-50 p-4 text-base leading-relaxed text-stone-900">
                    {sub.message}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 0B: PAYPAL ORDERS (Backed by Convex) */}
      {activeTab === "orders" && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-stone-700">
              All course bookings, framed poem purchases, broadsides, and gift
              tokens initiated via{" "}
              <a href="/checkout" className="font-semibold underline">
                /checkout
              </a>{" "}
              (PayPal Receiver: <strong>clodaghberesford@yahoo.com</strong>).
            </p>
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-400 bg-white px-4 py-1.5 font-sans text-xs font-semibold text-stone-800 hover:bg-stone-100"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingOrders ? "animate-spin" : ""}`}
              />
              <span>Refresh Orders</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-sm border border-stone-300 bg-white p-12 text-center">
              <CreditCard className="mx-auto h-10 w-10 text-stone-400" />
              <h3 className="mt-3 text-2xl font-semibold text-stone-900">
                No PayPal orders yet
              </h3>
              <p className="mt-1 text-sm text-stone-600">
                When customers click “Book &amp; Pay” or “Buy Now with PayPal”
                on Courses or Gifts, their orders appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord._id}
                  className="rounded-sm border border-stone-300 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-xs px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-widest ${
                            ord.status === "paid" || ord.status === "fulfilled"
                              ? "bg-emerald-700 text-white"
                              : ord.status === "cancelled"
                              ? "bg-red-700 text-white"
                              : "bg-amber-600 text-white"
                          }`}
                        >
                          {ord.status.replace("_", " ")}
                        </span>
                        <span className="rounded-xs bg-[#e8f2fa] px-2.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-[#005ea6]">
                          €{ord.totalEur.toFixed(2)} EUR (×{ord.quantity})
                        </span>
                        <span className="font-sans text-xs text-stone-500">
                          {new Date(ord.createdAt).toLocaleString("en-IE")}
                        </span>
                      </div>

                      <h3 className="mt-2 text-2xl font-semibold text-stone-950">
                        {ord.itemTitle}
                      </h3>
                      {ord.poemChoice && (
                        <p className="text-sm italic text-[#9a7b38]">
                          Selected Poem: ‘{ord.poemChoice}’
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(
                            ord._id,
                            e.target.value as OrderRecord["status"]
                          )
                        }
                        className="rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 font-sans text-xs font-semibold uppercase text-stone-800"
                      >
                        <option value="pending_payment">Pending Payment</option>
                        <option value="paid">Paid</option>
                        <option value="fulfilled">Fulfilled / Dispatched</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <a
                        href={`mailto:${ord.customerEmail}?subject=${encodeURIComponent(
                          `Your Order: ${ord.itemTitle}`
                        )}&body=${encodeURIComponent(
                          `Dear ${ord.customerName},\n\nThank you very much for your order of "${ord.itemTitle}" (€${ord.totalEur.toFixed(
                            2
                          )} EUR).\n\nWarm regards,\nClodagh Beresford Dunne`
                        )}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-4 py-1.5 font-sans text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9a7b38]"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Email Buyer</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(ord._id)}
                        className="rounded-xs p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700"
                        title="Delete order"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 font-sans text-xs text-stone-700 sm:grid-cols-3">
                    <div>
                      <strong>Customer:</strong> {ord.customerName} (
                      <a
                        href={`mailto:${ord.customerEmail}`}
                        className="underline"
                      >
                        {ord.customerEmail}
                      </a>
                      )
                      {ord.customerPhone ? ` • ${ord.customerPhone}` : ""}
                    </div>
                    {ord.shippingAddress && (
                      <div>
                        <strong>Delivery Address:</strong> {ord.shippingAddress}
                      </div>
                    )}
                    {ord.dedicationNotes && (
                      <div>
                        <strong>Dedication / Notes:</strong>{" "}
                        {ord.dedicationNotes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: WORK WITH ME OFFERINGS & COLOUR-CODED ADVERTS */}
      {activeTab === "offerings" && (
        <div className="mt-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {offerings.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCatIndex(idx)}
                  className={`rounded-xs px-3.5 py-2 font-sans text-xs font-semibold uppercase tracking-wider transition ${
                    selectedCatIndex === idx
                      ? "bg-[#9a7b38] text-white"
                      : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  {cat.title} ({cat.items.length})
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddOffering}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-900 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-900 hover:bg-stone-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Offering to Category</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveContent("offerings", offerings)}
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9a7b38]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>

              <button
                type="button"
                onClick={() => downloadJson("offerings.json", offerings)}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 font-sans text-xs font-semibold text-stone-700 hover:border-stone-800"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download JSON</span>
              </button>
            </div>
          </div>

          {offerings[selectedCatIndex].items.map((item, itemIdx) => (
            <div
              key={item.id}
              className="space-y-6 rounded-sm border border-stone-300 bg-white p-6 shadow-xs sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <h3 className="text-2xl font-semibold text-stone-950">
                  Offering #{itemIdx + 1}: {item.title}
                </h3>
                <button
                  type="button"
                  onClick={() => handleDeleteOffering(itemIdx)}
                  className="inline-flex items-center gap-1.5 rounded-xs border border-red-200 bg-red-50 px-3 py-1.5 font-sans text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Offering</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-4 rounded-xs border border-stone-200 bg-stone-50/70 p-4">
                  <h4 className="font-sans text-xs font-bold uppercase tracking-widest text-[#9a7b38]">
                    Part 1: Colour-Coded Advert Card
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                        Advert Colour Theme
                      </label>
                      <select
                        value={item.advert.colorTheme}
                        onChange={(e) => {
                          const next = [...offerings];
                          next[selectedCatIndex].items[
                            itemIdx
                          ].advert.colorTheme = e.target
                            .value as typeof item.advert.colorTheme;
                          setOfferings(next);
                        }}
                        className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                      >
                        <option value="sky">Sky Blue (Workshop Style)</option>
                        <option value="slate">
                          Slate Grey &amp; Gold (Leaving Cert Style)
                        </option>
                        <option value="amber">Warm Amber / Gold</option>
                        <option value="emerald">Forest Emerald</option>
                        <option value="rose">Bespoke Rose / Burgundy</option>
                        <option value="violet">Deep Violet</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                        Price Badge
                      </label>
                      <input
                        type="text"
                        value={item.advert.price}
                        onChange={(e) => {
                          const next = [...offerings];
                          next[selectedCatIndex].items[itemIdx].advert.price =
                            e.target.value;
                          setOfferings(next);
                        }}
                        className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Advert Heading
                    </label>
                    <input
                      type="text"
                      value={item.advert.heading}
                      onChange={(e) => {
                        const next = [...offerings];
                        next[selectedCatIndex].items[itemIdx].advert.heading =
                          e.target.value;
                        setOfferings(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Advert Subheading / Focus
                    </label>
                    <input
                      type="text"
                      value={item.advert.subheading}
                      onChange={(e) => {
                        const next = [...offerings];
                        next[selectedCatIndex].items[
                          itemIdx
                        ].advert.subheading = e.target.value;
                        setOfferings(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                        Date(s)
                      </label>
                      <input
                        type="text"
                        value={item.advert.date}
                        onChange={(e) => {
                          const next = [...offerings];
                          next[selectedCatIndex].items[itemIdx].advert.date =
                            e.target.value;
                          setOfferings(next);
                        }}
                        className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                        Time
                      </label>
                      <input
                        type="text"
                        value={item.advert.time}
                        onChange={(e) => {
                          const next = [...offerings];
                          next[selectedCatIndex].items[itemIdx].advert.time =
                            e.target.value;
                          setOfferings(next);
                        }}
                        className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Venue
                    </label>
                    <input
                      type="text"
                      value={item.advert.venue}
                      onChange={(e) => {
                        const next = [...offerings];
                        next[selectedCatIndex].items[itemIdx].advert.venue =
                          e.target.value;
                        setOfferings(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-4 rounded-xs border border-stone-200 bg-stone-50/70 p-4">
                  <h4 className="font-sans text-xs font-bold uppercase tracking-widest text-[#9a7b38]">
                    Part 2: Longer Description &amp; Bullet Points
                  </h4>

                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Offering Title
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...offerings];
                        next[selectedCatIndex].items[itemIdx].title =
                          e.target.value;
                        setOfferings(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Longer Description
                    </label>
                    <textarea
                      rows={3}
                      value={item.longDescription}
                      onChange={(e) => {
                        const next = [...offerings];
                        next[selectedCatIndex].items[itemIdx].longDescription =
                          e.target.value;
                        setOfferings(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Bullet Points (One per line)
                    </label>
                    <textarea
                      rows={4}
                      value={item.bullets.join("\n")}
                      onChange={(e) => {
                        const next = [...offerings];
                        next[selectedCatIndex].items[itemIdx].bullets =
                          e.target.value.split("\n");
                        setOfferings(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: BUY & GIFTS */}
      {activeTab === "gifts" && (
        <div className="mt-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {gifts.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedGiftCatIndex(idx)}
                  className={`rounded-xs px-4 py-2 font-sans text-xs font-semibold uppercase tracking-wider transition ${
                    selectedGiftCatIndex === idx
                      ? "bg-[#9a7b38] text-white"
                      : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  {cat.categoryTitle} ({cat.items.length})
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddGiftItem}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-900 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-900 hover:bg-stone-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Gift / Shop Item</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveContent("gifts", gifts)}
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9a7b38]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {gifts[selectedGiftCatIndex].items.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-4 rounded-sm border border-stone-300 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="text-xl font-semibold text-stone-950">
                    {item.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleDeleteGiftItem(idx)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Item Title
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...gifts];
                        next[selectedGiftCatIndex].items[idx].title =
                          e.target.value;
                        setGifts(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                      Price
                    </label>
                    <input
                      type="text"
                      value={item.price}
                      onChange={(e) => {
                        const next = [...gifts];
                        next[selectedGiftCatIndex].items[idx].price =
                          e.target.value;
                        setGifts(next);
                      }}
                      className="mt-1 w-full rounded-xs border border-stone-300 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-sans text-[11px] font-semibold uppercase text-stone-600">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) => {
                      const next = [...gifts];
                      next[selectedGiftCatIndex].items[idx].description =
                        e.target.value;
                      setGifts(next);
                    }}
                    className="mt-1 w-full rounded-xs border border-stone-300 px-2.5 py-1.5 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: POEMS REPOSITORY */}
      {activeTab === "poems" && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <select
                value={selectedPoemIndex}
                onChange={(e) => setSelectedPoemIndex(Number(e.target.value))}
                className="rounded-xs border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900"
              >
                {poems.map((p, i) => (
                  <option key={p.id} value={i}>
                    {i + 1}. {p.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddPoem}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-900 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-900 hover:bg-stone-100"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add New Poem</span>
              </button>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => saveContent("poems", poems)}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9a7b38]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Poems</span>
            </button>
          </div>

          {poems[selectedPoemIndex] && (
            <div className="space-y-4 rounded-sm border border-stone-300 bg-white p-6 shadow-xs">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-sans text-xs font-semibold uppercase text-stone-600">
                    Poem Title
                  </label>
                  <input
                    type="text"
                    value={poems[selectedPoemIndex].title}
                    onChange={(e) => {
                      const next = [...poems];
                      next[selectedPoemIndex].title = e.target.value;
                      setPoems(next);
                    }}
                    className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-semibold uppercase text-stone-600">
                    Publication Credit
                  </label>
                  <input
                    type="text"
                    value={poems[selectedPoemIndex].publication}
                    onChange={(e) => {
                      const next = [...poems];
                      next[selectedPoemIndex].publication = e.target.value;
                      setPoems(next);
                    }}
                    className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-sans text-xs font-semibold uppercase text-stone-600">
                  Poem Text (Separate stanzas with a blank line; left-aligned &amp; spatial indentations are preserved)
                </label>
                <textarea
                  rows={14}
                  value={poems[selectedPoemIndex].stanzas
                    .map((s) => s.join("\n"))
                    .join("\n\n")}
                  onChange={(e) => {
                    const next = [...poems];
                    next[selectedPoemIndex].stanzas = e.target.value
                      .split(/\n\s*\n/)
                      .map((stanza) => stanza.split("\n"));
                    setPoems(next);
                  }}
                  className="mt-1 w-full rounded-xs border border-stone-300 p-4 font-serif text-base leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: NEWS & EVENTS */}
      {activeTab === "events" && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setSite({
                  ...site,
                  newsEvents: [
                    {
                      id: `event-${Date.now()}`,
                      date: "Upcoming Date",
                      category: "Event / Workshop",
                      title: "New Event or Publication Announcement",
                      location: "Dungarvan, Co. Waterford",
                      summary:
                        "Details of the upcoming reading, course, or publication.",
                      ctaText: "Learn More",
                      ctaLink: "/work-with-me",
                    },
                    ...site.newsEvents,
                  ],
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-900 bg-white px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-stone-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add News / Event Item</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => saveContent("site", site)}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white hover:bg-[#9a7b38]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save News &amp; Events</span>
            </button>
          </div>

          <div className="space-y-4">
            {site.newsEvents.map((ev, idx) => (
              <div
                key={ev.id}
                className="space-y-3 rounded-sm border border-stone-300 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={ev.title}
                    onChange={(e) => {
                      const next = { ...site };
                      next.newsEvents[idx].title = e.target.value;
                      setSite(next);
                    }}
                    className="w-2/3 rounded-xs border border-stone-300 px-3 py-1.5 text-lg font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...site };
                      next.newsEvents.splice(idx, 1);
                      setSite(next);
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={ev.date}
                    onChange={(e) => {
                      const next = { ...site };
                      next.newsEvents[idx].date = e.target.value;
                      setSite(next);
                    }}
                    className="rounded-xs border border-stone-300 px-3 py-1.5 text-sm"
                    placeholder="Date"
                  />
                  <input
                    type="text"
                    value={ev.location}
                    onChange={(e) => {
                      const next = { ...site };
                      next.newsEvents[idx].location = e.target.value;
                      setSite(next);
                    }}
                    className="rounded-xs border border-stone-300 px-3 py-1.5 text-sm"
                    placeholder="Location"
                  />
                </div>
                <textarea
                  rows={2}
                  value={ev.summary}
                  onChange={(e) => {
                    const next = { ...site };
                    next.newsEvents[idx].summary = e.target.value;
                    setSite(next);
                  }}
                  className="w-full rounded-xs border border-stone-300 px-3 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>
        </div>
      )}
      {/* TAB 5: PRIVACY & DSAR (GDPR ARTS. 15-20) */}
      {activeTab === "privacy" && (
        <div className="mt-8 max-w-2xl space-y-6 rounded-sm border border-stone-300 bg-white p-6 shadow-xs sm:p-8">
          <div>
            <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
              GDPR Compliance Tools
            </span>
            <h2 className="mt-1 text-2xl font-semibold text-stone-950">
              Data Subject Access &amp; Erasure (DSAR)
            </h2>
            <p className="mt-1 text-sm text-stone-700">
              Export all stored enquiries and orders for a visitor email address
              (GDPR Art. 15/20), or erase enquiries and anonymise order PII while
              retaining statutory accounting totals (GDPR Art. 17).
            </p>
          </div>

          <div>
            <label
              htmlFor="dsar-email-input"
              className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
            >
              Data Subject Email Address
            </label>
            <input
              id="dsar-email-input"
              type="email"
              value={dsarEmail}
              onChange={(e) => setDsarEmail(e.target.value)}
              placeholder="subject@example.com"
              className="mt-1 w-full rounded-xs border border-stone-300 px-3.5 py-2 text-sm text-stone-900"
            />
          </div>

          {dsarMessage && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-xs border border-stone-200 bg-stone-50 p-3 text-sm text-stone-800"
            >
              {dsarMessage}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={dsarLoading || !dsarEmail.trim()}
              onClick={async () => {
                setDsarLoading(true);
                setDsarMessage(null);
                try {
                  const res = await fetch(
                    `/api/admin/dsar?email=${encodeURIComponent(dsarEmail.trim())}`
                  );
                  const data = await res.json();
                  if (!res.ok) {
                    setDsarMessage(data.error || "Could not export data.");
                  } else {
                    downloadJson(
                      `dsar-export-${dsarEmail.trim().replace(/[^a-z0-9]/gi, "_")}.json`,
                      data
                    );
                    setDsarMessage(
                      `Exported ${data.submissions?.length ?? 0} submission(s) and ${
                        data.orders?.length ?? 0
                      } order(s).`
                    );
                  }
                } catch {
                  setDsarMessage("Network error during DSAR export.");
                } finally {
                  setDsarLoading(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full bg-stone-950 px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#785a1e] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Subject Data (JSON)</span>
            </button>

            <button
              type="button"
              disabled={dsarLoading || !dsarEmail.trim()}
              onClick={async () => {
                if (
                  !window.confirm(
                    `Erase enquiries and anonymise order PII for ${dsarEmail.trim()}? This cannot be undone.`
                  )
                ) {
                  return;
                }
                setDsarLoading(true);
                setDsarMessage(null);
                try {
                  const res = await fetch(
                    `/api/admin/dsar?email=${encodeURIComponent(dsarEmail.trim())}`,
                    { method: "DELETE" }
                  );
                  const data = await res.json();
                  if (!res.ok) {
                    setDsarMessage(data.error || "Could not erase data.");
                  } else {
                    setDsarMessage(
                      `Erased ${data.erasedSubmissions ?? 0} submission(s) and anonymised ${
                        data.anonymisedOrders ?? 0
                      } order(s).`
                    );
                    fetchSubmissions();
                    fetchOrders();
                  }
                } catch {
                  setDsarMessage("Network error during DSAR erasure.");
                } finally {
                  setDsarLoading(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-red-50 px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-red-900 transition hover:bg-red-100 disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Erase / Anonymise Subject Data</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
