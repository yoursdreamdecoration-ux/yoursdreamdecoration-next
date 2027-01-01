import { SERVICES, SITE_INFO, type ServiceItem } from "@/lib/catalog";
import chatbotMemory from "@/data/chatbot-memory.json";
import phrasesData from "@/data/phrases.json";

export type SalesSignals = {
  categorySlug: string | null;
  subcategorySlug: string | null;
  budgetMax: number | null;
  timeSlot: "Express 2-3 Hrs" | "Midnight 12 AM" | "Today" | "Evening" | "Morning" | null;
  city: string | null;
};

export type SalesResponse = {
  intentKey: string;
  intentTitle: string;
  reply: string;
  score: number;
  signals: SalesSignals;
  products: ServiceItem[];
  upsell: string | null;
};

const TITLE_TO_INTENT = new Map(
  chatbotMemory.core_intents.map((it) => [it.title, it])
);
const INTENT_KEY_SET = new Set(chatbotMemory.core_intents.map((it) => it.key));

export function extractSalesSignals(message: string): SalesSignals {
  const l = message.toLowerCase();

  let categorySlug: string | null = null;
  let subcategorySlug: string | null = null;

  if (l.includes("baby shower") || l.includes("godh")) {
    categorySlug = "kids-special";
    subcategorySlug = "baby-shower";
  } else if (l.includes("1st birthday") || l.includes("first birthday")) {
    categorySlug = "kids-special";
    subcategorySlug = "1st-birthday";
  } else if (l.includes("naming")) {
    categorySlug = "kids-special";
    subcategorySlug = "naming-ceremony-decoration";
  } else if (l.includes("annaprashan")) {
    categorySlug = "kids-special";
    subcategorySlug = "annaprashan";
  } else if (l.includes("balloon entry") || l.includes("gate")) {
    categorySlug = "kids-special";
    subcategorySlug = "balloon-entry-gate";
  } else if (l.includes("theme") || l.includes("barbie") || l.includes("jungle") || l.includes("unicorn") || l.includes("spiderman")) {
    categorySlug = "kids-special";
    subcategorySlug = "theme-decoration";
  } else if (l.includes("kid") || l.includes("birthday") || l.includes("bday") || l.includes("janamdin")) {
    categorySlug = "kids-special";
    subcategorySlug = "kids-birthday-decoration";
  } else if (l.includes("proposal") || l.includes("marry me") || l.includes("propose")) {
    categorySlug = "couples-special";
    subcategorySlug = "romantic-proposal-decoration";
  } else if (l.includes("canopy") || l.includes("cabana")) {
    categorySlug = "couples-special";
    subcategorySlug = "romantic-canopy-decoration";
  } else if (l.includes("anniversary") || l.includes("saalgirah")) {
    categorySlug = "couples-special";
    subcategorySlug = "anniversary-decoration";
  } else if (l.includes("romantic") || l.includes("couple") || l.includes("wife") || l.includes("husband")) {
    categorySlug = "couples-special";
    subcategorySlug = "romantic-decoration";
  } else if (l.includes("car boot") || l.includes("dicky") || l.includes("trunk")) {
    categorySlug = "adults-decorations";
    subcategorySlug = "car-boot-decoration";
  } else if (l.includes("bachelorette") || l.includes("bride to be")) {
    categorySlug = "adults-decorations";
    subcategorySlug = "bachelorette";
  } else if (l.includes("sequin")) {
    categorySlug = "adults-decorations";
    subcategorySlug = "sequin-panel";
  } else if (l.includes("ring")) {
    categorySlug = "adults-decorations";
    subcategorySlug = "ring-setup";
  } else if (l.includes("haldi")) {
    categorySlug = "wedding-decoration";
    subcategorySlug = "haldi-decoration";
  } else if (l.includes("mehndi") || l.includes("mehendi")) {
    categorySlug = "wedding-decoration";
    subcategorySlug = "mehndi-decoration";
  } else if (l.includes("just married") || l.includes("wedding")) {
    categorySlug = "wedding-decoration";
    subcategorySlug = "just-married";
  } else if (l.includes("premium") || l.includes("luxury")) {
    categorySlug = "premium-setup";
    subcategorySlug = "premium-decor";
  }

  let budgetMax: number | null = null;
  const priceMatch = l.match(/(?:under|below|max|within|me)?\s*(?:₹|rs\.?)?\s*(\d{3,5})\b/);
  if (priceMatch) {
    const val = Number(priceMatch[1]);
    if (val >= 500 && val <= 50000) budgetMax = val;
  }

  let timeSlot: SalesSignals["timeSlot"] = null;
  if (l.includes("urgent") || l.includes("2 hour") || l.includes("2 ghante") || l.includes("abhi") || l.includes("express")) {
    timeSlot = "Express 2-3 Hrs";
  } else if (l.includes("midnight") || l.includes("12 am") || l.includes("12am") || l.includes("raat")) {
    timeSlot = "Midnight 12 AM";
  } else if (l.includes("today") || l.includes("aaj") || l.includes("same day") || l.includes("same-day")) {
    timeSlot = "Today";
  } else if (l.includes("evening") || l.includes("shaam") || l.includes("sham")) {
    timeSlot = "Evening";
  } else if (l.includes("morning") || l.includes("subah")) {
    timeSlot = "Morning";
  }

  let city: string | null = null;
  if (l.includes("greater noida")) city = "Greater Noida";
  else if (l.includes("noida")) city = "Noida";
  else if (l.includes("gurgaon") || l.includes("gurugram")) city = "Gurugram";
  else if (l.includes("ghaziabad")) city = "Ghaziabad";
  else if (l.includes("faridabad")) city = "Faridabad";
  else if (l.includes("delhi")) city = "Delhi";

  return { categorySlug, subcategorySlug, budgetMax, timeSlot, city };
}

