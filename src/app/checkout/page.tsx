"use client";

import React, { useState, useEffect, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Lock,
} from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  getAllPurchasableItems,
  getPoems,
  getSiteData,
  PurchasableCatalogItem,
} from "@/lib/content";
import {
  IS_STATIC_EXPORT,
  prepareCatalogOrder,
  buildPayPalCheckoutUrl,
} from "@/lib/staticApi";
import ConvexClientProvider from "@/components/ConvexClientProvider";

declare global {
  interface Window {
    paypal?: {
      Buttons: (config: {
        style?: Record<string, string | number>;
        createOrder: () => Promise<string>;
        onApprove: (data: { orderID: string }) => Promise<void>;
        onError?: (err: unknown) => void;
      }) => {
        render: (container: HTMLElement | null) => Promise<void>;
      };
    };
  }
}

const GIFT_DENOMINATIONS = [50, 75, 100, 120, 150, 200];

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const catalog = getAllPurchasableItems();
  const poems = getPoems();
  const site = getSiteData();

  const itemParam = searchParams.get("item");
  const initialItemId = itemParam || catalog[0]?.id || "";
  const wasCancelled = searchParams.get("cancelled") === "1";

  const [selectedItemId, setSelectedItemId] = useState<string>(initialItemId);
  const selectedItem: PurchasableCatalogItem =
    catalog.find((c) => c.id === selectedItemId) || catalog[0];

  const [customUnitPrice, setCustomUnitPrice] = useState<number>(
    selectedItem?.unitPriceEur || 50
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [poemChoice, setPoemChoice] = useState(poems[0]?.title || "");
  const [dedicationNotes, setDedicationNotes] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    wasCancelled
      ? "PayPal checkout was cancelled. You can review your details below and try again whenever you are ready."
      : null
  );

  const paypalClientId = IS_STATIC_EXPORT
    ? undefined
    : process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const paypalContainerRef = useRef<HTMLDivElement | null>(null);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const createConvexOrder = useMutation(api.orders.create);

  useEffect(() => {
    if (itemParam && catalog.some((c) => c.id === itemParam)) {
      setSelectedItemId(itemParam);
    }
  }, [itemParam]);

  useEffect(() => {
    if (wasCancelled) {
      setErrorMsg(
        "PayPal checkout was cancelled. You can review your details below and try again whenever you are ready."
      );
    }
  }, [wasCancelled]);

  useEffect(() => {
    const found = catalog.find((c) => c.id === selectedItemId);
    if (found) {
      setCustomUnitPrice(found.unitPriceEur);
    }
  }, [selectedItemId]);

  const effectiveUnitPrice = selectedItem?.allowCustomAmount
    ? Math.min(
        2000,
        Math.max(
          selectedItem.unitPriceEur,
          Number(customUnitPrice) || selectedItem.unitPriceEur
        )
      )
    : selectedItem?.unitPriceEur || 50;

  const totalEur =
    Math.round(effectiveUnitPrice * Math.max(1, quantity) * 100) / 100;

  // Keep latest form state in a ref so PayPal Smart Buttons do not unmount/re-render on every keystroke
  const formRef = useRef({
    selectedItem,
    effectiveUnitPrice,
    quantity,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    poemChoice,
    dedicationNotes,
    termsAccepted,
    honeypot,
  });

  formRef.current = {
    selectedItem,
    effectiveUnitPrice,
    quantity,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    poemChoice,
    dedicationNotes,
    termsAccepted,
    honeypot,
  };

  // Load PayPal JS SDK if NEXT_PUBLIC_PAYPAL_CLIENT_ID is configured
  useEffect(() => {
    if (!paypalClientId) return;
    if (window.paypal) {
      setSdkLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
      paypalClientId
    )}&currency=EUR&intent=capture`;
    script.async = true;
    script.onload = () => setSdkLoaded(true);
    document.body.appendChild(script);
  }, [paypalClientId]);

  // Render Smart Payment Buttons once SDK & Terms acceptance are ready
  useEffect(() => {
    if (!sdkLoaded || !window.paypal || !paypalContainerRef.current || !termsAccepted) {
      if (paypalContainerRef.current) {
        paypalContainerRef.current.innerHTML = "";
      }
      return;
    }

    paypalContainerRef.current.innerHTML = "";
    let createdConvexOrderId = "";

    window.paypal
      .Buttons({
        style: {
          layout: "vertical",
          color: "gold",
          shape: "pill",
          label: "paypal",
        },
        createOrder: async () => {
          setErrorMsg(null);
          const f = formRef.current;

          if (!f.customerName.trim() || !f.customerEmail.trim()) {
            const msg = "Please enter your full name and email address first.";
            setErrorMsg(msg);
            throw new Error(msg);
          }

          if (f.selectedItem.itemType === "gift" && !f.shippingAddress.trim()) {
            const msg = "Please enter your postal or digital delivery address.";
            setErrorMsg(msg);
            throw new Error(msg);
          }

          if (!f.termsAccepted) {
            const msg = "Please accept the Terms of Sale and Privacy Policy.";
            setErrorMsg(msg);
            throw new Error(msg);
          }

          const orderRes = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              itemId: f.selectedItem.id,
              unitPriceEur: f.effectiveUnitPrice,
              quantity: f.quantity,
              customerName: f.customerName.trim(),
              customerEmail: f.customerEmail.trim(),
              customerPhone: f.customerPhone.trim() || undefined,
              shippingAddress: f.shippingAddress.trim() || undefined,
              poemChoice: f.selectedItem.allowPoemChoice
                ? f.poemChoice
                : undefined,
              dedicationNotes: f.dedicationNotes.trim() || undefined,
              paymentMethod: "paypal_sdk",
              honeypot: f.honeypot || undefined,
              termsAcceptedAt: new Date().toISOString(),
              privacyNoticeVersion: "2026-11",
            }),
          });
          const orderData = await orderRes.json();
          if (!orderRes.ok || !orderData.orderId) {
            throw new Error(orderData.error || "Could not log order");
          }
          createdConvexOrderId = String(orderData.orderId);

          const ppRes = await fetch("/api/paypal/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              convexOrderId: createdConvexOrderId,
            }),
          });
          const ppData = await ppRes.json();
          if (!ppRes.ok || !ppData.id) {
            throw new Error("Could not initialise PayPal order");
          }
          return ppData.id;
        },
        onApprove: async (data) => {
          setSubmitting(true);
          const capRes = await fetch("/api/paypal/capture-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paypalOrderId: data.orderID,
              convexOrderId: createdConvexOrderId,
            }),
          });
          const capData = await capRes.json();
          if (!capRes.ok) {
            setSubmitting(false);
            setErrorMsg("Payment capture failed. Please contact Clodagh.");
            return;
          }
          const tokenParam = capData.receiptToken
            ? `&token=${encodeURIComponent(capData.receiptToken)}`
            : "";
          router.push(
            `/checkout/success?orderId=${encodeURIComponent(
              createdConvexOrderId
            )}${tokenParam}`
          );
        },
        onError: () => {
          setErrorMsg(
            "PayPal encountered an error. You can also use the Standard PayPal Checkout button below."
          );
        },
      })
      .render(paypalContainerRef.current);
  }, [sdkLoaded, paypalClientId, selectedItemId, termsAccepted, router]);

  const handleStandardPayPalCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      setErrorMsg(
        "Please accept the Terms of Sale and Privacy Policy before proceeding."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const prepared = prepareCatalogOrder(
        selectedItem.id,
        quantity,
        effectiveUnitPrice
      );

      if (!IS_STATIC_EXPORT) {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemId: prepared.itemId,
            unitPriceEur: prepared.unitPriceEur,
            quantity: prepared.quantity,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim() || undefined,
            shippingAddress: shippingAddress.trim() || undefined,
            poemChoice: selectedItem.allowPoemChoice ? poemChoice : undefined,
            dedicationNotes: dedicationNotes.trim() || undefined,
            paymentMethod: "paypal_standard",
            honeypot: honeypot || undefined,
            termsAcceptedAt: new Date().toISOString(),
            privacyNoticeVersion: "2026-11",
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.paypalCheckoutUrl) {
          throw new Error(data.error || "Failed to initialise checkout.");
        }
        window.location.href = data.paypalCheckoutUrl;
        return;
      }

      const created = await createConvexOrder({
        itemId: prepared.itemId,
        itemTitle: prepared.itemTitle,
        itemType: prepared.itemType,
        unitPriceEur: prepared.unitPriceEur,
        quantity: prepared.quantity,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim() || undefined,
        shippingAddress: shippingAddress.trim() || undefined,
        poemChoice: selectedItem.allowPoemChoice ? poemChoice : undefined,
        dedicationNotes: dedicationNotes.trim() || undefined,
        paymentMethod: "paypal_standard",
        honeypot: honeypot || undefined,
        termsAcceptedAt: new Date().toISOString(),
        privacyNoticeVersion: "2026-11",
      });

      const paypalCheckoutUrl = buildPayPalCheckoutUrl({
        orderId: String(created.orderId),
        itemId: prepared.itemId,
        itemTitle: prepared.itemTitle,
        itemType: prepared.itemType,
        unitPriceEur: prepared.unitPriceEur,
        quantity: prepared.quantity,
        paypalReceiverEmail: prepared.paypalReceiverEmail,
        poemChoice: selectedItem.allowPoemChoice ? poemChoice : undefined,
        origin: window.location.origin,
        staticRoutes: IS_STATIC_EXPORT,
      });

      window.location.href = paypalCheckoutUrl;
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to initialise checkout."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 lg:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={
            selectedItem?.itemType === "course" ? "/work-with-me" : "/buy-gifts"
          }
          className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-stone-700 hover:text-stone-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>
            Back to{" "}
            {selectedItem?.itemType === "course"
              ? "Courses & Workshops"
              : "Buy & Gifts"}
          </span>
        </Link>
        <div className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-stone-600">
          <Lock className="h-3.5 w-3.5 text-[#785a1e]" aria-hidden="true" />
          <span>Secure PayPal Checkout in EUR (€)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left 7 Columns: Customer & Order Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleStandardPayPalCheckout}
            className="space-y-6 rounded-sm border border-stone-300 bg-white p-6 shadow-xs sm:p-8"
          >
            <div>
              <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
                Online Booking &amp; Gift Store
              </span>
              <h1 className="mt-1 text-3xl font-semibold text-stone-950 sm:text-4xl">
                Complete Your Order
              </h1>
              <p className="mt-1 text-sm text-stone-600">
                Pay securely via PayPal or Debit/Credit Card. Your order details
                are logged securely with Clodagh Beresford Dunne.
              </p>
            </div>

            <div className="hidden" aria-hidden="true">
              <label htmlFor="checkout-website">Leave this blank</label>
              <input
                id="checkout-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xs border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Item Selector */}
            <div>
              <label
                htmlFor="checkout-item"
                className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
              >
                Selected Course, Workshop or Gift *
              </label>
              <select
                id="checkout-item"
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="mt-1.5 w-full rounded-xs border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:border-[#785a1e] focus:bg-white focus:outline-hidden"
              >
                <optgroup label="Courses, Retreats & Workshops">
                  {catalog
                    .filter((i) => i.itemType === "course")
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — {item.priceDisplay}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Framed Signed Poems, Broadsides & Gift Tokens">
                  {catalog
                    .filter((i) => i.itemType === "gift")
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — {item.priceDisplay}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>

            {/* Custom Denomination Picker for Bespoke Gift Token */}
            {selectedItem?.allowCustomAmount && (
              <div className="rounded-xs border border-[#e4d3b2] bg-[#fdfaf3] p-4">
                <label
                  htmlFor="checkout-custom-amount"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-[#785a1e]"
                >
                  Choose Gift Token Value (€ EUR) *
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {GIFT_DENOMINATIONS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setCustomUnitPrice(amt)}
                      className={`rounded-full px-4 py-1.5 font-sans text-xs font-bold transition ${
                        customUnitPrice === amt
                          ? "bg-stone-900 text-white"
                          : "border border-stone-300 bg-white text-stone-800 hover:border-stone-900"
                      }`}
                    >
                      €{amt}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs text-stone-600">
                    Or enter custom amount (€{selectedItem.unitPriceEur} – €2,000):
                  </span>
                  <input
                    id="checkout-custom-amount"
                    type="number"
                    min={selectedItem.unitPriceEur}
                    max={2000}
                    step={5}
                    value={customUnitPrice}
                    onChange={(e) =>
                      setCustomUnitPrice(
                        Number(e.target.value) || selectedItem.unitPriceEur
                      )
                    }
                    className="w-28 rounded-xs border border-stone-300 bg-white px-2.5 py-1 text-sm font-semibold text-stone-900"
                  />
                </div>
              </div>
            )}

            {/* Poem Picker */}
            {selectedItem?.allowPoemChoice && (
              <div className="rounded-xs border border-stone-200 bg-stone-50 p-4">
                <label
                  htmlFor="checkout-poem-choice"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Select Poem for Your Signed Print *
                </label>
                <select
                  id="checkout-poem-choice"
                  value={poemChoice}
                  onChange={(e) => setPoemChoice(e.target.value)}
                  className="mt-1.5 w-full rounded-xs border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                >
                  {poems.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                      {p.publication ? ` (${p.publication})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Quantity & Name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="checkout-quantity"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  {selectedItem?.itemType === "course"
                    ? "Places / Sessions *"
                    : "Quantity *"}
                </label>
                <input
                  id="checkout-quantity"
                  type="number"
                  min={1}
                  max={10}
                  required
                  aria-required="true"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-name"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Your Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  aria-required="true"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Jane Doe"
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-email"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Email Address (for Receipt) *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  aria-required="true"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Phone / WhatsApp{" "}
                  {selectedItem?.itemType === "course" ? "*" : "(Optional)"}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required={selectedItem?.itemType === "course"}
                  aria-required={selectedItem?.itemType === "course"}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="086 123 4567"
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            {selectedItem?.itemType === "gift" && (
              <div>
                <label
                  htmlFor="checkout-address"
                  className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
                >
                  Delivery / Postal Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  aria-required="true"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Full postal address including Eircode / Postcode (or write 'Digital PDF by Email' for digital gift tokens)"
                  className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="checkout-notes"
                className="block font-sans text-xs font-bold uppercase tracking-wider text-stone-700"
              >
                {selectedItem?.itemType === "course"
                  ? "Participant / Student Notes (Optional)"
                  : "Frame Finish / Notes (Optional)"}
              </label>
              <textarea
                id="checkout-notes"
                rows={3}
                value={dedicationNotes}
                onChange={(e) => setDedicationNotes(e.target.value)}
                placeholder={
                  selectedItem?.itemType === "course"
                    ? "E.g. student name, Higher/Ordinary Level, preferred January workshop date (Sat 23rd or Sun 24th Jan), or dietary requirements..."
                    : "E.g. preferred frame finish (black, natural oak, or warm white), or recipient name for a Gift Token..."
                }
                className="mt-1 w-full rounded-xs border border-stone-300 px-3 py-2 text-sm text-stone-900"
              />
            </div>

            {/* Mandatory Consumer Rights & GDPR Consent Checkbox */}
            <div className="flex items-start gap-2.5 rounded-xs border border-stone-200 bg-stone-50 p-3.5">
              <input
                id="checkout-terms"
                type="checkbox"
                required
                aria-required="true"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#785a1e]"
              />
              <label
                htmlFor="checkout-terms"
                className="text-xs leading-relaxed text-stone-700"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-[#785a1e] underline hover:text-stone-950"
                >
                  Terms of Sale &amp; Consumer Rights Notice
                </Link>{" "}
                (including statutory cooling-off rules for dated courses and
                signed/custom editions) and acknowledge the{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[#785a1e] underline hover:text-stone-950"
                >
                  Privacy Policy
                </Link>
                . *
              </label>
            </div>

            {/* PayPal Payment Buttons */}
            <div className="space-y-4 border-t border-stone-200 pt-6">
              {paypalClientId && termsAccepted && (
                <div className="space-y-2">
                  <p className="font-sans text-xs font-bold uppercase tracking-wider text-stone-600">
                    Instant PayPal / Card Checkout
                  </p>
                  <div ref={paypalContainerRef} className="min-h-[48px]" />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#0070ba] px-6 py-3.5 font-sans text-sm font-bold tracking-wide text-white shadow-sm transition hover:bg-[#003087] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Redirecting to PayPal...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Pay €{totalEur.toFixed(2)} EUR with PayPal / Card
                    </span>
                  </>
                )}
              </button>

              <p className="text-center text-xs text-stone-600">
                You will be directed to PayPal’s secure checkout for{" "}
                <strong>{site.email}</strong> where you can pay using your
                PayPal balance or any major Debit / Credit Card.
              </p>
            </div>
          </form>
        </div>

        {/* Right 5 Columns: Order Summary Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 space-y-6 rounded-sm border border-stone-300 bg-white/95 p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
                Order Summary
              </span>
              <span className="rounded-xs bg-stone-100 px-2.5 py-1 font-sans text-[11px] font-bold uppercase text-stone-700">
                {selectedItem?.categoryTitle}
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-stone-950">
                {selectedItem?.title}
              </h2>
              <p className="mt-1 text-sm italic text-stone-600">
                {selectedItem?.subtitle}
              </p>
              {selectedItem?.allowPoemChoice && poemChoice && (
                <p className="mt-2 rounded-xs bg-[#f5efe2] px-3 py-1.5 text-xs font-medium text-[#785a1e]">
                  Selected Poem: <strong>‘{poemChoice}’</strong>
                </p>
              )}
            </div>

            <div className="space-y-2.5 border-y border-stone-200 py-4 text-sm">
              <div className="flex justify-between text-stone-700">
                <span>Unit Price</span>
                <span className="font-semibold">
                  €{effectiveUnitPrice.toFixed(2)} EUR
                </span>
              </div>
              <div className="flex justify-between text-stone-700">
                <span>
                  {selectedItem?.itemType === "course" ? "Places" : "Quantity"}
                </span>
                <span className="font-semibold">× {quantity}</span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold text-stone-950">
                <span>Total Due</span>
                <span className="text-[#0070ba]">
                  €{totalEur.toFixed(2)} EUR
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-stone-600">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#785a1e]"
                  aria-hidden="true"
                />
                <span>
                  {selectedItem?.itemType === "course"
                    ? "Your place is reserved upon payment and Clodagh will email you full course details and directions."
                    : "Hand-signed by Clodagh Beresford Dunne and carefully packaged."}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0070ba]"
                  aria-hidden="true"
                />
                <span>
                  Protected by PayPal Buyer Protection. No card details are ever
                  stored on this website.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#785a1e]"
                  aria-hidden="true"
                />
                <span>
                  Questions before ordering? Email{" "}
                  <a
                    href={`mailto:${site.email}`}
                    className="underline hover:text-stone-950"
                  >
                    {site.email}
                  </a>{" "}
                  or WhatsApp {site.phone}.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ConvexClientProvider>
      <Suspense
        fallback={<div className="p-12 text-center">Loading checkout...</div>}
      >
        <CheckoutContent />
      </Suspense>
    </ConvexClientProvider>
  );
}
