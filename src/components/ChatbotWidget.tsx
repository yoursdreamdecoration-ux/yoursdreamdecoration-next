"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Send, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import Robot3D, { RobotFacing, RobotMood } from "./Robot3D";
import {
  buildSalesResponse,
  buildWhatsAppLink,
  logPendingDoubt,
  saveEnquiry,
  type SalesSignals,
} from "@/lib/salesAssistant";
import type { ServiceItem } from "@/lib/catalog";

type ChatMessage = {
  id: number;
  role: "bot" | "user";
  text: string;
  products?: ServiceItem[];
  upsell?: string | null;
  signals?: SalesSignals;
  intentTitle?: string;
};

const QUICK_PROMPTS = [
  "Barbie disco theme",
  "Anniversary decor",
  "Kids birthday",
  "All decorations",
];

function findRoute(message: string): { path: string; label: string } | null {
  const lower = message.toLowerCase();
  if (lower.includes("barbie")) {
    return { path: "/service/barbie-disco-party-theme", label: "Barbie Disco Party Theme" };
  }
  if (lower.includes("blush") || lower.includes("arch")) {
    return { path: "/service/blush-pink-gold-balloon-arch", label: "Blush Pink & Gold Balloon Arch" };
  }
  if (lower.includes("ring") || lower.includes("mr")) {
    return { path: "/service/mr-mrs-balloon-ring-decor", label: "Mr & Mrs Balloon Ring Decor" };
  }
  if (lower.includes("bedroom") || lower.includes("rose gold")) {
    return { path: "/service/romantic-rose-gold-bedroom-setup", label: "Romantic Rose Gold Bedroom Setup" };
  }
  if (lower.includes("all decoration") || lower.includes("all decor") || lower.includes("sab dikhao")) {
    return { path: "/all-decorations", label: "All Decorations" };
  }
  if (lower.includes("anniversary") || lower.includes("romantic") || lower.includes("proposal") || lower.includes("couple")) {
    return { path: "/decorations/couples-special", label: "Couple's Special" };
  }
  if (lower.includes("kid") || lower.includes("birthday") || lower.includes("bday") || lower.includes("baby")) {
    return { path: "/decorations/kids-special", label: "Kid's Special" };
  }
  if (lower.includes("wedding") || lower.includes("haldi") || lower.includes("mehndi")) {
    return { path: "/decorations/wedding-decoration", label: "Wedding Decoration" };
  }
  if (lower.includes("car boot") || lower.includes("bachelorette") || lower.includes("adult")) {
    return { path: "/decorations/adults-decorations", label: "Adults Decorations" };
  }
  if (lower.includes("premium")) {
    return { path: "/decorations/premium-setup", label: "Premium Setup" };
  }
  if (lower.includes("about")) {
    return { path: "/about", label: "About Us" };
  }
  if (lower.includes("contact") || lower.includes("call")) {
    return { path: "/contact", label: "Contact Us" };
  }
  return null;
}

type MatchedIntent = {
  key: string;
  title: string;
  reply: string;
  score: number;
};

const TITLE_TO_INTENT = new Map(
  chatbotMemory.core_intents.map((it) => [it.title, it])
);

const INTENT_KEY_SET = new Set(chatbotMemory.core_intents.map((it) => it.key));