export function buildSalesResponse(message: string): SalesResponse {
  const lower = message.trim().toLowerCase();
  const tokens = lower.split(/[^a-z0-9\u0900-\u097f]+/).filter((t) => t.length >= 2);
  const scores = new Map<string, number>();

  const addScore = (key: string, pts: number) => {
    if (!INTENT_KEY_SET.has(key)) return;
    scores.set(key, (scores.get(key) ?? 0) + pts);
  };

  // Fast-path exact greetings (since phrases.json only stores the first 100 phrases)
  if (/^(hi+|hey+|hlo+|hello+|namaste|namaskar|good morning|good evening|good afternoon)\b/.test(lower)) {
    addScore("INTENT_GREETING", 10);
  }
  if (lower.includes("thank") || lower.includes("shukriya") || lower.includes("dhanyawad")) {
    addScore("INTENT_COMPLIMENTS_THANKS", 8);
  }
  if (/^(bye+|goodbye|ok bye|alvida)\b/.test(lower)) {
    addScore("INTENT_GOODBYE", 8);
  }
  if (lower.includes("discount") || lower.includes("coupon") || lower.includes("offer") || lower.includes("dream10")) {
    addScore("INTENT_OFFERS_DISCOUNT", 8);
  }
  if (lower.includes("advance") || lower.includes("token") || lower.includes("payment") || lower.includes("cod") || lower.includes("upi")) {
    addScore("INTENT_PRICING_ADVANCE", 8);
  }
  if (lower.includes("cancel") || lower.includes("refund") || lower.includes("reschedule")) {
    addScore("INTENT_CANCELLATION_REFUND", 8);
  }
  if (lower.includes("track") || lower.includes("order status") || lower.includes("booking id")) {
    addScore("INTENT_TRACK_ORDER", 8);
  }
  if (lower.includes("balloon quality") || lower.includes("kitne din") || lower.includes("leak")) {
    addScore("INTENT_BALLOON_QUALITY", 8);
  }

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

  const signals = extractSalesSignals(message);

  // Sync matching products by category, subcategory, and budget
  let pool = SERVICES;
  if (signals.subcategorySlug) {
    const bySub = pool.filter((s) => s.subcategorySlug === signals.subcategorySlug);
    if (bySub.length > 0) pool = bySub;
  } else if (signals.categorySlug) {
    const byCat = pool.filter((s) => s.categorySlug === signals.categorySlug);
    if (byCat.length > 0) pool = byCat;
  }
  if (signals.budgetMax !== null) {
    const byBudget = pool.filter((s) => s.price <= signals.budgetMax!);
    if (byBudget.length > 0) pool = byBudget;
  }
  const products =
    signals.categorySlug || signals.subcategorySlug || signals.budgetMax !== null
      ? pool.slice(0, 3)
      : [];

  const matched =
    bestKey !== "INTENT_FALLBACK"
      ? chatbotMemory.core_intents.find((i) => i.key === bestKey)
      : null;

  const metaParts: string[] = [];
  if (signals.city) metaParts.push(`📍 ${signals.city}`);
  if (signals.timeSlot) metaParts.push(`⏱ ${signals.timeSlot}`);
  if (signals.budgetMax) metaParts.push(`💰 Under ₹${signals.budgetMax.toLocaleString("en-IN")}`);

const INTENT_SPOKEN_TEXT: Record<string, string> = {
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
  INTENT_THEME_REQUESTS: "Theme party to sabse mazedaar hoti hai! Hamare paas Jungle Safari, Barbie, Superhero aur Space jaise 20+ trending themes hain.",
  INTENT_MIDNIGHT: "Midnight surprise! Raat 12 baje ke liye hum chupchap aur time par perfect setup kar dete hain.",
  INTENT_CORPORATE_EVENTS: "Corporate events, boss ka birthday, team celebration aur annual day ke liye hum shandaar office decoration karte hain.",
  INTENT_TRACK_ORDER: "Apni booking track karne ke liye kripya apni Order ID share karein ya WhatsApp par sampark karein.",
  INTENT_MULTI_ROOM: "Multi-room ya bade venue ke liye hum alag dedicated team bhejte hain taki pura setup ek saath taiyaar ho jaye.",
  INTENT_NRI_REMOTE: "Agar aap videsh ya dusre sheher se plan kar rahe hain, to chinta na karein. Hum live photo share karke sab remotely handle karte hain.",
  INTENT_GIFTS_ADDONS: "Setup ko aur khaas banane ke liye aap LED lights, rose petals, neon signs ya cake add kar sakte hain.",
  INTENT_TERRACE_OUTDOOR: "Terrace, balcony ya garden me fairy lights aur candles ke saath outdoor setup bahut magical lagta hai.",
  INTENT_TIME_SLOT: "Hamare paas morning, afternoon, evening aur midnight ke flexible time slots available hain.",
  INTENT_BALLOON_QUALITY: "Hamare premium latex balloons ghar ke andar 12 se 24 ghante tak aasani se phoole rehte hain.",
  INTENT_SURPRISE_IDEAS: "Surprise plan karne me mujhe bahut maza aata hai! Batayiye, kiske liye hai — partner, bachhe ya parents?",
  INTENT_COMPETITOR: "YoursDreamDecoration me aapko milte hain verified decorators, transparent pricing aur free reschedule policy.",
  INTENT_HOW_IT_WORKS: "Booking bahut aasaan hai! Apna pasandida design chunein, date aur time batayein, aur chhote token advance se slot confirm karein.",
  INTENT_DECORATOR_ARRIVAL: "Event se 3 ghante pehle aapko decorator ka naam aur mobile number share kar diya jata hai.",
  INTENT_CUSTOMIZATION_REQUEST: "Ji haan, bilkul! Aap bina kisi extra charge ke pastel, metallic, chrome ya matte balloon colors chun sakte hain.",
  INTENT_PARTNERSHIP: "Hum hamesha Delhi NCR me talented decorators aur business partners ka swagat karte hain. WhatsApp par judein!",
  INTENT_WEATHER: "Outdoor setup ke liye hum waterproof balloons aur mazboot anchoring use karte hain.",
  INTENT_PHOTOS_PORTFOLIO: "Bilkul! Aap hamari website gallery me 250+ asli decoration photos dekh sakte hain.",
  INTENT_RETURNING_CUSTOMER: "Wapas aane ke liye bahut shukriya! Hume khushi hai ki aapne fir se YoursDreamDecoration ko chuna.",
  INTENT_REVIEWS: "Aapke pyaar aur support ke liye dil se shukriya! Aapka ek review hamare liye bahut maayne rakhta hai.",
  INTENT_GOODBYE: "Aapse baat karke bahut accha laga! Jab bhi koi celebration plan karein, bas ek message kar dijiyega.",
  INTENT_COMPLIMENTS_THANKS: "Aapka bahut swagat hai! Aapki khushiyon ko khaas banana hi hamara kaam hai.",
  INTENT_FALLBACK: "Iske baare me hamari team aapko puri jaankari de degi. Kripya WhatsApp ya call par humse judein.",
};

const baseReply =
  INTENT_SPOKEN_TEXT[bestKey] ??
  matched?.sample_response ??
  INTENT_SPOKEN_TEXT.INTENT_FALLBACK;

  const reply =
    metaParts.length > 0
      ? `${baseReply}\n\nSynced: ${metaParts.join(" • ")}`
      : baseReply;

  const upsell =
    products.length > 0
      ? "✨ Add-ons: LED Neon Sign, Rose Petals, Cake & Foil Balloons | Code: DREAM10 (10% OFF)"
      : null;

  return {
    intentKey: bestKey,
    intentTitle: matched?.title ?? "General Help",
    reply,
    score: Math.round(bestScore * 100) / 100,
    signals,
    products,
    upsell,
  };
}

export function buildWhatsAppLink(title: string, signals: SalesSignals): string {
  const details = [
    `Hi ${SITE_INFO.brandName}! I want to book: ${title}`,
    signals.city ? `City: ${signals.city}` : null,
    signals.timeSlot ? `Time Slot: ${signals.timeSlot}` : null,
  ]
    .filter(Boolean)
    .join(" | ");
  return `https://api.whatsapp.com/send?phone=${SITE_INFO.whatsapp}&text=${encodeURIComponent(details)}`;
}

export async function logPendingDoubt(userMessage: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  try {
    await fetch(`${url}/rest/v1/ydd_chatbot_pending_doubts`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        user_message: userMessage,
        detected_lang: "hinglish",
        status: "pending",
      }),
    });
  } catch {
    // Non-blocking
  }
}

export async function saveEnquiry(name: string, phone: string, message: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  try {
    const res = await fetch(`${url}/rest/v1/ydd_enquiries`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ name, phone, message, status: "new" }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
