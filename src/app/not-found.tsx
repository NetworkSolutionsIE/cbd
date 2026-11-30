import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <div className="rounded-sm border border-stone-300 bg-white/95 p-10 shadow-sm">
        <BookOpen
          className="mx-auto h-10 w-10 text-[#785a1e]"
          aria-hidden="true"
        />
        <span className="mt-4 block font-sans text-xs font-bold uppercase tracking-widest text-[#785a1e]">
          404 • Page Not Found
        </span>
        <h1 className="mt-2 text-4xl font-semibold text-stone-950">
          This Page Could Not Be Found
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-700">
          The page or poem you are looking for may have moved or is no longer
          available. You can explore published poems, upcoming workshops, or
          return home below.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-stone-950 px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#785a1e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            href="/poems"
            className="rounded-full border border-stone-400 bg-white px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-widest text-stone-900 transition hover:border-stone-950"
          >
            Read Poems
          </Link>
        </div>
      </div>
    </div>
  );
}
