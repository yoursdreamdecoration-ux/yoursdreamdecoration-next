import Link from "next/link";
import { ArrowLeft, MapPin, Phone, Sparkles } from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget";
import { SITE_INFO } from "@/lib/catalog";

export default function ContactPage() {
  const waUrl = `https://api.whatsapp.com/send?phone=${SITE_INFO.whatsapp}&text=${encodeURIComponent(
    `Hello! I would like to enquire about a decoration with ${SITE_INFO.brandName}.`
  )}`;

  return (
    <div className="min-h-screen bg-[#fdf8ff] text-slate-900">
      <header className="border-b border-pink-100 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-slate-900">
            <Sparkles className="h-5 w-5 text-pink-500" />
            {SITE_INFO.brandName}
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 hover:underline">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-3xl font-extrabold text-slate-900">Contact Us</h1>
            <p className="mt-2 text-sm text-slate-600">
              Need a same-day surprise or custom theme? Reach out to our team!
            </p>
            <div className="mt-6 space-y-4 text-sm text-slate-700">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-violet-600" />
                <span>{SITE_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-pink-500" />
                <span>Delhi, Noida, Gurgaon, Ghaziabad &amp; Faridabad</span>
              </div>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-block rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-md hover:opacity-95"
            >
              Chat on WhatsApp
            </a>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900">Quick Enquiry</h2>
            <p className="mt-1 text-xs text-slate-500">
              Send your event details and our team will call you back.
            </p>
            <form className="mt-5 space-y-3">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              />
              <textarea
                rows={3}
                placeholder="Occasion, city & date"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              />
              <button
                type="button"
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 py-3 text-sm font-bold text-white hover:opacity-95"
              >
                Submit Enquiry
              </button>
            </form>
          </div>
        </div>
      </main>
      <ChatbotWidget />
    </div>
  );
}
