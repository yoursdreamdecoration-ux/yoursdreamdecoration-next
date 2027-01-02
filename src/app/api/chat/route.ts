import { NextRequest, NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function makeIntentKey(message: string): string {
  const clean = message
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
  return `INTENT_LEARNED_${clean || Date.now()}`;
}

async function saveLearnedIntent(intentKey: string, question: string, reply: string) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/ydd_chatbot_intents?on_conflict=intent_key`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify({
        intent_key: intentKey,
        title: question.slice(0, 60),
        category: "Self-Learned",
        tone: "Friendly",
        priority: 6,
        response_en: reply,
        response_hinglish: reply,
        is_active: true,
      }),
    });
  } catch {
    // Non-blocking
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body?.message || "").trim();
    if (!message) {
      return NextResponse.json({ error: "Missing message" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });
    }

    const systemPrompt = `You are the friendly sales assistant for YoursDreamDecoration (balloon & event decoration in Delhi NCR: Delhi, Noida, Greater Noida, Gurgaon, Ghaziabad, Faridabad).
Rules:
- Reply in short, natural Hinglish (max 2 sentences, warm & human).
- Packages start at ₹1,000. Express same-day setup in 2-3 hours. Token advance ₹300-₹500. Free reschedule 24h before. Offer code DREAM10 for 10% off. Phone/WhatsApp: +91-9654861504.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: `${systemPrompt}\n\nCustomer: ${message}` }] },
          ],
          generationConfig: { temperature: 0.6, maxOutputTokens: 160 },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: "gemini_chat_failed", status: res.status, details: errText.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "Namaste! Batayiye aaj hum aapke liye kaun sa khubsurat decoration plan karein?";

    const intentKey = makeIntentKey(message);
    await saveLearnedIntent(intentKey, message, reply);

    return NextResponse.json({ reply, intentKey, source: "gemini_learned" });
  } catch (err) {
    return NextResponse.json(
      { error: "chat_exception", message: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
