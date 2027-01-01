"use client";

import { useState } from "react";
import { BrainCircuit, CheckCircle2, HelpCircle, Languages, Plus, Share2 } from "lucide-react";
import AdminShell from "@/components/AdminShell";
import chatbotMemory from "@/data/chatbot-memory.json";
import phrasesData from "@/data/phrases.json";

type IntentItem = {
  key: string;
  title: string;
  category: string;
  tone: string;
  priority: number;
  phrase_count: number;
  sample_response: string;
  status: "Active" | "Inactive";
};

const INTENT_PHRASES: Record<
  string,
  { hinglish: string[]; english: string[]; hindi: string[] }
> = {
  INTENT_COMPLAINTS: {
    hinglish: ["nahi aaya", "kharab hai", "expect nahi tha", "pareshan", "late hai", "gussa"],
    english: ["complaint", "not happy", "unsatisfied", "bad experience", "worst", "problem", "issue"],
    hindi: ["शिकायत", "नहीं आया", "खराब", "परेशान", "दिक्कत"],
  },
  INTENT_SAME_DAY_URGENT: {
    hinglish: ["2 ghante me", "aaj chahiye", "urgent hai", "raat 12 baje", "same day delivery", "abhi chahiye", "aaj sham ko", "jaldi"],
    english: ["within 2 hours", "same day", "urgent decor", "emergency", "midnight delivery", "today", "tonight"],
    hindi: ["2 घंटे में", "इमरजेंसी डेकोरेशन", "आज ही चाहिए", "आज शाम को", "तुरंत", "जल्दी"],
  },
  INTENT_PINCODE_CHECK: {
    hinglish: ["noida me milega", "delhi me available", "pincode check", "ghaziabad", "gurgaon"],
    english: ["delhi ncr", "noida", "gurgaon", "faridabad", "location", "service area", "pincode"],
    hindi: ["दिल्ली", "नोएडा", "गुरुग्राम", "गाजियाबाद", "उपलब्ध"],
  },
  INTENT_BUDGET_QUERY: {
    hinglish: ["kitne ka hai", "budget me", "sasta decor", "5k ke under", "price batao"],
    english: ["price", "budget", "under 5000", "cost", "affordable", "rate"],
    hindi: ["कीमत", "बजट", "कितने का है", "सस्ता"],
  },
  INTENT_PRICING_ADVANCE: {
    hinglish: ["advance kitna", "token amount", "cod milega", "baad me payment"],
    english: ["advance", "token", "upi", "payment policy", "cod"],
    hindi: ["एडवांस", "भुगतान", "टोकन"],
  },
  INTENT_PACKAGE_INCLUSION: {
    hinglish: ["kya kya milega", "inclusions kya hai", "balloons kitne"],
    english: ["included", "inclusions", "what is included", "package details"],
    hindi: ["क्या शामिल है", "पैकेज में क्या है"],
  },
  INTENT_CANCELLATION_REFUND: {
    hinglish: ["cancel karna hai", "date change", "refund milega"],
    english: ["cancel", "refund", "reschedule", "postpone"],
    hindi: ["रद्द", "रीशेड्यूल", "रिफंड"],
  },
  INTENT_GREETING: {
    hinglish: ["namaste", "kaise ho", "hello ji"],
    english: ["hi", "hello", "hey", "good morning"],
    hindi: ["नमस्ते", "हैलो"],
  },
};

const INITIAL_INTENTS: IntentItem[] = chatbotMemory.core_intents.map((i) => ({
  ...i,
  status: "Active",
}));

