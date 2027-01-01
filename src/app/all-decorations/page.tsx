"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Phone, SlidersHorizontal } from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget";
import Pagination from "@/components/Pagination";
import SiteHeader from "@/components/SiteHeader";
import { CATEGORIES, SERVICES, SITE_INFO } from "@/lib/catalog";

type SetupFilter = "all" | "indoor" | "outdoor";
type PriceFilter = "all" | "under-2500" | "2500-3500" | "above-3500";

function getSetupType(slug: string): "indoor" | "outdoor" {
  if (slug.includes("arch") || slug.includes("ring")) return "outdoor";
  return "indoor";
}

export default function AllDecorationsPage() {
  const [setupFilter, setSetupFilter] = useState<SetupFilter>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [page, setPage] = useState(1);
  const perPage = 20;

  const filteredServices = useMemo(() => {
    return SERVICES.filter((svc) => {
      const setup = getSetupType(svc.slug);
      if (setupFilter !== "all" && setup !== setupFilter) return false;
      if (priceFilter === "under-2500" && svc.price >= 2500) return false;
      if (priceFilter === "2500-3500" && (svc.price < 2500 || svc.price > 3500)) return false;
      if (priceFilter === "above-3500" && svc.price <= 3500) return false;
      return true;
    });
  }, [setupFilter, priceFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / perPage));
  const pagedServices = filteredServices.slice((page - 1) * perPage, page * perPage);

  const waUrl = `https://api.whatsapp.com/send?phone=${SITE_INFO.whatsapp}&text=${encodeURIComponent(
    `Hello! I am exploring decorations on ${SITE_INFO.brandName}.`
  )}`;

  return (
    <div className="min-h-screen bg-[#fdf8ff] text-slate-900">
      <SiteHeader activeSlug="all" />

      <main className="mx-auto max-w-[1400px] px-5 py-10 animate-fade-up">
        <nav className="mb-4 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-violet-600">Home</Link>
          <span>/</span>
          <span className="font-semibold text-violet-700">All Decorations</span>
        </nav>

        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 md:text-3xl">
          <span className="inline-block h-7 w-1 rounded-full bg-gradient-to-b from-violet-600 to-pink-500" />
          All Decorations
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Browse curated balloon decoration packages across Delhi NCR.
        </p>

        {/* Single-Row Scrollable Category Pills */}
        <div className="no-scrollbar mt-6 flex flex-nowrap gap-2 overflow-x-auto pb-1">
          <Link
            href="/all-decorations"
            className="shrink-0 whitespace-nowrap rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-1.5 text-xs font-bold text-white shadow-sm"
          >
            All
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/decorations/${cat.slug}`}
              className="shrink-0 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-violet-400 hover:text-violet-600"
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Filter Bar: Indoor / Outdoor & Price */}
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <SlidersHorizontal className="h-4 w-4 text-violet-600" />
            Filters:
          </div>

          {/* Setup Type Filter */}
          <div className="flex items-center gap-1.5">
            {(["all", "indoor", "outdoor"] as SetupFilter[]).map((type) => (
              <button
                key={type}
                onClick={() => setSetupFilter(type)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                  setupFilter === type
                    ? "bg-violet-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300"
                }`}
              >
                {type === "all" ? "All Setups" : type}
              </button>
            ))}
          </div>

          {/* Price Filter */}
          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-violet-500"
          >
            <option value="all">All Prices</option>
            <option value="under-2500">Under ₹2,500</option>
            <option value="2500-3500">₹2,500 – ₹3,500</option>
            <option value="above-3500">Above ₹3,500</option>
          </select>

          <span className="ml-auto text-xs font-medium text-slate-500">
            Showing {filteredServices.length} packages
          </span>
        </div>

        {/* Product Grid */}
        {filteredServices.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No decorations match this filter.
            </p>
            <button
              onClick={() => {
                setSetupFilter("all");
                setPriceFilter("all");
              }}
              className="mt-3 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-5 py-2 text-xs font-bold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {pagedServices.map((svc) => {
              const discount = Math.round(((svc.oldPrice - svc.price) / svc.oldPrice) * 100);
              const setupType = getSetupType(svc.slug);
              return (
                <div
                  key={svc.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                >
                  <Link href={`/service/${svc.slug}`} className="relative block aspect-square overflow-hidden bg-slate-100">
                    <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-pink-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                      {discount}% OFF
                    </span>
                    <span className="absolute top-2.5 right-2.5 z-10 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-700 shadow">
                      {setupType}
                    </span>
                    <img
                      src={svc.img}
                      alt={svc.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="text-[11px] font-semibold text-violet-600">
                      {svc.categoryName}
                    </p>
                    <Link href={`/service/${svc.slug}`} className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900 hover:text-violet-600">
                      {svc.title}
                    </Link>
                    <div className="mt-auto pt-3">
                      <div className="mb-2.5 flex items-baseline gap-2">
                        <span className="text-xs text-slate-400 line-through">
                          ₹{svc.oldPrice.toLocaleString("en-IN")}
                        </span>
                        <span className="text-base font-extrabold text-violet-600">
                          ₹{svc.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <Link
                        href={`/service/${svc.slug}`}
                        className="block w-full rounded-full bg-gradient-to-r from-violet-600 to-pink-500 py-2 text-center text-xs font-bold text-white shadow-md transition hover:opacity-95"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          onChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </main>

      {/* === 4-COLUMN FOOTER === */}
      <footer className="mt-12 bg-[#1b1026] text-slate-300">
        <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-extrabold text-white">{SITE_INFO.brandName}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {SITE_INFO.tagline}. Premium balloon &amp; event decoration service
              for birthdays, anniversaries, baby showers, proposals &amp; weddings.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
            >
              WhatsApp Us
            </a>
          </div>
          <div>
            <p className="mb-3 text-sm font-bold text-white">Quick Links</p>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/all-decorations" className="hover:text-white">All Decorations</Link></li>
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-bold text-white">Our Services</p>
            <ul className="space-y-2 text-xs text-slate-400">
              {CATEGORIES.slice(0, 4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/decorations/${c.slug}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-bold text-white">Contact Us</p>
            <p className="text-xs text-slate-400">{SITE_INFO.phone}</p>
            <p className="mt-2 text-xs text-slate-400">
              Serving In: Delhi | Noida | Gurgaon | Ghaziabad | Faridabad
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
          © 2027 {SITE_INFO.brandName}. All rights reserved.
        </div>
      </footer>

      {/* Floating Call & WhatsApp Buttons */}
      <a
        href={`tel:${SITE_INFO.phone.replace(/[\s-]/g, "")}`}
        aria-label="Call Now"
        className="fixed bottom-5 left-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-xl transition hover:scale-105"
      >
        <Phone className="h-6 w-6" />
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="fixed right-5 bottom-20 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-xs font-extrabold text-white shadow-xl transition hover:scale-105"
      >
        WA
      </a>

      <ChatbotWidget />
    </div>
  );
}
