import { NextResponse } from "next/server";
import {
  buildDetectPrompt, buildGeminiRequestBody, buildGlossaryPrompt, buildProofreadPrompt,
  classifyGeminiHttpError, cleanGeminiApiKey, geminiModelCandidates, parseDetectedLanguage,
  parseGeminiTranslations, parseGlossary, scriptIssue, TranslationRequestError,
  validateSubtitleApiRequest, type GeminiRequestVariant, type TranslationBatchRequest,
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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class GeminiFailure extends Error {
  category: string;
  constructor(message: string, category: string) { super(message); this.category = category; }
}

async function callGeminiJson(prompt: string, apiKey: string, models: string[], dummyReq: TranslationBatchRequest) {
  let lastFailure = new GeminiFailure("Translation failed. Please try again.", "service");
  for (const model of models) {
    for (const variant of ["json", "plain"] as GeminiRequestVariant[]) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
          signal: AbortSignal.timeout(90_000),
          body: JSON.stringify(buildGeminiRequestBody(dummyReq, variant, "", prompt)),
        });
        if (response.ok) return await response.json();
        const body = (await response.text().catch(() => "")).slice(0, 1000);
        console.error("[subtitle-translate] Gemini HTTP error", { model, variant, status: response.status, body: body.split(apiKey).join("[redacted]").slice(0, 500) });
        const classified = classifyGeminiHttpError(response.status, body);
        lastFailure = new GeminiFailure(classified.message, classified.category);
        if (!classified.trySimpler && !classified.tryNextModel) throw lastFailure;
        if (classified.tryNextModel && !classified.trySimpler) break;
      } catch (error) {
        if (error instanceof GeminiFailure) throw error;
        lastFailure = new GeminiFailure("Could not reach the translation service. Press RETRY.", "service");
      }
    }
  }
  throw lastFailure;
}

async function callGemini(req: TranslationBatchRequest, apiKey: string, models: string[], promptOverride?: string) {
  const variants: GeminiRequestVariant[] = ["schema", "json", "plain"];
  let lastFailure = new GeminiFailure("Translation failed. Please try again.", "service");

  for (const model of models) {
    for (const variant of variants) {
      let correction = "";
      for (let attempt = 0; attempt < 3; attempt++) {
        let response: Response;
        try {
          response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
            signal: AbortSignal.timeout(90_000),
            body: JSON.stringify(buildGeminiRequestBody(req, variant, correction, promptOverride)),
          });
        } catch (error) {
          console.error("[subtitle-translate] Gemini network error", { model, variant, message: error instanceof Error ? error.message : "unknown" });
          lastFailure = new GeminiFailure("Could not reach the translation service. Press RETRY.", "service");
          if (attempt < 2) { await sleep(attempt === 0 ? 1000 : 2500); continue; }
          break;
        }

        if (response.ok) {
          try {
            const translations = parseGeminiTranslations(await response.json(), req);
            const issue = scriptIssue(translations, req);
            if (issue && !correction) {
              console.error("[subtitle-translate] wrong-script output, correction retry", { model, variant, issue });
              correction = issue;
              continue;
            }
            if (issue) throw new Error(issue);
            console.log("[subtitle-translate] translated", { model, variant, target: req.target, cues: req.cues.length });
            return translations;
          } catch (error) {
            console.error("[subtitle-translate] Gemini invalid response", { model, variant, message: error instanceof Error ? error.message : "unknown" });
            lastFailure = new GeminiFailure("Gemini returned an invalid translation response. Press RETRY.", "response");
            if (variant !== "plain") break; // try simpler JSON mode
            if (attempt === 0) { await sleep(800); continue; }
            break;
          }
        }

        const body = (await response.text().catch(() => "")).slice(0, 1000);
        const safeBody = body.split(apiKey).join("[redacted]");
        console.error("[subtitle-translate] Gemini HTTP error", { model, variant, status: response.status, body: safeBody.slice(0, 500) });
        const classified = classifyGeminiHttpError(response.status, body);
        lastFailure = new GeminiFailure(classified.message, classified.category);

        if ((response.status === 429 || response.status >= 500) && attempt < 2) { await sleep(attempt === 0 ? 1500 : 3500); continue; }
        if (classified.trySimpler && variant !== "plain") break; // schema -> json -> plain
        if (classified.tryNextModel) break; // next variant loop ends via flag below
        throw lastFailure;
      }
      // If this model was rejected as unavailable/request-format after all variants, move to next model.
      if (!["model", "request", "response", "quota", "service"].includes(lastFailure.category)) throw lastFailure;
      if (variant === "plain" || ["model", "quota", "service"].includes(lastFailure.category)) break;
    }
    if (!["model", "request", "response", "quota", "service"].includes(lastFailure.category)) throw lastFailure;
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
    if (parsed.mode === "detect") {
      const dummy: TranslationBatchRequest = { source: "en", target: "ur", totalCues: 1, cues: [{ index: 0, text: "x" }], contextBefore: [], contextAfter: [] };
      try {
        const payload = await callGeminiJson(buildDetectPrompt(parsed.sample), apiKey, models, dummy);
        return NextResponse.json(parseDetectedLanguage(payload));
      } catch (error) {
        console.error("[subtitle-translate] detect failed, falling back to English", { message: error instanceof Error ? error.message : "unknown" });
        return NextResponse.json({ code: "en", fallback: true });
      }
    }
    if (parsed.mode === "glossary") {
      const dummy: TranslationBatchRequest = { source: parsed.source, target: parsed.target, totalCues: 1, cues: [{ index: 0, text: "x" }], contextBefore: [], contextAfter: [] };
      try {
        const payload = await callGeminiJson(buildGlossaryPrompt(parsed), apiKey, models, dummy);
        return NextResponse.json(parseGlossary(payload));
      } catch (error) {
        console.error("[subtitle-translate] glossary failed, continuing without it", { message: error instanceof Error ? error.message : "unknown" });
        return NextResponse.json({ glossary: [], tone: "", fallback: true });
      }
    }
    const req = parsed;
    const draft = await callGemini(req, apiKey, models);
    // Second proofread pass: accuracy over speed. If proofread fails, keep
    // the first translation instead of failing the whole job.
    try {
      const translations = await callGemini(req, apiKey, models, buildProofreadPrompt(req, draft));
      return NextResponse.json({ translations });
    } catch (error) {
      console.error("[subtitle-translate] proofread failed, keeping draft", { message: error instanceof Error ? error.message : "unknown" });
      return NextResponse.json({ translations: draft });
    }
  } catch (error) {
    const failure = error instanceof GeminiFailure ? error : new GeminiFailure("Translation failed. Please try again.", "service");
    return NextResponse.json({ error: failure.message, code: failure.category }, { status: failure.category === "quota" ? 429 : 502 });
  }
}
