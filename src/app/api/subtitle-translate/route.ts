import { NextResponse } from "next/server";
import {
  buildGeminiRequestBody, classifyGeminiHttpError, cleanGeminiApiKey,
  geminiModelCandidates, GeminiResponseError, parseGeminiTranslations, scriptIssue,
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
  indexes: number[];
  partial: ReturnType<typeof parseGeminiTranslations>;
  constructor(message: string, category: string, indexes: number[] = [], partial: ReturnType<typeof parseGeminiTranslations> = []) {
    super(message); this.category = category; this.indexes = indexes; this.partial = partial;
  }
}

async function callGeminiOnce(req: TranslationBatchRequest, apiKey: string, models: string[], promptOverride?: string) {
  // Bounded attempts: one try per model. Schema fallback only on explicit
  // 400/request-format or invalid-JSON errors; timeout/429/503 go straight
  // to the next model. No same-model retry loops.
  const variants: GeminiRequestVariant[] = ["schema", "json", "plain"];
  let lastFailure = new GeminiFailure("Translation failed. Please try again.", "service");
  let attempts = 0;
  const MAX_ATTEMPTS = 18;
  // Transient 429/5xx/timeout: after one pass over the model chain, wait and
  // retry the whole chain once (parallel caption batches can briefly
  // overload a model; an instant model hop hits the same overload).
  let transient = false;
  let retryAfterMs = 0;
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  for (let round = 0; round < 2; round++) {
  if (round > 0) {
    if (!transient || attempts >= MAX_ATTEMPTS) break;
    const wait = Math.min(45000, Math.max(retryAfterMs, 2500) + Math.random() * 1000);
    console.error("[subtitle-translate] transient failure, backoff retry", { waitMs: Math.round(wait), attempts });
    await sleep(wait);
    transient = false; retryAfterMs = 0;
  }

  for (const model of models) {
    let variantIndex = 0;
    let correction = "";
    let correctionsUsed = 0;
    while (variantIndex < variants.length && attempts < MAX_ATTEMPTS) {
      const variant = variants[variantIndex];
      attempts++;
      let response: Response;
      try {
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
          signal: AbortSignal.timeout(35_000),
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
          const responseError = error instanceof GeminiResponseError ? error : null;
          const partial = (responseError as (GeminiResponseError & { partial?: ReturnType<typeof parseGeminiTranslations> }) | null)?.partial ?? [];
          lastFailure = new GeminiFailure("Gemini returned an incomplete translation response. Press RETRY.", "response", responseError?.indexes ?? [], partial);
          // Missing/invalid cues only: keep the good cues and let the wrapper
          // retry just the bad indexes instead of failing the whole batch.
          if (partial.length && responseError?.indexes.length && responseError.indexes.length < req.cues.length) break;
          if (variant !== "plain") { variantIndex++; continue; } // simpler JSON mode
          break; // next model
        }
        const issue = scriptIssue(translations, req);
        if (issue && correctionsUsed < 2) {
          console.error("[subtitle-translate] wrong-script output, conversion retry", { model, variant, issue, correctionsUsed });
          correctionsUsed++;
          correction = `${issue} This is a script-conversion pass: keep the same meaning and cue indexes, but rewrite every word in the target native script only, keeping native diacritics and special letters.`;
          continue;
        }
        // Still wrong script on this model: try the next model instead of
        // failing the whole file. The wrapper below then splits the batch
        // so one stubborn cue cannot reject every other cue.
        if (issue) {
          lastFailure = new GeminiFailure("Gemini returned captions in the wrong script. Press RETRY.", "script");
          break;
        }
        console.log("[subtitle-translate] translated", { model, variant, target: req.target, cues: req.cues.length, attempts });
        return translations;
      }

      const body = (await response.text().catch(() => "")).slice(0, 1000);
      const safeBody = body.split(apiKey).join("[redacted]");
      console.error("[subtitle-translate] Gemini HTTP error", { model, variant, status: response.status, body: safeBody.slice(0, 500) });
      const classified = classifyGeminiHttpError(response.status, body);
      lastFailure = new GeminiFailure(classified.message, classified.category);

      // A 401/403 can be per-model access on this key, not a dead key:
      // fall through to the next model instead of failing every language.
      if (response.status === 429 || response.status >= 500) {
        transient = true;
        const ra = Number(response.headers.get("retry-after"));
        if (Number.isFinite(ra) && ra > 0) retryAfterMs = Math.max(retryAfterMs, ra * 1000);
        const delay = body.match(/retryDelay"?\s*:\s*"?(\d+(?:\.\d+)?)s/i);
        if (delay) retryAfterMs = Math.max(retryAfterMs, Number(delay[1]) * 1000);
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

async function callGemini(req: TranslationBatchRequest, apiKey: string, models: string[], promptOverride?: string): Promise<ReturnType<typeof parseGeminiTranslations>> {
  try {
    return await callGeminiOnce(req, apiKey, models, promptOverride);
  } catch (error) {
    const failure = error instanceof GeminiFailure ? error : null;
    if (!failure) throw error;
    // Some cues came back good and some missing/invalid: retry only the bad
    // indexes (recursively, so they can split further) and merge by index.
    if (failure.category === "response" && failure.partial.length && failure.indexes.length && failure.indexes.length < req.cues.length) {
      const bad = new Set(failure.indexes);
      const retry = await callGemini({ ...req, cues: req.cues.filter((cue) => bad.has(cue.index)) }, apiKey, models, promptOverride);
      const byIndex = new Map([...failure.partial, ...retry].map((cue) => [cue.index, cue]));
      return req.cues.map((cue) => byIndex.get(cue.index)!);
    }
    // Wrong script / malformed or truncated JSON / blocked or rejected
    // request is usually one cue or an over-large batch. Split and retry
    // each half through the full model + script-conversion chain, keeping
    // the original indexes, down to a single cue.
    if (!["script", "response", "request", "model", "service", "quota"].includes(failure.category) || req.cues.length <= 1) throw error;
    // Quota failures split only while the batch is still largish, so a
    // rate limit is not made worse by many tiny calls.
    if (failure.category === "quota" && req.cues.length <= 5) throw error;
    const mid = Math.ceil(req.cues.length / 2);
    console.error("[subtitle-translate] splitting batch after failure", { category: failure.category, target: req.target, cues: req.cues.length });
    const left = await callGemini({ ...req, cues: req.cues.slice(0, mid) }, apiKey, models, promptOverride);
    const right = await callGemini({ ...req, cues: req.cues.slice(mid) }, apiKey, models, promptOverride);
    return [...left, ...right];
  }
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
    if (!(error instanceof GeminiFailure)) console.error("[subtitle-translate] unexpected failure", { target: parsed.target, cues: parsed.cues.length, message: error instanceof Error ? error.message : "unknown" });
    const failure = error instanceof GeminiFailure ? error : new GeminiFailure("Translation failed. Please try again.", "service");
    return NextResponse.json({ error: failure.message, code: failure.category }, { status: failure.category === "quota" ? 429 : 502 });
  }
}
