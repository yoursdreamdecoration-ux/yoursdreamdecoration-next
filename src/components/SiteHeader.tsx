"use client";

import Link from "next/link";
import { ChevronDown, MapPin, Search, User } from "lucide-react";
import { CATEGORIES, SITE_INFO } from "@/lib/catalog";

const CATEGORY_PREVIEW_IMG: Record<string, string> = {
  "couples-special": "/uploads/services/bedroom_decor.png",
  "kids-special": "/uploads/services/barbie_disco.png",
  "adults-decorations": "/uploads/services/ring_decor.png",
  "wedding-decoration": "/uploads/services/blush_arch.png",
  "premium-setup": "/uploads/services/ring_decor.png",
  "festival-decoration": "/uploads/services/barbie_disco.png",
};

export default function SiteHeader({ activeSlug }: { activeSlug?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-pink-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-3">
        {/* Brand Logo + Tagline */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 leading-tight">
          <img
            src="/uploads/logo/logo.jpg"
            alt={SITE_INFO.brandName}
            className="h-11 w-11 rounded-xl border border-pink-100 bg-white object-contain p-0.5 shadow-sm md:h-12 md:w-12"
          />
          <div className="flex flex-col">
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 bg-clip-text text-lg font-extrabold tracking-tight text-transparent md:text-xl">
              {SITE_INFO.brandName}
            </span>
            <span className="text-[9px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
              {SITE_INFO.tagline}
            </span>
          </div>
        </Link>

        {/* Search Bar */}
        <div className="hidden max-w-xl flex-1 items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-2 md:flex">
          <Search className="mr-2.5 h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            placeholder="What are you celebrating? (e.g. Birthday, Anniversary)"
            className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-3">
          <button className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:flex">
            <MapPin className="h-3.5 w-3.5 text-pink-500" />
            Delhi NCR
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2 text-xs font-bold text-white shadow-md hover:opacity-95"
          >
            <User className="h-3.5 w-3.5" />
            Login
          </Link>
        </div>
      </div>

      {/* Subheader Category Nav with Dropdown Arrows & Image Previews */}
      <nav className="border-t border-slate-100 bg-white">
        <div className="no-scrollbar mx-auto flex max-w-[1400px] items-center gap-5 overflow-x-auto px-5 py-2.5 text-xs font-semibold text-slate-700 md:overflow-visible">
          <Link
            href="/all-decorations"
            className={`shrink-0 transition ${
              activeSlug === "all" ? "font-bold text-pink-600" : "hover:text-violet-600"
            }`}
          >
            All Decorations
          </Link>

          {CATEGORIES.map((cat, idx) => {
            const activeSubs = cat.subcategories.filter((s) => s.isActive);
            const previewImg = CATEGORY_PREVIEW_IMG[cat.slug] ?? "/uploads/services/barbie_disco.png";
            const alignRight = idx >= CATEGORIES.length - 3;

            return (
              <div key={cat.slug} className="group relative shrink-0">
                <Link
                  href={`/decorations/${cat.slug}`}
                  className={`inline-flex items-center gap-1 py-1 transition ${
                    activeSlug === cat.slug
                      ? "font-bold text-pink-600"
                      : "hover:text-violet-600"
                  }`}
                >
                  <span>{cat.name}</span>
                  {cat.subcategories.length > 0 && (
                    <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-hover:rotate-180" />
                  )}
                </Link>

                {/* Desktop Dropdown Menu with Subcategories & Preview Card */}
                {cat.subcategories.length > 0 && (
                  <div
                    className={`pointer-events-none invisible absolute top-full z-50 w-[340px] max-w-[92vw] pt-2 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100 ${
                      alignRight ? "right-0" : "left-0"
                    }`}
                  >
                    <div className="grid grid-cols-[1.15fr_0.85fr] gap-3 rounded-2xl border border-pink-100 bg-white p-3.5 shadow-2xl">
                      <ul className="space-y-1">
                        {cat.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              href={`/decorations/${cat.slug}/${sub.slug}`}
                              className={`block rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                                sub.isActive
                                  ? "text-slate-700 hover:bg-violet-50 hover:text-violet-700"
                                  : "text-slate-400 hover:bg-slate-50"
                              }`}
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={`/decorations/${cat.slug}`}
                        className="flex flex-col overflow-hidden rounded-xl border border-slate-100 bg-slate-50 hover:shadow-md"
                      >
                        <img
                          src={previewImg}
                          alt={cat.name}
                          className="h-28 w-full object-cover"
                        />
                        <div className="p-2 text-center">
                          <p className="text-[11px] font-bold text-slate-800">{cat.name}</p>
                          <p className="text-[10px] text-violet-600">
                            {activeSubs.length} themes →
                          </p>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