function scoreIntent(message: string): MatchedIntent {
  const lower = message.trim().toLowerCase();
  const tokens = lower.split(/[^a-z0-9\u0900-\u097f]+/).filter((t) => t.length >= 2);
  const scores = new Map<string, number>();

  const addScore = (key: string, pts: number) => {
    if (!INTENT_KEY_SET.has(key)) return;
    scores.set(key, (scores.get(key) ?? 0) + pts);
  };

  // 1. Weighted multilingual phrase scoring from phrases.json
  for (const row of phrasesData) {
    const it = TITLE_TO_INTENT.get(row.intent);
    if (!it) continue;
    const phrase = row.phrase.toLowerCase();
    const w = Number(row.weight) || 1;
    if (lower.includes(phrase)) {
      addScore(it.key, w * 3.0);
    } else {
      const pWords = phrase.split(/\s+/).filter((t) => t.length >= 3);
      for (const pw of pWords) {
        if (tokens.includes(pw)) addScore(it.key, w * 0.9);
      }
    }
  }

  // 2. Title & keyword scoring across all 35 core intents
  for (const it of chatbotMemory.core_intents) {
    const titleWords = it.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
    for (const tw of titleWords) {
      if (lower.includes(tw)) addScore(it.key, 1.4);
    }
    if (scores.has(it.key)) {
      addScore(it.key, (it.priority || 1) * 0.05);
    }
  }

  let bestKey = "INTENT_FALLBACK";
  let bestScore = 0;
  for (const [k, s] of scores.entries()) {
    if (s > bestScore) {
      bestScore = s;
      bestKey = k;
    }
  }

  if (bestKey === "INTENT_FALLBACK") {
    return {
      key: "INTENT_FALLBACK",
      title: "General Help",
      reply:
        "Thanks for asking! Mujhse birthday, anniversary, baby shower, price, same-day setup, ya 'Barbie disco theme' jaisa kuch bhi puchho — main best match dikha doonga.",
      score: 0,
    };
  }

  const best = chatbotMemory.core_intents.find((i) => i.key === bestKey)!;
  return {
    key: best.key,
    title: best.title,
    reply: best.sample_response,
    score: Math.round(bestScore * 100) / 100,
  };
}

function matchIntentKey(message: string): string {
  const l = message.toLowerCase();
  if (l.includes("same day") || l.includes("same-day") || l.includes("urgent") || l.includes("aaj") || l.includes("emergency")) return "INTENT_SAME_DAY_URGENT";
  if (l.includes("complaint") || l.includes("kharab") || l.includes("late") || l.includes("not happy") || l.includes("bad")) return "INTENT_COMPLAINTS";
  if (l.includes("hi") || l.includes("hello") || l.includes("namaste") || l.includes("hey")) return "INTENT_GREETING";
  if (l.includes("anniversary") || l.includes("saalgirah") || l.includes("cabana")) return "INTENT_ANNIVERSARY_DECOR";
  if (l.includes("proposal") || l.includes("marry me") || l.includes("propose") || l.includes("romantic")) return "INTENT_PROPOSAL_ROMANTIC";
  if (l.includes("baby shower") || l.includes("welcome baby") || l.includes("godh")) return "INTENT_BABY_SHOWER";
  if (l.includes("birthday") || l.includes("bday") || l.includes("kid") || l.includes("janamdin")) return "INTENT_BIRTHDAY_DECOR";
  if (l.includes("barbie") || l.includes("unicorn") || l.includes("jungle") || l.includes("spiderman") || l.includes("theme")) return "INTENT_THEME_REQUESTS";
  if (l.includes("midnight") || l.includes("12am") || l.includes("raat")) return "INTENT_MIDNIGHT";
  if (l.includes("corporate") || l.includes("office") || l.includes("boss")) return "INTENT_CORPORATE_EVENTS";
  if (l.includes("track") || l.includes("order status") || l.includes("booking id")) return "INTENT_TRACK_ORDER";
  if (l.includes("delhi") || l.includes("noida") || l.includes("gurgaon") || l.includes("ghaziabad") || l.includes("faridabad") || l.includes("pincode")) return "INTENT_PINCODE_CHECK";
  if (l.includes("discount") || l.includes("coupon") || l.includes("offer") || l.includes("dream10")) return "INTENT_OFFERS_DISCOUNT";
  if (l.includes("advance") || l.includes("token") || l.includes("payment") || l.includes("upi") || l.includes("cod")) return "INTENT_PRICING_ADVANCE";
  if (l.includes("price") || l.includes("budget") || l.includes("cost") || l.includes("kitne") || l.includes("5000") || l.includes("5k")) return "INTENT_BUDGET_QUERY";
  if (l.includes("inclu") || l.includes("package me") || l.includes("kya milega")) return "INTENT_PACKAGE_INCLUSION";
  if (l.includes("cancel") || l.includes("refund") || l.includes("reschedule")) return "INTENT_CANCELLATION_REFUND";
  if (l.includes("multi") || l.includes("banquet") || l.includes("full house")) return "INTENT_MULTI_ROOM";
  if (l.includes("nri") || l.includes("abroad") || l.includes("remote")) return "INTENT_NRI_REMOTE";
  if (l.includes("gift") || l.includes("cake") || l.includes("flower") || l.includes("add on")) return "INTENT_GIFTS_ADDONS";
  if (l.includes("terrace") || l.includes("balcony") || l.includes("garden") || l.includes("outdoor")) return "INTENT_TERRACE_OUTDOOR";
  if (l.includes("slot") || l.includes("time") || l.includes("timing") || l.includes("morning") || l.includes("evening")) return "INTENT_TIME_SLOT";
  if (l.includes("quality") || l.includes("durable") || l.includes("fat")) return "INTENT_BALLOON_QUALITY";
  if (l.includes("idea") || l.includes("suggest") || l.includes("surprise")) return "INTENT_SURPRISE_IDEAS";
  if (l.includes("other company") || l.includes("why you") || l.includes("compare")) return "INTENT_COMPETITOR";
  if (l.includes("how to book") || l.includes("how it works") || l.includes("process")) return "INTENT_HOW_IT_WORKS";
  if (l.includes("decorator") || l.includes("arrival")) return "INTENT_DECORATOR_ARRIVAL";
  if (l.includes("custom") || l.includes("color") || l.includes("colour")) return "INTENT_CUSTOMIZATION_REQUEST";
  if (l.includes("partner") || l.includes("franchise") || l.includes("vendor")) return "INTENT_PARTNERSHIP";
  if (l.includes("rain") || l.includes("weather") || l.includes("monsoon")) return "INTENT_WEATHER";
  if (l.includes("photo") || l.includes("portfolio") || l.includes("pic")) return "INTENT_PHOTOS_PORTFOLIO";
  if (l.includes("repeat") || l.includes("again") || l.includes("wapas")) return "INTENT_RETURNING_CUSTOMER";
  if (l.includes("review") || l.includes("feedback")) return "INTENT_REVIEWS";
  if (l.includes("bye") || l.includes("goodbye") || l.includes("alvida")) return "INTENT_GOODBYE";
  if (l.includes("thank") || l.includes("shukriya") || l.includes("awesome")) return "INTENT_COMPLIMENTS_THANKS";
  return "INTENT_FALLBACK";
}

