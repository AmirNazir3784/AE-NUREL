import { NextResponse } from "next/server";
import { buildTranscribeBody, parseGeminiTranscription } from "@/lib/gemini-transcription";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hits = new Map<string, number[]>();
function rateLimited(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now(); const recent = (hits.get(ip) ?? []).filter(t => now - t < 600_000);
  // Abuse guard only (~5-minute chunks): plenty of audio per 10 minutes.
  recent.push(now); hits.set(ip, recent); return recent.length > 1200;
}
export async function POST(request: Request) {
  const apiKey = (process.env.GEMINI_API_KEY ?? "").trim().replace(/^["']|["']$/g, "");
  if (!apiKey) return NextResponse.json({ error: "Gemini captions are not set up yet. Add GEMINI_API_KEY to .env.local (local) or hPanel environment variables (live), restart, and try again.", code: "key_missing" }, { status: 503 });
  if (rateLimited(request)) return NextResponse.json({ error: "Too many caption requests. Wait a few minutes and try again.", code: "quota" }, { status: 429 });
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob) || !audio.size) return NextResponse.json({ error: "No audio received." }, { status: 400 });
  if (audio.size > 16 * 1024 * 1024) return NextResponse.json({ error: "Audio chunk too large." }, { status: 413 });
  const language = String(form?.get("language") ?? "auto");
  let vocabulary: string[] = [];
  try { const parsed = JSON.parse(String(form?.get("vocabulary") ?? "[]")); if (Array.isArray(parsed)) vocabulary = parsed.filter((v): v is string => typeof v === "string" && !!v.trim()).map(v => v.trim().slice(0, 80)).slice(0, 1000); } catch { vocabulary = []; }
  const model = (process.env.GEMINI_TRANSCRIBE_MODEL ?? "gemini-transcribe-1").trim().replace(/[^a-zA-Z0-9._-]/g, "");
  const base64 = Buffer.from(await audio.arrayBuffer()).toString("base64");
  let lastError = "Gemini caption service had a temporary problem.";
  // Custom vocabulary biases recognition toward names/proper nouns; if a
  // deployment rejects the field (400), retry without it rather than fail.
  for (const attempt of [{ diarization: true, vocabulary }, { diarization: false, vocabulary }, { diarization: false, vocabulary: [] as string[] }]) {
    const diarization = attempt.diarization;
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(240_000),
        body: JSON.stringify(buildTranscribeBody(base64, audio.type || "audio/wav", diarization, language, attempt.vocabulary)),
      });
      if (response.ok) {
        const result = parseGeminiTranscription(await response.json());
        // A silent piece of a long video legitimately returns no words;
        // only the client fails if the whole video has no speech.
        console.log("[caption-transcribe] ok", { model, diarization, words: result.words.length, language: result.language });
        return NextResponse.json(result);
      }
      const body = (await response.text().catch(() => "")).slice(0, 500).split(apiKey).join("[redacted]");
      console.error("[caption-transcribe] Gemini error", { model, diarization, status: response.status, body });
      if (response.status === 429) return NextResponse.json({ error: "Gemini daily quota is finished. Whisper (on-device) will be used instead.", code: "quota" }, { status: 429 });
      if (response.status === 401 || response.status === 403) return NextResponse.json({ error: "Gemini API key was rejected. Check GEMINI_API_KEY, or use Whisper (on-device).", code: "key" }, { status: 502 });
      lastError = response.status === 404 ? `Gemini model ${model} is not available for this key.` : lastError;
      if (response.status !== 400) break;
    } catch (error) {
      console.error("[caption-transcribe] timeout/network", { model, diarization, message: error instanceof Error ? error.message : "unknown" });
      lastError = "Gemini caption service took too long.";
      break;
    }
  }
  return NextResponse.json({ error: lastError, code: "service" }, { status: 502 });
}
