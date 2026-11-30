"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <div className="rounded-sm border border-stone-300 bg-white/95 p-10 shadow-sm">
        <AlertCircle
          className="mx-auto h-10 w-10 text-amber-700"
          aria-hidden="true"
        />
        <span className="mt-4 block font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
          Unexpected Error
        </span>
        <h1 className="mt-2 text-3xl font-semibold text-stone-950">
          Something Went Wrong
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-700">
          We encountered a temporary problem loading this page. Please try again
          or return to the home page.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-full bg-stone-950 px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#785a1e]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="rounded-full border border-stone-400 bg-white px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-stone-900 transition hover:border-stone-950"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
