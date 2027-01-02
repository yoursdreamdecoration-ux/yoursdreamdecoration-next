import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

function pcm16ToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1): Buffer {
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // bits per sample
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function sanitizeKey(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9_]+/g, "").slice(0, 64);
}

export async function GET(req: NextRequest) {
  const text = (req.nextUrl.searchParams.get("text") || "").trim().slice(0, 500);
  const voiceName = (req.nextUrl.searchParams.get("voice") || "Kore").trim();
  const intentKey = sanitizeKey(req.nextUrl.searchParams.get("intentKey") || "");

  if (!text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ucmawwmxjezzkmvnztyp.supabase.co";
  const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_HxFVApTcAIC_g8hyN8KHdg_IpOjB--X";
  const storageObjPath = intentKey ? `intents/${intentKey}.wav` : "";
  const publicAudioUrl = storageObjPath
    ? `${sbUrl}/storage/v1/object/public/ydd-voices/${storageObjPath}`
    : "";

  // 1a. Check Supabase Storage online (works on Vercel & localhost, 0 Gemini calls!)
  if (publicAudioUrl) {
    try {
      const cachedRes = await fetch(publicAudioUrl);
      if (cachedRes.ok) {
        const buf = await cachedRes.arrayBuffer();
        return new NextResponse(new Uint8Array(buf), {
          status: 200,
          headers: {
            "Content-Type": "audio/wav",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Voice-Cache": "SUPABASE-HIT",
          },
        });
      }
    } catch {
      // Fall through to local/Gemini
    }
  }

  // 1b. Serve permanently saved intent WAV from local disk if available (0 API calls!)
  const intentsDir = path.join(process.cwd(), "public", "audio", "intents");
  const savedPath = intentKey ? path.join(intentsDir, `${intentKey}.wav`) : "";
  if (savedPath && fs.existsSync(savedPath)) {
    const fileBuf = fs.readFileSync(savedPath);
    return new NextResponse(new Uint8Array(fileBuf), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Voice-Cache": "HIT",
      },
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Say this warmly and naturally in an Indian friendly assistant tone: ${text}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: "gemini_tts_failed", status: res.status, details: errText.slice(0, 400) },
        { status: 502 }
      );
    }

    const data = await res.json();
    const audioPart = data?.candidates?.[0]?.content?.parts?.find(
      (p: { inlineData?: { data?: string; mimeType?: string } }) => p?.inlineData?.data
    );
    if (!audioPart?.inlineData?.data) {
      return NextResponse.json({ error: "No audio returned from Gemini" }, { status: 502 });
    }

    const pcm = Buffer.from(audioPart.inlineData.data, "base64");
    const wav = pcm16ToWav(pcm, 24000, 1);

    // 2a. Permanently upload WAV to Supabase Storage (works on Vercel & localhost!)
    if (storageObjPath) {
      try {
        await fetch(`${sbUrl}/storage/v1/object/ydd-voices/${storageObjPath}`, {
          method: "POST",
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
            "Content-Type": "audio/wav",
            "x-upsert": "true",
          },
          body: new Uint8Array(wav),
        });
      } catch {
        // Non-blocking
      }
    }

    // 2b. Also save WAV locally under public/audio/intents/<intentKey>.wav (local dev)
    if (savedPath) {
      try {
        fs.mkdirSync(intentsDir, { recursive: true });
        fs.writeFileSync(savedPath, wav);
      } catch {
        // Read-only filesystem (e.g. Vercel serverless) — ignore safely
      }
    }

    return new NextResponse(new Uint8Array(wav), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Voice-Cache": "MISS",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "tts_exception", message: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
