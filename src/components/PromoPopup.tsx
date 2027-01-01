"use client";

import { useEffect, useState } from "react";
import { Check, Copy, PartyPopper, X } from "lucide-react";

export default function PromoPopup() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("ydd_promo_seen")) return;
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem("ydd_promo_seen", "1");
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText("DREAM10");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl animate-fade-up">
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close offer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 text-white shadow-md">
          <PartyPopper className="h-6 w-6" />
        </div>

        <h3 className="text-xl font-extrabold text-slate-900">Special Offer!</h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Get <span className="font-bold text-pink-600">10% OFF</span> on your first
          YoursDreamDecoration booking!
        </p>

        <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-dashed border-violet-300 bg-violet-50 px-4 py-2.5">
          <span className="text-base font-extrabold tracking-widest text-violet-700">
            DREAM10
          </span>
          <button
            onClick={copyCode}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-violet-600 to-pink-500 px-3 py-1.5 text-xs font-bold text-white hover:opacity-95"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy
              </>
            )}
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-400">
          Share this code on WhatsApp while booking.
        </p>
      </div>
    </div>
  );
}