function ChatbotWidgetInner() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playIntentVoice = (intentKey: string) => {
    if (!voiceEnabled) return;
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      const audio = new Audio(`/audio/intents/${intentKey}.wav`);
      audioRef.current = audio;
      audio.play().catch(() => {});
    } catch {
      // Ignore autoplay errors
    }
  };
  const [input, setInput] = useState("");
  const [hovered, setHovered] = useState(false);
  const [mood, setMood] = useState<RobotMood>("happy");
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [facing, setFacing] = useState<RobotFacing>("left");
  const [sitting, setSitting] = useState(false);
  const [statusBubble, setStatusBubble] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [lastQuery, setLastQuery] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "Hello! Main YoursDreamDecoration assistant hoon. Mujhse koi bhi category ya theme puchho — main khud chal kar usse open kar doongi!",
    },
  ]);

  // Initialize bottom-right position on mount
  useEffect(() => {
    setPos({
      left: Math.max(20, window.innerWidth - 150),
      top: Math.max(80, window.innerHeight - 175),
    });
  }, []);

  // Patrol 2 full rounds (left -> right -> left -> right) when idle, then rest at right corner!
  useEffect(() => {
    if (open || hovered || sitting || statusBubble) return;

    let direction = -1;
    let tripsCompleted = 0;
    let active = false;
    let walkInterval: ReturnType<typeof setInterval> | null = null;

    const startPatrol = () => {
      if (active) return;
      active = true;
      direction = -1;
      tripsCompleted = 0;
      setIsPaused(false);

      walkInterval = setInterval(() => {
        setPos((prev) => {
          const homeLeft = Math.max(120, window.innerWidth - 150);
          const minLeft = 90;
          const currentLeft = prev ? prev.left : homeLeft;
          let nextLeft = currentLeft + direction * 2.8;

          if (nextLeft <= minLeft) {
            nextLeft = minLeft;
            direction = 1;
          } else if (nextLeft >= homeLeft) {
            nextLeft = homeLeft;
            tripsCompleted += 1;
            if (tripsCompleted >= 2) {
              // Finished 2 rounds — stop & rest at right corner!
              if (walkInterval) clearInterval(walkInterval);
              walkInterval = null;
              active = false;
              setFacing("front");
              setIsPaused(true);
              return { left: homeLeft, top: Math.max(80, window.innerHeight - 175) };
            }
            direction = -1;
          }
          setFacing(direction === -1 ? "left" : "right");
          return { left: nextLeft, top: Math.max(80, window.innerHeight - 175) };
        });
      }, 45);
    };

    const idleTimer = setTimeout(startPatrol, 6000);
    return () => {
      clearTimeout(idleTimer);
      if (walkInterval) clearInterval(walkInterval);
    };
  }, [open, hovered, sitting, statusBubble]);

  // Periodically pause at the bottom & ask a random page/search-aware question
  useEffect(() => {
    if (open || hovered || statusBubble) return;
    const timer = setInterval(() => {
      const pool = lastQuery
        ? [
            `"${lastQuery}" ke liye best options dikhaoon? ✨`,
            `Same-day setup chahiye "${lastQuery}" ke liye? 😊`,
          ]
        : pathname.includes("kids-special")
        ? [
            "Kids birthday ke liye under ₹5,000 best dikhaoon? 🎉",
            "Balloon arch ya theme backdrop — kya pasand hai? 🎈",
          ]
        : pathname.includes("couples-special")
        ? [
            "Romantic surprise plan kar rahe ho? Help karoon? 💖",
            "Candlelight + rose petals add karna hai? ✨",
          ]
        : [
            "Kisi bhi theme ke baare mein poochho, main open kar doongi! 😊",
            "10% OFF code DREAM10 chahiye? 🎁",
          ];
      setIsPaused(true);
      setStatusBubble(pool[Math.floor(Math.random() * pool.length)]);
      setTimeout(() => {
        setStatusBubble(null);
        setIsPaused(false);
      }, 4500);
    }, 10000);
    return () => clearInterval(timer);
  }, [open, hovered, statusBubble, pathname, lastQuery]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setLastQuery(trimmed);

    const route = findRoute(trimmed);
    const sales = buildSalesResponse(trimmed);
    playIntentVoice(sales.intentKey);
    if (sales.intentKey === "INTENT_FALLBACK") {
      logPendingDoubt(trimmed);
    }
    const userMsg: ChatMessage = { id: Date.now(), role: "user", text: trimmed };

    if (route) {
      setMood("excited");
      setSitting(false);
      const botMsg: ChatMessage = {
        id: Date.now() + 1,
        role: "bot",
        text: `Chalo! Main aapko "${route.label}" par le chalti hoon...`,
      };
      setMessages((prev) => [...prev, userMsg, botMsg]);
      setInput("");

      setTimeout(() => {
        setOpen(false);
        setStatusBubble(`Going to ${route.label}...`);
        setPos({
          left: Math.max(40, window.innerWidth * 0.45),
          top: Math.max(120, window.innerHeight - 175),
        });
      }, 450);

      setTimeout(() => {
        router.push(route.path);
        setTimeout(() => {
          setStatusBubble(null);
          setMood("happy");
        }, 700);
      }, 1450);
      return;
    }

    const low = trimmed.toLowerCase();
    if (low.includes("sad") || low.includes("cry") || low.includes("sorry")) {
      setMood("sad");
    } else if (low.includes("angry") || low.includes("frustrate") || low.includes("bad") || low.includes("bekar")) {
      setMood("frustrated");
    } else if (low.includes("yay") || low.includes("great") || low.includes("love") || low.includes("awesome")) {
      setMood("excited");
    } else {
      setMood("happy");
    }

    const botMsg: ChatMessage = {
      id: Date.now() + 1,
      role: "bot",
      text: sales.reply,
      products: sales.products,
      upsell: sales.upsell,
      signals: sales.signals,
      intentTitle: sales.intentTitle,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const stylePos = open
    ? { right: "20px", bottom: "20px" }
    : pos
    ? { left: `${pos.left}px`, top: `${pos.top}px` }
    : { right: "20px", bottom: "20px" };

  return (
    <div
      className="fixed z-50"
      style={stylePos}
    >
      {open ? (
        <div className="flex h-[460px] w-[340px] flex-col overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <div>
                <p className="text-sm font-bold leading-tight">YoursDreamDecoration AI</p>
                <p className="text-[11px] text-white/85">English • Hinglish • Hindi</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const next = !voiceEnabled;
                  setVoiceEnabled(next);
                  if (!next && audioRef.current) audioRef.current.pause();
                }}
                className="rounded-full p-1 hover:bg-white/20"
                aria-label={voiceEnabled ? "Mute voice" : "Unmute voice"}
                title={voiceEnabled ? "Voice On" : "Voice Muted"}
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-70" />}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-1 hover:bg-white/20"
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-violet-600 text-white"
                      : "border border-slate-200 bg-white text-slate-800 shadow-sm"
                  }`}
                >
                  {m.text}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2">
                      {m.products.map((p) => (
                        <div
                          key={p.slug}
                          className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-1.5"
                        >
                          <img
                            src={p.img}
                            alt={p.title}
                            className="h-12 w-12 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-bold text-slate-900">
                              {p.title}
                            </p>
                            <p className="text-[11px] font-extrabold text-violet-600">
                              ₹{p.price.toLocaleString("en-IN")}
                            </p>
                            <div className="mt-0.5 flex gap-2 text-[10px] font-bold">
                              <a
                                href={`/service/${p.slug}`}
                                className="text-violet-700 hover:underline"
                              >
                                View
                              </a>
                              <a
                                href={buildWhatsAppLink(
                                  p.title,
                                  m.signals ?? {
                                    categorySlug: null,
                                    subcategorySlug: null,
                                    budgetMax: null,
                                    timeSlot: null,
                                    city: null,
                                  }
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-600 hover:underline"
                              >
                                WhatsApp Book
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                      {m.upsell && (
                        <p className="rounded-lg bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-800">
                          {m.upsell}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 bg-white px-3 pt-2">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700 hover:bg-violet-100"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 pb-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me to open any theme..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-violet-500"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:opacity-95"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div
          className="group flex flex-col items-center"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Mood Switcher Pills — visible cleanly on hover */}
          <div className="mb-1 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] opacity-0 shadow transition-opacity duration-200 group-hover:opacity-100 backdrop-blur-sm">
            {(["happy", "excited", "sad", "frustrated"] as RobotMood[]).map((m) => (
              <button
                key={m}
                onClick={(e) => {
                  e.stopPropagation();
                  setMood(m);
                }}
                title={m}
                className={`rounded-full px-1 transition ${
                  mood === m ? "bg-violet-100 scale-110" : "opacity-60 hover:opacity-100"
                }`}
              >
                {m === "happy" ? "😊" : m === "excited" ? "🤩" : m === "sad" ? "😢" : "😤"}
              </button>
            ))}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSitting((s) => !s);
              }}
              title="Sit / Walk"
              className={`rounded-full px-1 transition ${
                sitting ? "bg-pink-100 scale-110" : "opacity-60 hover:opacity-100"
              }`}
            >
              {sitting ? "🚶" : "🪑"}
            </button>
          </div>

          <button
            onClick={() => setOpen(true)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label="Open AI Assistant"
            className="group relative flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer"
          >
            {/* Status Bubble */}
            <span className="whitespace-nowrap rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md">
              {statusBubble ?? "Ask AI"}
            </span>

            {/* Pure Transparent 3D Walking Robot (No Round Background!) */}
            <Robot3D
              mood={mood}
              walking={!hovered && !isPaused && !sitting}
              facing={hovered || isPaused || sitting ? "front" : facing}
              sitting={sitting}
            />
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChatbotWidget() {
  return (
    <Suspense fallback={null}>
      <ChatbotWidgetInner />
    </Suspense>
  );
}