export default function AdminChatbotPage() {
  const [tab, setTab] = useState<"intents" | "phrases" | "graph" | "doubts" | "settings">("intents");
  const [intents, setIntents] = useState<IntentItem[]>(INITIAL_INTENTS);
  const [selectedIntentKey, setSelectedIntentKey] = useState<string | null>(null);
  const [selectedNodeKey, setSelectedNodeKey] = useState<string | null>(null);
  const [phraseLang, setPhraseLang] = useState<"ALL" | "EN" | "HINGLISH" | "HI">("ALL");
  const [phraseSearch, setPhraseSearch] = useState("");
  const [doubts, setDoubts] = useState<{ id: number; question: string; answer: string }[]>([]);
  const [newIntentLabel, setNewIntentLabel] = useState("");
  const [newIntentCategory, setNewIntentCategory] = useState("General");

  // AI Settings state (no hardcoded secret keys)
  const [aiEnabled, setAiEnabled] = useState(true);
  const [learningEnabled, setLearningEnabled] = useState(true);
  const [autoNewChat, setAutoNewChat] = useState(true);
  const [geminiModel, setGeminiModel] = useState("gemini-3.6-flash");
  const [backupModel, setBackupModel] = useState("nemotron-3.5-lightning-free");
  const [temperature, setTemperature] = useState("0.7");
  const [maxTokens, setMaxTokens] = useState("1024");
  const [maxMessages, setMaxMessages] = useState("50");
  const [timeoutMin, setTimeoutMin] = useState("120");
  const [confidenceThreshold, setConfidenceThreshold] = useState("0.70");
  const [welcome, setWelcome] = useState(
    "Hello! Main YoursDreamDecoration assistant hoon. Aap mujhse English, Hindi ya Hinglish me kuch bhi puchh sakte hain!"
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const totalPhrases = intents.reduce((acc, i) => acc + i.phrase_count, 0);

  const addIntent = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newIntentLabel.trim();
    if (!title) return;
    const key = `INTENT_${title.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
    setIntents((prev) => [
      {
        key,
        title,
        category: newIntentCategory,
        tone: "Friendly",
        priority: 8,
        phrase_count: 1,
        sample_response: "Custom learned response by YoursDreamDecoration admin.",
        status: "Active",
      },
      ...prev,
    ]);
    setNewIntentLabel("");
  };

  const toggleIntent = (key: string) => {
    setIntents((prev) =>
      prev.map((it) =>
        it.key === key
          ? { ...it, status: it.status === "Active" ? "Inactive" : "Active" }
          : it
      )
    );
  };

  const groupedNodes = chatbotMemory.knowledge_graph_nodes.reduce<
    Record<string, typeof chatbotMemory.knowledge_graph_nodes>
  >((acc, node) => {
    if (!acc[node.type]) acc[node.type] = [];
    acc[node.type].push(node);
    return acc;
  }, {});

  return (
    <AdminShell
      title="Bot Memory & AI Settings"
      subtitle="Manage 35 Core Intents, 26 Knowledge Graph nodes, multilingual phrases, self-learning doubts, and AI settings."
    >
      {/* Clickable Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active Core Intents", value: String(intents.filter((i) => i.status === "Active").length), target: "intents" as const, icon: BrainCircuit, color: "text-violet-600" },
          { label: "Trained Phrases (EN/HI/Hinglish)", value: String(totalPhrases), target: "phrases" as const, icon: Languages, color: "text-pink-600" },
          { label: "Knowledge Graph Nodes", value: String(chatbotMemory.knowledge_graph_nodes.length), target: "graph" as const, icon: Share2, color: "text-sky-600" },
          { label: "Pending Customer Doubts", value: String(doubts.length), target: "doubts" as const, icon: HelpCircle, color: "text-emerald-600" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setTab(card.target)}
              className={`flex h-full flex-col justify-between rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                tab === card.target
                  ? "border-violet-400 bg-violet-50/60"
                  : "border-slate-200 bg-white"
              }`}
            >
              <Icon className={`mb-2 h-5 w-5 ${card.color}`} />
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{card.value}</p>
                <p className="mt-0.5 text-xs text-slate-500">{card.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(["intents", "phrases", "graph", "doubts", "settings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t
                ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t === "intents"
              ? `Core Intents (${intents.length})`
              : t === "phrases"
              ? `Phrases (${totalPhrases})`
              : t === "graph"
              ? `Knowledge Graph (${chatbotMemory.knowledge_graph_nodes.length})`
              : t === "doubts"
              ? `Pending Doubts (${doubts.length})`
              : "AI Settings"}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {tab === "intents" && (
          <div>
            <form onSubmit={addIntent} className="mb-4 flex flex-wrap gap-2 text-xs">
              <input
                value={newIntentLabel}
                onChange={(e) => setNewIntentLabel(e.target.value)}
                placeholder="New intent title (e.g. Discount Coupon)..."
                className="min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
              />
              <select
                value={newIntentCategory}
                onChange={(e) => setNewIntentCategory(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
              >
                <option value="General">General</option>
                <option value="Pricing">Pricing</option>
                <option value="Logistics">Logistics</option>
                <option value="FAQ">FAQ</option>
                <option value="Occasion">Occasion</option>
                <option value="Policy">Policy</option>
                <option value="Support">Support</option>
                <option value="Upsell">Upsell</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2 font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Add Intent
              </button>
            </form>

            <div className="grid gap-3 text-xs md:grid-cols-2">
              {intents.map((item) => {
                const isExpanded = selectedIntentKey === item.key;
                return (
                  <div
                    key={item.key}
                    onClick={() => setSelectedIntentKey(isExpanded ? null : item.key)}
                    className={`cursor-pointer rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${
                      isExpanded
                        ? "border-violet-400 bg-violet-50/70 shadow-sm"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{item.title}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-bold">
                          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-violet-700">{item.category}</span>
                          <span className="rounded-full bg-pink-100 px-2 py-0.5 text-pink-700">{item.tone}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">Priority {item.priority}</span>
                          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-700">{item.phrase_count} phrases</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleIntent(item.key);
                        }}
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                          item.status === "Active"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {item.status}
                      </button>
                    </div>
                    <p className={`mt-2.5 text-[11px] leading-relaxed text-slate-600 ${isExpanded ? "" : "line-clamp-1"}`}>
                      {item.sample_response}
                    </p>
                    {isExpanded && (
                      <div className="mt-3 space-y-2.5 border-t border-violet-200/70 pt-3">
                        {INTENT_PHRASES[item.key] ? (
                          <div className="grid gap-3 md:grid-cols-2">
                            <div>
                              <p className="mb-1 text-[10px] font-bold text-slate-600">
                                🇮🇳 Hinglish Phrases:
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {INTENT_PHRASES[item.key].hinglish.map((p) => (
                                  <span key={p} className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                    {p}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="mb-1 text-[10px] font-bold text-slate-600">
                                🇬🇧 English Phrases:
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {INTENT_PHRASES[item.key].english.map((p) => (
                                  <span key={p} className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold text-sky-800">
                                    {p}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="md:col-span-2">
                              <p className="mb-1 text-[10px] font-bold text-slate-600">
                                🕉️ Hindi Phrases:
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {INTENT_PHRASES[item.key].hindi.map((p) => (
                                  <span key={p} className="rounded-full border border-pink-200 bg-pink-50 px-2.5 py-0.5 text-[10px] font-semibold text-pink-800">
                                    {p}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] font-semibold text-slate-500">
                            {item.phrase_count} multilingual phrases configured in Supabase schema.
                          </p>
                        )}
                        <p className="text-[10px] font-bold text-slate-600">
                          Priority: {item.priority} | Category: {item.category} | Key:{" "}
                          <span className="text-violet-700">{item.key}</span>
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "phrases" && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={phraseSearch}
                onChange={(e) => setPhraseSearch(e.target.value)}
                placeholder="Search phrase or intent..."
                className="min-w-[200px] flex-1 rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500"
              />
              {(["ALL", "EN", "HINGLISH", "HI"] as const).map((lg) => (
                <button
                  key={lg}
                  type="button"
                  onClick={() => setPhraseLang(lg)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    phraseLang === lg
                      ? "bg-gradient-to-r from-violet-600 to-pink-500 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300"
                  }`}
                >
                  {lg === "ALL" ? "All Languages" : lg === "EN" ? "EN" : lg === "HINGLISH" ? "HINGLISH" : "HI"}
                </button>
              ))}
            </div>

            <p className="text-[11px] font-semibold text-slate-500">
              Showing {phrasesData.length} imported phrases (out of {totalPhrases} configured across {intents.length} intents).
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Intent</th>
                    <th className="px-3 py-2.5">Language</th>
                    <th className="px-3 py-2.5">Phrase</th>
                    <th className="px-3 py-2.5 text-right">Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {phrasesData
                    .filter((row) => {
                      if (phraseLang !== "ALL" && row.lang !== phraseLang) return false;
                      const q = phraseSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        row.phrase.toLowerCase().includes(q) ||
                        row.intent.toLowerCase().includes(q)
                      );
                    })
                    .map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2 text-slate-400">{row.id}</td>
                        <td className="px-3 py-2 font-semibold text-slate-800">{row.intent}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              row.lang === "EN"
                                ? "bg-sky-50 text-sky-700"
                                : row.lang === "HINGLISH"
                                ? "bg-amber-50 text-amber-800"
                                : "bg-pink-50 text-pink-700"
                            }`}
                          >
                            {row.lang === "EN" ? "EN" : row.lang === "HINGLISH" ? "HINGLISH" : "HI"}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900">{row.phrase}</td>
                        <td className="px-3 py-2 text-right font-extrabold text-violet-700">
                          {row.weight.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "graph" && (
          <div className="grid gap-5 text-xs lg:grid-cols-2 lg:items-start">
            {/* LEFT: Knowledge Graph Nodes (26) */}
            <div className="max-h-[600px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="mb-4 text-sm font-extrabold text-slate-900">
                🔗 Knowledge Graph Nodes ({chatbotMemory.knowledge_graph_nodes.length})
              </p>
              <div className="space-y-5">
                {Object.entries(groupedNodes).map(([type, nodes]) => {
                  const meta =
                    type === "Occasion"
                      ? { icon: "🎉", border: "border-l-pink-500", title: "Occasions" }
                      : type === "Recipient"
                      ? { icon: "👥", border: "border-l-violet-500", title: "Recipients" }
                      : type === "Decor Type"
                      ? { icon: "🎨", border: "border-l-sky-500", title: "Decor Types" }
                      : type === "Budget Tier"
                      ? { icon: "💰", border: "border-l-amber-500", title: "Budget Tiers" }
                      : { icon: "📍", border: "border-l-emerald-500", title: "Locations" };
                  return (
                    <div key={type}>
                      <p className="mb-2.5 text-xs font-extrabold text-slate-800">
                        {meta.icon} {meta.title} ({nodes.length})
                      </p>
                      <ul className="space-y-2">
                        {nodes.map((n) => {
                          const active = selectedNodeKey === n.key;
                          return (
                            <li
                              key={n.key}
                              onClick={() => setSelectedNodeKey(active ? null : n.key)}
                              className={`cursor-pointer rounded-xl border-l-4 ${meta.border} px-3.5 py-2.5 transition ${
                                active
                                  ? "bg-violet-50 ring-1 ring-violet-300"
                                  : "bg-slate-50 hover:bg-slate-100"
                              }`}
                            >
                              <div className="flex items-baseline gap-2">
                                <span className="font-bold text-slate-900">{n.label}</span>
                                <span className="font-mono text-[10px] text-slate-400">
                                  {n.key}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {n.description}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Graph Edges (30) + Sentiment Distribution */}
            <div className="space-y-5">
              <div className="max-h-[400px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="mb-4 text-sm font-extrabold text-slate-900">
                  ⇄ Graph Edges (Connections)
                </p>
                <div className="space-y-2">
                  {[
                    { from: "Birthday", to: "Kids", rel: "RECIPIENT_TYPE" },
                    { from: "Birthday", to: "Partner / Spouse", rel: "RECIPIENT_TYPE" },
                    { from: "Birthday", to: "Parents", rel: "RECIPIENT_TYPE" },
                    { from: "Kids", to: "Ring Balloon Arch", rel: "RECOMMENDED_DECOR" },
                    { from: "Kids", to: "Organic Balloon Arch", rel: "RECOMMENDED_DECOR" },
                    { from: "Partner / Spouse", to: "Cabana Canopy Tent", rel: "RECOMMENDED_DECOR" },
                    { from: "Partner / Spouse", to: "Neon Light Backdrop", rel: "RECOMMENDED_DECOR" },
                    { from: "Anniversary", to: "Cabana Canopy Tent", rel: "RECOMMENDED_DECOR" },
                    { from: "Proposal", to: "Ring Balloon Arch", rel: "RECOMMENDED_DECOR" },
                    { from: "Corporate Events", to: "Sequins Wall", rel: "RECOMMENDED_DECOR" },
                    { from: "Car Boot", to: "Under ₹1,800", rel: "BUDGET_TIER" },
                    { from: "Midnight Surprise", to: "₹1,800 - ₹3,500", rel: "BUDGET_TIER" },
                    { from: "Delhi / Noida / Gurgaon", to: "All Occasions", rel: "SUPPORTS" },
                  ].map((edge, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                          {edge.from}
                        </span>
                        <span className="text-slate-400">→</span>
                        <span className="rounded-md bg-pink-100 px-2 py-0.5 text-[11px] font-bold text-pink-700">
                          {edge.to}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold tracking-wide text-slate-400">
                        {edge.rel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="mb-4 text-sm font-extrabold text-slate-900">
                  😊 Sentiment Distribution
                </p>
                <div className="space-y-3">
                  {[
                    { icon: "😐", label: "Neutral", pct: 97, count: "65 (97%)", color: "bg-slate-600" },
                    { icon: "😕", label: "Confused", pct: 1.5, count: "1 (1.5%)", color: "bg-violet-500" },
                    { icon: "😞", label: "Sad", pct: 1.5, count: "1 (1.5%)", color: "bg-rose-400" },
                  ].map((s) => (
                    <div key={s.label} className="grid grid-cols-[100px_1fr_65px] items-center gap-3">
                      <span className="font-semibold text-slate-700">
                        {s.icon} {s.label}
                      </span>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.pct}%` }} />
                      </div>
                      <span className="text-right text-[11px] font-semibold text-slate-500">
                        {s.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "doubts" && (
          doubts.length === 0 ? (
            <p className="py-10 text-center text-sm font-semibold text-slate-500">
              All caught up! No pending unanswered customer doubts.
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {doubts.map((d) => (
                <div key={d.id} className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <p className="font-bold text-slate-900">{d.question}</p>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={d.answer}
                      onChange={(e) =>
                        setDoubts((prev) =>
                          prev.map((x) => (x.id === d.id ? { ...x, answer: e.target.value } : x))
                        )
                      }
                      placeholder="Teach the bot the correct answer..."
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 outline-none focus:border-violet-500"
                    />
                    <button
                      onClick={() => {
                        if (!d.answer.trim()) return;
                        setIntents((prev) => [
                          {
                            key: `INTENT_LEARNED_${d.id}`,
                            title: d.question.slice(0, 42),
                            category: "Self-Learned",
                            tone: "Friendly",
                            priority: 10,
                            phrase_count: 1,
                            sample_response: d.answer,
                            status: "Active",
                          },
                          ...prev,
                        ]);
                        setDoubts((prev) => prev.filter((x) => x.id !== d.id));
                      }}
                      className="rounded-lg bg-gradient-to-r from-violet-600 to-pink-500 px-3.5 py-1.5 font-bold text-white"
                    >
                      Teach Bot
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {tab === "settings" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSavedNotice(true);
              setTimeout(() => setSavedNotice(false), 2500);
            }}
            className="space-y-5 text-xs"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Primary Gemini Model</label>
                <select value={geminiModel} onChange={(e) => setGeminiModel(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500">
                  <option value="gemini-3.6-flash">Gemini 3.6 Flash (Recommended)</option>
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                  <option value="gemini-flash-latest">Gemini Flash Latest</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Backup / Failover Model</label>
                <select value={backupModel} onChange={(e) => setBackupModel(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500">
                  <option value="nemotron-3.5-lightning-free">Nemotron 3.5 Lightning Free</option>
                  <option value="deepseek-v4-flash-free">DeepSeek V4 Flash Free</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Temperature ({temperature})</label>
                <input type="range" min="0" max="1" step="0.1" value={temperature} onChange={(e) => setTemperature(e.target.value)} className="w-full accent-violet-600" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Max Tokens per Response</label>
                <input type="number" value={maxTokens} onChange={(e) => setMaxTokens(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Max Messages per Session</label>
                <input type="number" value={maxMessages} onChange={(e) => setMaxMessages(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500" />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Chat Timeout (min) / Confidence Threshold</label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={timeoutMin} onChange={(e) => setTimeoutMin(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500" />
                  <input type="number" step="0.05" min="0" max="1" value={confidenceThreshold} onChange={(e) => setConfidenceThreshold(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 rounded-xl bg-slate-50 p-4">
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <input type="checkbox" checked={aiEnabled} onChange={(e) => setAiEnabled(e.target.checked)} className="accent-violet-600" />
                Enable AI Chatbot
              </label>
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <input type="checkbox" checked={learningEnabled} onChange={(e) => setLearningEnabled(e.target.checked)} className="accent-violet-600" />
                Enable Self-Learning
              </label>
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <input type="checkbox" checked={autoNewChat} onChange={(e) => setAutoNewChat(e.target.checked)} className="accent-violet-600" />
                Auto New Chat
              </label>
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-700">Welcome Message</label>
              <textarea rows={3} value={welcome} onChange={(e) => setWelcome(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-violet-500" />
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-6 py-2.5 font-bold text-white shadow hover:opacity-95">
                Save AI Settings
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Settings saved!
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </AdminShell>
  );
}
