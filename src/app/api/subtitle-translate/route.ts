import { NextResponse } from "next/server";
import {
  buildGeminiRequestBody, classifyGeminiHttpError, cleanGeminiApiKey,
  geminiModelCandidates, parseGeminiTranslations, scriptIssue,
  TranslationRequestError, validateSubtitleApiRequest,
  type GeminiRequestVariant, type TranslationBatchRequest,
} from "@/lib/gemini-subtitle-translation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();
function rateLimited(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [key, value] of hits) if (!value.some((t) => now - t < 10 * 60 * 1000)) hits.delete(key);
  return recent.length > 900;
}

class GeminiFailure extends Error {
  category: string;
  constructor(message: string, category: string) { super(message); this.category = category; }
}

async function callGemini(req: TranslationBatchRequest, apiKey: string, models: string[], promptOverride?: string) {
  // Bounded attempts: one try per model. Schema fallback only on explicit
  // 400/request-format or invalid-JSON errors; timeout/429/503 go straight
  // to the next model. No same-model retry loops.
  const variants: GeminiRequestVariant[] = ["schema", "json", "plain"];
  let lastFailure = new GeminiFailure("Translation failed. Please try again.", "service");
  let attempts = 0;
  let correctionsUsed = 0;
  const MAX_ATTEMPTS = 8;
  // Transient 429/5xx/timeout: after one pass over the model chain, wait and
  // retry the whole chain once (parallel caption batches can briefly
  // overload a model; an instant model hop hits the same overload).
  let transient = false;
  let retryAfterMs = 0;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  for (let round = 0; round < 2; round++) {
  if (round > 0) {
    if (!transient || attempts >= MAX_ATTEMPTS) break;
    const wait = Math.min(8000, Math.max(retryAfterMs, 2500) + Math.random() * 1000);
    console.error("[subtitle-translate] transient failure, backoff retry", { waitMs: Math.round(wait), attempts });
    await sleep(wait);
    transient = false; retryAfterMs = 0;
  }

  for (const model of models) {
    let variantIndex = 0;
    let correction = "";
    while (variantIndex < variants.length && attempts < MAX_ATTEMPTS) {
      const variant = variants[variantIndex];
      attempts++;
      let response: Response;
      try {
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
          signal: AbortSignal.timeout(30_000),
          body: JSON.stringify(buildGeminiRequestBody(req, variant, correction, promptOverride)),
        });
      } catch (error) {
        console.error("[subtitle-translate] Gemini timeout/network, next model", { model, variant, message: error instanceof Error ? error.message : "unknown" });
        lastFailure = new GeminiFailure("The translation service took too long. Press RETRY.", "service");
        transient = true;
        break; // next model, then backoff round
      }

      if (response.ok) {
        let translations;
        try {
          translations = parseGeminiTranslations(await response.json(), req);
        } catch (error) {
          console.error("[subtitle-translate] Gemini invalid response", { model, variant, message: error instanceof Error ? error.message : "unknown" });
          lastFailure = new GeminiFailure("Gemini returned an invalid translation response. Press RETRY.", "response");
          if (variant !== "plain") { variantIndex++; continue; } // simpler JSON mode
          break; // next model
        }
        const issue = scriptIssue(translations, req);
        if (issue && correctionsUsed < 1) {
          console.error("[subtitle-translate] wrong-script output, correction retry", { model, variant, issue, correctionsUsed });
          correctionsUsed++;
          correction = issue;
          continue;
        }
        // Still wrong script after one correction: fail fast with a clear
        // code so the client splits the batch / falls back on-device
        // instead of looping models and variants on the same batch.
        if (issue) throw new GeminiFailure("Gemini returned captions in the wrong script. Press RETRY.", "script");
        console.log("[subtitle-translate] translated", { model, variant, target: req.target, cues: req.cues.length, attempts });
        return translations;
      }

      const body = (await response.text().catch(() => "")).slice(0, 1000);
      const safeBody = body.split(apiKey).join("[redacted]");
      console.error("[subtitle-translate] Gemini HTTP error", { model, variant, status: response.status, body: safeBody.slice(0, 500) });
      const classified = classifyGeminiHttpError(response.status, body);
      lastFailure = new GeminiFailure(classified.message, classified.category);

      if (classified.category === "key") throw lastFailure;
      if (response.status === 429 || response.status >= 500) {
        transient = true;
        const ra = Number(response.headers.get("retry-after"));
        if (Number.isFinite(ra) && ra > 0) retryAfterMs = Math.max(retryAfterMs, ra * 1000);
      }
      // Schema fallback ONLY on explicit 400 request-format errors.
      if (response.status === 400 && classified.trySimpler && variant !== "plain") { variantIndex++; continue; }
      break; // 429/503/404/other: next model immediately, no retry/sleep
    }
    if (attempts >= MAX_ATTEMPTS) break;
  }
  }
  throw lastFailure;
}

export async function POST(request: Request) {
  const apiKey = cleanGeminiApiKey(process.env.GEMINI_API_KEY);
  if (!apiKey) return NextResponse.json({ error: "Translation is not set up yet. Add GEMINI_API_KEY to .env.local (local) or hPanel environment variables (live), restart, and try again.", code: "key_missing" }, { status: 503 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 1024 * 1024) return NextResponse.json({ error: "This subtitle batch is too large." }, { status: 413 });
  if (rateLimited(request)) return NextResponse.json({ error: "Too many translation requests. Wait a few minutes and try again." }, { status: 429 });
  let parsed;
  try {
    parsed = validateSubtitleApiRequest(await request.json());
  } catch (error) {
    const status = error instanceof TranslationRequestError ? error.status : 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid translation request." }, { status });
  }
  try {
    const models = geminiModelCandidates(process.env.GEMINI_MODEL);
    // One Gemini call per batch: auto-detect, names consistency and
    // self-proofread all happen inside the translation prompt.
    const translations = await callGemini(parsed, apiKey, models);
    return NextResponse.json({ translations });
  } catch (error) {
    const failure = error instanceof GeminiFailure ? error : new GeminiFailure("Translation failed. Please try again.", "service");
    return NextResponse.json({ error: failure.message, code: failure.category }, { status: failure.category === "quota" ? 429 : 502 });
  }
}
