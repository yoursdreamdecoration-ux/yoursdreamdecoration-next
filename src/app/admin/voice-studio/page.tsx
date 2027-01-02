"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Clock, Loader2, Play, Square } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import chatbotMemory from "@/data/chatbot-memory.json";

const DEFAULT_SPOKEN: Record<string, string> = {
  INTENT_GREETING: "Namaste! Main YoursDreamDecoration se bol raha hoon. Batayiye, aaj hum aapke liye kaun sa decoration plan karein?",
  INTENT_BIRTHDAY_DECOR: "Bahut badhiya! Birthday decoration hamare paas sabse pyare themes me available hai. Kiske liye plan kar rahe hain aur kis city me?",
  INTENT_ANNIVERSARY_DECOR: "Happy Anniversary in advance! Hamare paas romantic cabana aur room decoration packages hain. Aap kaun sa sheher dekh rahe hain?",
  INTENT_BABY_SHOWER: "Badhai ho! Baby shower aur welcome baby ke liye hamare paas bahut khubsurat pastel setups hain.",
  INTENT_PROPOSAL_ROMANTIC: "Waah, romantic proposal! Hum Marry Me setup, candles aur rose petals ke saath shandaar surprise taiyaar karte hain.",
  INTENT_SAME_DAY_URGENT: "Koi chinta nahi! Delhi NCR me hum 2 se 3 ghante ke andar same-day express setup karte hain.",
  INTENT_PINCODE_CHECK: "Hamari service Delhi, Noida, Greater Noida, Gurgaon, Ghaziabad aur Faridabad me puri tarah available hai.",
  INTENT_BUDGET_QUERY: "Hamare packages ₹1,000 se shuru hote hain. Aap apna budget batayiye, main best option dikha doonga.",
  INTENT_OFFERS_DISCOUNT: "Acchi khabar! Booking par code DREAM10 use karein aur 10% discount paayein.",
  INTENT_PRICING_ADVANCE: "Booking confirm karne ke liye sirf ₹300 se ₹500 token advance dena hota hai, baaki setup ke baad.",
  INTENT_PACKAGE_INCLUSION: "Package me 100 se 200 premium balloons, arch ya backdrop, LED fairy lights aur decorator charge include hote hain.",
  INTENT_CANCELLATION_REFUND: "Aap event se 24 ghante pehle tak bina kisi extra charge ke free reschedule kar sakte hain.",
  INTENT_COMPLAINTS: "Are, mujhe afsos hai ki aapko pareshani hui. Aapki satisfaction hamare liye sabse zaroori hai, hamari team abhi aapse sampark karegi.",
  INTENT_FALLBACK: "Iske baare me hamari team aapko puri jaankari de degi. Kripya WhatsApp ya call par humse judein.",
};

export default function AdminVoiceStudioPage() {
  const [phrases, setPhrases] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const it of chatbotMemory.core_intents) {
      map[it.key] = DEFAULT_SPOKEN[it.key] ?? it.sample_response;
    }
    map.INTENT_FALLBACK = DEFAULT_SPOKEN.INTENT_FALLBACK;
    return map;
  });
  const [verified, setVerified] = useState<Record<string, boolean>>({});
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const allItems = [
    ...chatbotMemory.core_intents.map((i) => ({ key: i.key, title: i.title, category: i.category })),
    { key: "INTENT_FALLBACK", title: "Fallback / Unknown Query", category: "System" },
  ];

  const verifiedCount = allItems.filter((i) => verified[i.key]).length;

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingKey(null);
    setLoadingKey(null);
  };

  const playVoice = async (key: string) => {
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    setLoadingKey(key);
    try {
      const text = phrases[key] ?? "";
      const liveUrl = process.env.NEXT_PUBLIC_LIVE_TTS_URL || "/api/tts";
      const res = await fetch(
        `${liveUrl}?intentKey=${encodeURIComponent(key)}&text=${encodeURIComponent(text)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        setPlayingKey(null);
        URL.revokeObjectURL(url);
      };
      setLoadingKey(null);
      setPlayingKey(key);
      await audio.play();
    } catch {
      setLoadingKey(null);
      setPlayingKey(null);
    }
  };

  return (
    <AdminShell
      title={`Voice Studio & Verification (${verifiedCount} / ${allItems.length} Verified)`}
      subtitle="Verify every intent's exact spoken phrase alongside its live audio playback."
    >
      <div className="mb-4 rounded-2xl border border-violet-100 bg-violet-50/70 p-4 text-xs text-violet-900">
        <strong>Tip:</strong> Har intent ka exact text edit karke <strong>Play</strong> dabaiye aur audio sun kar{" "}
        <strong>Verify</strong> mark kar dijiye.
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Intent</th>
              <th className="px-4 py-3">Spoken Phrase (Editable)</th>
              <th className="px-4 py-3 text-center">Audio</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allItems.map((it) => {
              const isVerified = !!verified[it.key];
              const isLoading = loadingKey === it.key;
              const isPlaying = playingKey === it.key;
              return (
                <tr key={it.key} className="hover:bg-slate-50">
                  <td className="px-4 py-3 align-top">
                    <p className="font-bold text-slate-900">{it.title}</p>
                    <p className="font-mono text-[10px] text-slate-400">{it.key}</p>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <textarea
                      rows={2}
                      value={phrases[it.key] ?? ""}
                      onChange={(e) =>
                        setPhrases((prev) => ({ ...prev, [it.key]: e.target.value }))
                      }
                      className="w-full min-w-[260px] rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-violet-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-center align-top">
                    <button
                      type="button"
                      onClick={() => playVoice(it.key)}
                      className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm hover:opacity-95"
                    >
                      {isLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isPlaying ? (
                        <Square className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      {isLoading ? "Loading..." : isPlaying ? "Stop" : "Play"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-center align-top">
                    <button
                      type="button"
                      onClick={() =>
                        setVerified((prev) => ({ ...prev, [it.key]: !prev[it.key] }))
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                        isVerified
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                      }`}
                    >
                      {isVerified ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {isVerified ? "Verified" : "Pending"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
