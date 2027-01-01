"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ServiceItem } from "@/lib/catalog";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RelatedProductsRow({
  items,
}: {
  items: ServiceItem[];
}) {
  const [displayed, setDisplayed] = useState<ServiceItem[]>(() => items.slice(0, 10));
  const rowRef = useRef<HTMLDivElement>(null);

  // Shuffle on every client refresh so order is always random
  useEffect(() => {
    setDisplayed(shuffleArray(items).slice(0, 10));
  }, [items]);

  const scrollRow = (dir: -1 | 1) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  if (displayed.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 md:text-2xl">
          <span className="inline-block h-6 w-1 rounded-full bg-gradient-to-b from-violet-600 to-pink-500" />
          You May Also Like
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => scrollRow(-1)}
            aria-label="Scroll left"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-violet-400 hover:text-violet-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scrollRow(1)}
            aria-label="Scroll right"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-violet-400 hover:text-violet-600"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Responsive horizontal scroll: 2 on Mobile, 3 on Tablet, 4 on PC, up to 10 items */}
      <div
        ref={rowRef}
        className="no-scrollbar flex flex-nowrap gap-4 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory"
      >
        {displayed.map((r) => {
          const rDisc = Math.round(((r.oldPrice - r.price) / r.oldPrice) * 100);
          return (
            <div
              key={r.slug}
              className="group flex w-[calc(50%-8px)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:w-[calc(33.333%-11px)] lg:w-[calc(25%-12px)]"
            >
              <Link href={`/service/${r.slug}`} className="relative block aspect-square overflow-hidden bg-slate-100">
                {rDisc > 0 && (
                  <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-pink-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                    {rDisc}% OFF
                  </span>
                )}
                <img
                  src={r.img}
                  alt={r.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-3.5">
                <Link href={`/service/${r.slug}`} className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-violet-600">
                  {r.title}
                </Link>
                <div className="mt-auto pt-3">
                  <div className="mb-2.5 flex items-baseline gap-2">
                    <span className="text-xs text-slate-400 line-through">
                      ₹{r.oldPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-base font-extrabold text-violet-600">
                      ₹{r.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <Link
                    href={`/service/${r.slug}`}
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
    </section>
  );
}
