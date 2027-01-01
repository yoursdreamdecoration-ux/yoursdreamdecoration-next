import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import ChatbotWidget from "@/components/ChatbotWidget";
import { SITE_INFO } from "@/lib/catalog";

export default function AboutPage() {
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
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-extrabold text-slate-900">
            About {SITE_INFO.brandName}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {SITE_INFO.brandName} brings joyful, premium balloon and event decorations
            right to your doorstep across Delhi NCR — including Delhi, Noida, Greater
            Noida, Gurgaon (Gurugram), Ghaziabad, and Faridabad.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Whether it is a 1st birthday, romantic anniversary surprise, baby shower,
            proposal canopy, or grand wedding setup, our team handles everything from
            design to clean setup with transparent pricing and zero hidden charges.
          </p>
        </div>
      </main>
      <ChatbotWidget />
    </div>
  );
}
