"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, Sparkles, ShoppingBag } from "lucide-react";
import {
  getOfferingCategories,
  getGiftCategories,
  getPoems,
  featuredOfferingLinks,
} from "@/lib/content";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const [giftsOpen, setGiftsOpen] = useState(false);

  const offerings = getOfferingCategories();
  const gifts = getGiftCategories();
  const poemCount = getPoems().length;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleMenuKeyDown = (
    e: React.KeyboardEvent,
    closeFn: () => void
  ) => {
    if (e.key === "Escape") {
      closeFn();
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-300/70 bg-[#ecebe9]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Link
          href="/"
          className="text-xl tracking-tight text-stone-900 transition hover:text-[#785a1e] sm:text-2xl"
        >
          Clodagh Beresford Dunne Poet
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-5 text-[17px] text-stone-800 lg:flex xl:gap-7 xl:text-[18px]"
        >
          <Link
            href="/"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/") && pathname === "/"
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            Home
          </Link>

          <Link
            href="/about"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/about")
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            About
          </Link>

          <Link
            href="/poems"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/poems")
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            Poems
          </Link>

          {/* Work With Me Dropdown */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => setWorkOpen(true)}
            onMouseLeave={() => setWorkOpen(false)}
            onKeyDown={(e) => handleMenuKeyDown(e, () => setWorkOpen(false))}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setWorkOpen(false);
              }
            }}
          >
            <Link
              href="/work-with-me"
              className={`pb-0.5 transition hover:text-stone-950 ${
                isActive("/work-with-me")
                  ? "border-b border-stone-900 font-medium text-stone-950"
                  : ""
              }`}
            >
              Work With Me
            </Link>
            <button
              type="button"
              aria-expanded={workOpen}
              aria-haspopup="true"
              aria-controls="nav-work-menu"
              aria-label="Toggle Work With Me submenu"
              onClick={() => setWorkOpen((prev) => !prev)}
              className="ml-0.5 rounded-xs p-1 text-stone-700 transition hover:text-stone-950"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  workOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {workOpen && (
              <div id="nav-work-menu" className="absolute left-0 top-full w-80 pt-2">
                <div className="rounded-sm border border-stone-300/90 bg-white py-2 shadow-xl">
                  <div className="border-b border-stone-100 px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-[#785a1e]">
                    Courses, Workshops &amp; Bookings
                  </div>
                  <Link
                    href="/work-with-me"
                    onClick={() => setWorkOpen(false)}
                    className="block border-b border-stone-100 px-4 py-2.5 text-sm font-medium text-stone-900 transition hover:bg-stone-50"
                  >
                    All ‘Work With Me’ Offerings →
                  </Link>
                  {offerings.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/work-with-me/${cat.slug}`}
                      onClick={() => setWorkOpen(false)}
                      className="block px-4 py-2 text-[13.5px] uppercase tracking-wide text-stone-700 transition hover:bg-stone-100/80 hover:text-stone-950"
                    >
                      {cat.title}
                    </Link>
                  ))}
                  {featuredOfferingLinks.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setWorkOpen(false)}
                      className="block border-t border-stone-100 px-4 py-2 text-[13.5px] uppercase tracking-wide text-[#785a1e] transition hover:bg-stone-100/80 hover:text-stone-950"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Buy / Gifts Dropdown */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => setGiftsOpen(true)}
            onMouseLeave={() => setGiftsOpen(false)}
            onKeyDown={(e) => handleMenuKeyDown(e, () => setGiftsOpen(false))}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setGiftsOpen(false);
              }
            }}
          >
            <Link
              href="/buy-gifts"
              className={`pb-0.5 transition hover:text-stone-950 ${
                isActive("/buy-gifts")
                  ? "border-b border-stone-900 font-medium text-stone-950"
                  : ""
              }`}
            >
              Buy &amp; Gifts
            </Link>
            <button
              type="button"
              aria-expanded={giftsOpen}
              aria-haspopup="true"
              aria-controls="nav-gifts-menu"
              aria-label="Toggle Buy and Gifts submenu"
              onClick={() => setGiftsOpen((prev) => !prev)}
              className="ml-0.5 rounded-xs p-1 text-stone-700 transition hover:text-stone-950"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  giftsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {giftsOpen && (
              <div id="nav-gifts-menu" className="absolute left-0 top-full w-72 pt-2">
                <div className="rounded-sm border border-stone-300/90 bg-white py-2 shadow-xl">
                  <div className="border-b border-stone-100 px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-[#785a1e]">
                    Signed Editions &amp; Vouchers
                  </div>
                  <Link
                    href="/buy-gifts"
                    onClick={() => setGiftsOpen(false)}
                    className="block border-b border-stone-100 px-4 py-2.5 text-sm font-medium text-stone-900 transition hover:bg-stone-50"
                  >
                    All Signed Editions &amp; Gift Tokens →
                  </Link>
                  {gifts.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/buy-gifts/${cat.slug}`}
                      onClick={() => setGiftsOpen(false)}
                      className="block px-4 py-2.5 text-[13.5px] uppercase tracking-wide text-stone-700 transition hover:bg-stone-100/80 hover:text-stone-950"
                    >
                      {cat.categoryTitle}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/gallery"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/gallery")
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            Gallery
          </Link>

          <Link
            href="/news-events"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/news-events")
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            News &amp; Events
          </Link>

          <Link
            href="/testimonials"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/testimonials")
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            Testimonials
          </Link>

          <Link
            href="/contact"
            className={`pb-0.5 transition hover:text-stone-950 ${
              isActive("/contact")
                ? "border-b border-stone-900 font-medium text-stone-950"
                : ""
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="inline-flex items-center justify-center rounded-md p-2 text-stone-800 hover:bg-stone-200/60 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile Navigation"
          onKeyDown={(e) => handleMenuKeyDown(e, () => setMobileOpen(false))}
          className="border-t border-stone-300 bg-[#f5f4f2] px-6 py-5 lg:hidden"
        >
          <div className="flex flex-col space-y-3 text-lg text-stone-900">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="py-1 font-medium"
            >
              Home
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="py-1 font-medium"
            >
              About
            </Link>
            <Link
              href="/poems"
              onClick={() => setMobileOpen(false)}
              className="py-1 font-medium"
            >
              Poems (All {poemCount} Published Works)
            </Link>

            <div className="border-t border-stone-300/70 pt-3">
              <Link
                href="/work-with-me"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-1.5 font-semibold text-[#785a1e]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Work With Me</span>
              </Link>
              <div className="mt-2 ml-3 flex flex-col space-y-2 border-l-2 border-stone-300 pl-3 text-sm text-stone-700">
                {offerings.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/work-with-me/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="py-0.5 hover:text-stone-950"
                  >
                    {cat.title}
                  </Link>
                ))}
                {featuredOfferingLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-0.5 text-[#785a1e] hover:text-stone-950"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-stone-300/70 pt-3">
              <Link
                href="/buy-gifts"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-1.5 font-semibold text-[#785a1e]"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Buy &amp; Gifts</span>
              </Link>
              <div className="mt-2 ml-3 flex flex-col space-y-2 border-l-2 border-stone-300 pl-3 text-sm text-stone-700">
                {gifts.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/buy-gifts/${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="py-0.5 hover:text-stone-950"
                  >
                    {cat.categoryTitle}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-2.5 border-t border-stone-300/70 pt-3">
              <Link
                href="/gallery"
                onClick={() => setMobileOpen(false)}
                className="py-1 font-medium"
              >
                Gallery
              </Link>
              <Link
                href="/news-events"
                onClick={() => setMobileOpen(false)}
                className="py-1 font-medium"
              >
                News &amp; Events
              </Link>
              <Link
                href="/testimonials"
                onClick={() => setMobileOpen(false)}
                className="py-1 font-medium"
              >
                Testimonials
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="py-1 font-medium"
              >
                Contact
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
