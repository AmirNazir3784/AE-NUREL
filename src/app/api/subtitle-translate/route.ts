import { NextResponse } from "next/server";
import {
  buildGeminiPrompt, GEMINI_RESPONSE_SCHEMA, parseGeminiTranslations,
  TranslationRequestError, validateTranslationBatch, type TranslationBatchRequest,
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
  return recent.length > 60;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGemini(req: TranslationBatchRequest, apiKey: string, model: string) {
  let lastError: Error = new Error("Translation failed. Please try again.");
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: buildGeminiPrompt(req) }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
      });
      if (response.status === 429 || response.status >= 500) {
        lastError = new Error(response.status === 429
          ? "Translation is busy right now (rate limit). Wait a moment and press RETRY."
          : "The translation service had a temporary problem. Press RETRY.");
        if (attempt === 0) { await sleep(1500); continue; }
        throw lastError;
      }
      if (!response.ok) throw new Error("The translation service rejected this request. Please try again.");
      return parseGeminiTranslations(await response.json(), req);
    } catch (error) {
      lastError = error instanceof Error ? error : lastError;
      const retryable = /different number|invalid|empty|missed|duplicate|fetch|timeout|aborted/i.test(lastError.message);
      if (attempt === 0 && retryable) { await sleep(800); continue; }
      throw lastError;
    }
  }
  throw lastError;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return NextResponse.json({ error: "Translation is not set up yet. The site owner needs to add the GEMINI_API_KEY environment variable." }, { status: 503 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 512 * 1024) return NextResponse.json({ error: "This subtitle batch is too large." }, { status: 413 });
  if (rateLimited(request)) return NextResponse.json({ error: "Too many translation requests. Wait a few minutes and try again." }, { status: 429 });
  let req: TranslationBatchRequest;
  try {
    req = validateTranslationBatch(await request.json());
  } catch (error) {
    const status = error instanceof TranslationRequestError ? error.status : 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid translation request." }, { status });
  }
  const configured = process.env.GEMINI_MODEL?.trim() ?? "";
  const model = /^[a-z0-9][a-z0-9.-]*$/i.test(configured) ? configured : "gemini-2.5-flash";
  try {
    const translations = await callGemini(req, apiKey, model);
    return NextResponse.json({ translations });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Translation failed. Please try again." }, { status: 502 });
  }
}
