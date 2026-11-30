"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Mail, Printer } from "lucide-react";
import { getSiteData } from "@/lib/content";
import { IS_STATIC_EXPORT } from "@/lib/staticApi";

interface PublicReceipt {
  orderId: string;
  itemTitle: string;
  itemType: "course" | "gift";
  quantity: number;
  totalEur: number;
  status: "pending_payment" | "paid" | "fulfilled" | "cancelled";
  poemChoice?: string;
  createdAt: string;
}

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || searchParams.get("custom") || "";
  const receiptToken = searchParams.get("token") || "";
  const site = getSiteData();

  const [receipt, setReceipt] = useState<PublicReceipt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReceipt() {
      if (!orderId || !receiptToken || IS_STATIC_EXPORT) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `/api/orders?id=${encodeURIComponent(orderId)}&token=${encodeURIComponent(
            receiptToken
          )}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.receipt) {
            setReceipt(data.receipt);
          }
        }
      } catch {
        // Ignore non-critical display errors
      } finally {
        setLoading(false);
      }
    }

    loadReceipt();
  }, [orderId, receiptToken]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
      <div className="rounded-sm border border-stone-300 bg-white p-8 shadow-md sm:p-12">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <span className="mt-4 font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
            Order &amp; Booking Confirmation
          </span>
          <h1 className="mt-2 text-4xl font-semibold text-stone-950">
            Thank You for Your Order
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-stone-700">
            {receipt?.status === "paid"
              ? "Your PayPal payment and order details have been confirmed and logged with Clodagh Beresford Dunne."
              : "Thank you — your order reference has been logged and will be confirmed as paid once PayPal confirmation is received."}{" "}
            Clodagh will be in touch shortly to confirm your{" "}
            {receipt?.itemType === "course"
              ? "course/workshop place and welcome notes"
              : "signed edition, gift token dispatch, or booking details"}
            .
          </p>
        </div>

        {orderId && (!receipt || IS_STATIC_EXPORT) && (
          <p className="mt-6 rounded-xs border border-stone-200 bg-[#faf9f6] p-4 text-center font-sans text-xs font-bold uppercase tracking-wider text-stone-600">
            Order Reference: {orderId}
          </p>
        )}

        {!loading && receipt && (
          <div className="mt-8 space-y-4 rounded-xs border border-stone-200 bg-[#faf9f6] p-6 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-stone-600">
                Order Reference: {receipt.orderId}
              </span>
              <span
                className={`rounded-full px-3 py-0.5 font-sans text-[11px] font-bold uppercase text-white ${
                  receipt.status === "paid" || receipt.status === "fulfilled"
                    ? "bg-emerald-700"
                    : "bg-stone-700"
                }`}
              >
                {receipt.status === "paid"
                  ? `Paid via PayPal (€${receipt.totalEur.toFixed(2)} EUR)`
                  : `Order Logged (€${receipt.totalEur.toFixed(2)} EUR)`}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-stone-500">Item</p>
                <p className="font-semibold text-stone-950">
                  {receipt.itemTitle}
                </p>
                {receipt.poemChoice && (
                  <p className="text-xs italic text-[#785a1e]">
                    Poem: ‘{receipt.poemChoice}’
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-stone-500">Quantity &amp; Total</p>
                <p className="font-semibold text-stone-950">
                  × {receipt.quantity} — €{receipt.totalEur.toFixed(2)} EUR
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 border-t border-stone-200 pt-6">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-stone-800 hover:border-stone-900"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Receipt</span>
          </button>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-stone-800 hover:border-stone-900"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Email Clodagh</span>
          </a>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-stone-950 px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-white hover:bg-[#785a1e]"
          >
            <span>Return to Home</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={<div className="p-12 text-center">Loading confirmation...</div>}
    >
      <CheckoutSuccessContent />
    </Suspense>
  );
}
