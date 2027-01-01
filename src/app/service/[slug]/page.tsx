import { Suspense } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget";
import RelatedProductsRow from "@/components/RelatedProductsRow";
import SiteHeader from "@/components/SiteHeader";
import { CATEGORIES, SERVICES, SITE_INFO } from "@/lib/catalog";

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const svc = SERVICES.find((s) => s.slug === slug) ?? SERVICES[0];
  const discount = Math.round(((svc.oldPrice - svc.price) / svc.oldPrice) * 100);
  const savings = svc.oldPrice - svc.price;
  const related = SERVICES.filter(
    (s) => s.slug !== svc.slug && s.subcategorySlug === svc.subcategorySlug
  );

  const waUrl = `https://api.whatsapp.com/send?phone=${SITE_INFO.whatsapp}&text=${encodeURIComponent(
    `Hello! I am interested in booking the "${svc.title}" package on ${SITE_INFO.brandName}.`
  )}`;

  return (
    <>
      <SiteHeader activeSlug={svc.categorySlug} />

      <main className="mx-auto max-w-[1400px] px-5 py-8 animate-fade-up">
        <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-violet-600">Home</Link>
          <span>/</span>
          <Link href={`/decorations/${svc.categorySlug}`} className="hover:text-violet-600">
            {svc.categoryName}
          </Link>
          <span>/</span>
          <span className="font-semibold text-violet-700">{svc.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          {/* Left Sticky Gallery */}
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
              <span className="absolute top-4 left-4 z-10 rounded-full bg-pink-500 px-3 py-1 text-xs font-bold text-white shadow">
                {discount}% OFF
              </span>
              <img
                src={svc.img}
                alt={svc.title}
                className="aspect-square w-full object-cover"
              />
            </div>
          </div>

          {/* Right Info Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                {svc.categoryName}
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Available in Delhi NCR
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> 4.9 (100+)
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
              {svc.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {svc.shortDesc}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-base text-slate-400 line-through">
                  ₹{svc.oldPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-3xl font-extrabold text-violet-600">
                  ₹{svc.price.toLocaleString("en-IN")}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  You save ₹{savings.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-xs text-slate-500">Inclusive of setup &amp; delivery</p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-gradient-to-r from-violet-600 to-pink-500 py-3.5 text-center text-sm font-bold text-white shadow-md hover:opacity-95"
              >
                Book on WhatsApp
              </a>
              <a
                href={`tel:${SITE_INFO.phone.replace(/[\s-]/g, "")}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                <Phone className="h-4 w-4 text-violet-600" /> Call Now
              </a>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <Clock className="h-4 w-4 text-violet-600" /> Setup: 1.5 – 2 Hours
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <Truck className="h-4 w-4 text-violet-600" /> Free Delivery &amp; Setup
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <ShieldCheck className="h-4 w-4 text-violet-600" /> 100% Safe Balloons
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <CalendarCheck className="h-4 w-4 text-violet-600" /> Easy Rescheduling
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
                <span className="inline-block h-5 w-1 rounded-full bg-gradient-to-b from-violet-600 to-pink-500" />
                What&apos;s Included
              </h2>
              <ul className="space-y-2 text-sm text-slate-700">
                {svc.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Related Packages (Same Subcategory, Randomized, Responsive Scroll Row) */}
        <RelatedProductsRow items={related} />
      </main>

      {/* === 4-COLUMN FOOTER (Matches Landing Page) === */}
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
    </>
  );
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#fdf8ff] text-slate-900">
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1400px] px-5 py-16 text-center text-sm font-semibold text-slate-500">
            Loading package details...
          </div>
        }
      >
        <ServiceDetailContent params={params} />
      </Suspense>
    </div>
  );
}
