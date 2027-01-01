import Link from "next/link";
import {
  ChevronDown,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget";
import PromoPopup from "@/components/PromoPopup";
import SiteHeader from "@/components/SiteHeader";
import { CATEGORIES, SERVICES, SITE_INFO } from "@/lib/catalog";

const OCCASIONS = [
  { name: "Birthday", bg: "#FFE8F0", img: "/uploads/services/barbie_disco.png" },
  { name: "Anniversary", bg: "#F3E8FF", img: "/uploads/services/ring_decor.png" },
  { name: "Baby Shower", bg: "#E0F2FE", img: "/uploads/services/blush_arch.png" },
  { name: "Romantic", bg: "#FCE7F3", img: "/uploads/services/bedroom_decor.png" },
  { name: "Kids Party", bg: "#FEF3C7", img: "/uploads/services/barbie_disco.png" },
  { name: "Proposal", bg: "#EDE9FE", img: "/uploads/services/ring_decor.png" },
];

const SECTION_CONFIG = [
  { title: "Birthday Decoration", slug: "kids-special", sub: "kids-birthday-decoration" },
  { title: "Anniversary Decoration", slug: "couples-special", sub: "anniversary-decoration" },
  { title: "Baby Shower & Welcome Baby", slug: "kids-special", sub: "baby-shower" },
  { title: "Romantic & Proposal", slug: "couples-special", sub: "romantic-decoration" },
  { title: "Car Boot Decoration", slug: "adults-decorations", sub: "car-boot-decoration" },
  { title: "Bachelorette Party", slug: "adults-decorations", sub: "bachelorette" },
];

const FEATURED_SECTIONS = SECTION_CONFIG.map((cfg) => {
  const bySub = SERVICES.filter((s) => s.subcategorySlug === cfg.sub);
  const pool = bySub.length >= 5 ? bySub : [...bySub, ...SERVICES.filter((s) => s.categorySlug === cfg.slug && s.subcategorySlug !== cfg.sub)];
  return {
    title: cfg.title,
    slug: cfg.slug,
    sub: cfg.sub,
    items: pool.slice(0, 5),
  };
});

const REVIEWS = [
  {
    name: "Priya Sharma",
    rating: 5,
    text: "Amazing balloon setup for my daughter's birthday! The team arrived on time and the finishing was beyond expectations.",
  },
  {
    name: "Rahul Verma",
    rating: 5,
    text: "Booked a romantic anniversary room setup in Noida. Everything looked classy and exactly like the photos!",
  },
  {
    name: "Ananya Gupta",
    rating: 5,
    text: "Super smooth booking on WhatsApp and very affordable pricing. Will definitely book YoursDreamDecoration again.",
  },
];

function getDiscount(oldPrice: number, price: number) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export default function HomePage() {
  const waUrl = `https://api.whatsapp.com/send?phone=${SITE_INFO.whatsapp}&text=${encodeURIComponent(
    `Hello! I want to book a decoration with ${SITE_INFO.brandName}.`
  )}`;

  return (
    <div className="min-h-screen bg-[#fdf8ff] text-slate-900">
      <SiteHeader />

      {/* === FULL-WIDTH SPLIT HERO SECTION === */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-100 via-pink-50 to-amber-50">
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-5 py-8 md:grid-cols-12 md:py-12">
          {/* Left: Headline, Subtext & CTAs */}
          <div className="space-y-5 text-center md:col-span-6 md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white/80 px-3.5 py-1 text-xs font-bold text-violet-700 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-pink-500" />
              Same-Day Setup in 2–3 Hrs • Delhi NCR
            </span>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Make Every Moment{" "}
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-500 bg-clip-text text-transparent">
                Magical
              </span>
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-600 md:mx-0 md:text-base">
              Premium balloon & surprise decorations for birthdays, anniversaries,
              baby showers, proposals & weddings across Delhi, Noida, Gurgaon,
              Ghaziabad & Faridabad.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <Link
                href="/all-decorations"
                className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
              >
                Explore 250+ Setups →
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-violet-200 bg-white px-6 py-3 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
              >
                Book on WhatsApp
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 pt-2 text-xs font-semibold text-slate-600 md:justify-start">
              <span>⭐ 4.9/5 Google Rating</span>
              <span>🎈 250+ Curated Setups</span>
              <span>🏷️ Code: <strong className="text-pink-600">DREAM10</strong></span>
            </div>
          </div>

          {/* Right: Full Showcase Image */}
          <div className="md:col-span-6">
            <Link href="/all-decorations" className="block overflow-hidden rounded-3xl border-4 border-white/80 bg-white shadow-2xl">
              <img
                src="/uploads/banners/hero_banner.png"
                alt="YoursDreamDecoration Hero Banner"
                className="block h-[300px] w-full object-cover object-center sm:h-[360px] md:h-[410px]"
              />
            </Link>
          </div>
        </div>

        {/* Wavy Bottom Divider */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="pointer-events-none relative z-10 -mt-2 block h-10 w-full fill-[#fdf8ff] md:h-14"
        >
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" />
        </svg>
      </section>

      {/* === OCCASION GRID === */}
      <section id="occasions" className="mx-auto max-w-[1400px] px-5 py-12 animate-fade-up">
        <h2 className="mb-6 text-center text-2xl font-extrabold text-slate-900 md:text-3xl">
          Make Every Occasion Extra Special
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {OCCASIONS.map((occ) => (
            <a
              key={occ.name}
              href="#sections"
              style={{ backgroundColor: occ.bg }}
              className="group overflow-hidden rounded-2xl p-3 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-white">
                <img
                  src={occ.img}
                  alt={occ.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <p className="mt-2.5 text-sm font-bold text-slate-800">{occ.name}</p>
            </a>
          ))}
        </div>
      </section>

      {/* === CATEGORY PRODUCT SECTIONS (Matches PHP Card Design) === */}
      <div id="sections" className="space-y-12 pb-16">
        {FEATURED_SECTIONS.map((sec) => (
          <section key={sec.title} className="mx-auto max-w-[1400px] px-5 animate-fade-up">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-slate-900 md:text-2xl">
                <span className="inline-block h-6 w-1 rounded-full bg-gradient-to-b from-violet-600 to-pink-500" />
                {sec.title}
              </h2>
              <Link
                href={`/decorations/${sec.slug}?sub=${sec.sub}`}
                className="text-sm font-bold text-violet-600 hover:underline"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {sec.items.map((item) => {
                const discount = getDiscount(item.oldPrice, item.price);
                const href = `/service/${item.slug}`;
                return (
                  <div
                    key={item.slug}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    <Link href={href} className="relative block aspect-square overflow-hidden bg-slate-100">
                      {discount > 0 && (
                        <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-pink-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                          {discount}% OFF
                        </span>
                      )}
                      <img
                        src={item.img}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col p-3.5">
                      <Link href={href} className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-violet-600">
                        {item.title}
                      </Link>
                      <div className="mt-auto pt-3">
                        <div className="mb-2.5 flex items-baseline gap-2">
                          <span className="text-xs text-slate-400 line-through">
                            ₹{item.oldPrice.toLocaleString("en-IN")}
                          </span>
                          <span className="text-base font-extrabold text-violet-600">
                            ₹{item.price.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <Link
                          href={href}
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
        ))}
      </div>

      {/* === TESTIMONIALS / GOOGLE REVIEWS MARQUEE === */}
      <section className="overflow-hidden border-t border-pink-100 bg-white py-14">
        <div className="mx-auto max-w-[1400px] px-5">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
              Real Stories | Real Work
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Real stories from our happy families
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-bold text-amber-700">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-black text-blue-600 shadow-sm">
                G
              </span>
              <span>4.9/5</span>
              <span className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span className="text-xs font-medium text-slate-500">(100+ Reviews)</span>
            </div>
          </div>
        </div>

        <div className="animate-marquee gap-5 px-5">
          {[...REVIEWS, ...REVIEWS].map((r, idx) => (
            <div
              key={`${r.name}-${idx}`}
              className="w-[320px] shrink-0 rounded-2xl border border-slate-100 bg-slate-50 p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-pink-500 text-sm font-bold text-white">
                  {r.name[0]}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.name}</p>
                  <div className="flex">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* === 4-COLUMN FOOTER === */}
      <footer className="bg-[#1b1026] text-slate-300">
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

      {/* Floating Call (bottom-left) & WhatsApp (bottom-right above chatbot) */}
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

      <PromoPopup />
      <ChatbotWidget />
    </div>
  );
}
