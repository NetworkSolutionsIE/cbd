import React from "react";
import { getSiteData } from "@/lib/content";

export const metadata = {
  title: "Gallery — “Beyond the page...” | Clodagh Beresford Dunne",
  description:
    "Photographs of readings, awards, workshops, and literary appearances by Irish poet Clodagh Beresford Dunne.",
};

export default function GalleryPage() {
  const site = getSiteData();

  return (
    <div className="py-12">
      {/* Signature Scrolling-Style Display Banner from cbd-gallery.png */}
      <div className="overflow-hidden border-y border-stone-300/80 bg-white/80 py-8">
        <p className="whitespace-nowrap text-center text-4xl tracking-tight text-stone-950 sm:text-6xl md:text-7xl">
          “Beyond the page.....” * “Beyond the page.....” * “Beyond the
          page.....”
        </p>
      </div>

      <div className="mx-auto max-w-6xl px-6 pt-14 pb-8 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {site.gallery.map((item) => (
            <figure
              key={item.id}
              className="group flex flex-col justify-between overflow-hidden rounded-sm border border-stone-300 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="aspect-4/3 overflow-hidden bg-stone-100">
                <img
                  src={item.src}
                  alt={item.caption}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <figcaption className="p-6">
                <h2 className="text-xl font-semibold text-stone-950">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Featured Artwork by Bríd Kenneally */}
        {site.artwork && (
          <section className="mt-20 border-t border-stone-300 pt-14">
            <div className="mx-auto max-w-2xl text-center">
              <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#9a7b38]">
                Artwork &amp; Acknowledgements
              </span>
              <h2 className="mt-2 text-3xl font-semibold text-stone-950 sm:text-4xl">
                Seascapes &amp; Landscapes by {site.artwork.artist}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-stone-700">
                {site.artwork.bio}
              </p>
              <a
                href={site.artwork.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block font-sans text-xs font-bold uppercase tracking-widest text-[#9a7b38] underline underline-offset-4 hover:text-stone-950"
              >
                Visit {site.artwork.artist} on Facebook →
              </a>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5">
              {site.artwork.pieces.map((piece, idx) => (
                <figure
                  key={idx}
                  className="group overflow-hidden rounded-sm border border-stone-300 bg-white shadow-xs"
                >
                  <div className="aspect-square overflow-hidden bg-stone-100">
                    <img
                      src={piece.src}
                      alt={`${piece.title} by ${site.artwork.artist}`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="p-2.5 text-center text-xs text-stone-700">
                    <span className="font-medium">{piece.title}</span>
                    <span className="block text-[11px] italic text-stone-500">
                      {site.artwork.artist}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

