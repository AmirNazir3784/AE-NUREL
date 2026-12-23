export const SUBTITLE_TRANSLATION_CODES = "af am ar ast az ba be bg bn br bs ca ceb cs cy da de el en es et fa ff fi fr fy ga gd gl gu ha he hi hr ht hu hy id ig ilo is it ja jv ka kk km kn ko lb lg ln lo lt lv mg mk ml mn mr ms my ne nl no ns oc or pa pl ps pt ro ru sd si sk sl so sq sr ss su sv sw ta th tl tn tr uk ur uz vi wo xh yi yo zh zu".split(" ");
export const MAX_SUBTITLE_CUES = 3000;
export const MAX_BATCH_CUES = 80;
export type TranslationCueInput = { index: number; text: string };
export type TranslationBatchRequest = {
  source: string; target: string; totalCues: number;
  cues: TranslationCueInput[]; contextBefore: string[]; contextAfter: string[];
};
export class TranslationRequestError extends Error { status: number; constructor(message: string, status = 400) { super(message); this.status = status; } }

export function languageName(code: string): string {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code; } catch { return code; }
}

export function validateTranslationBatch(value: unknown): TranslationBatchRequest {
  if (!value || typeof value !== "object") throw new TranslationRequestError("Invalid translation request.");
  const v = value as Record<string, unknown>;
  const source = typeof v.source === "string" ? v.source : "";
  const target = typeof v.target === "string" ? v.target : "";
  if (!SUBTITLE_TRANSLATION_CODES.includes(source) || !SUBTITLE_TRANSLATION_CODES.includes(target) || source === target)
    throw new TranslationRequestError("Choose two different supported languages.");
  if (!Number.isInteger(v.totalCues) || (v.totalCues as number) < 1 || (v.totalCues as number) > MAX_SUBTITLE_CUES)
    throw new TranslationRequestError(`This tool translates up to ${MAX_SUBTITLE_CUES} subtitles in one file. Split the file and try again.`, 413);
  if (!Array.isArray(v.cues) || v.cues.length < 1 || v.cues.length > MAX_BATCH_CUES)
    throw new TranslationRequestError("Invalid subtitle batch.");
  const cues: TranslationCueInput[] = [];
  let chars = 0;
  for (const item of v.cues) {
    if (!item || typeof item !== "object") throw new TranslationRequestError("Invalid subtitle cue.");
    const cue = item as Record<string, unknown>;
    if (!Number.isInteger(cue.index) || (cue.index as number) < 0 || (cue.index as number) >= (v.totalCues as number) || typeof cue.text !== "string" || cue.text.length > 4000)
      throw new TranslationRequestError("Invalid subtitle cue.");
    chars += cue.text.length;
    cues.push({ index: cue.index as number, text: cue.text });
  }
  if (chars > 60000) throw new TranslationRequestError("This subtitle batch is too large.", 413);
  if (new Set(cues.map((c) => c.index)).size !== cues.length) throw new TranslationRequestError("Duplicate subtitle cue.");
  const context = (x: unknown): string[] => Array.isArray(x) ? x.filter((s): s is string => typeof s === "string" && s.length <= 1000).slice(0, 3) : [];
  return { source, target, totalCues: v.totalCues as number, cues, contextBefore: context(v.contextBefore), contextAfter: context(v.contextAfter) };
}

export function buildGeminiPrompt(req: TranslationBatchRequest): string {
  return [
    `You are a professional subtitle translator. Translate every cue from ${languageName(req.source)} (${req.source}) into ${languageName(req.target)} (${req.target}) with maximum accuracy.`,
    "Rules:",
    "- Return exactly one translation for every input index, in the same order. Never merge, split, skip, or add cues.",
    "- Use the surrounding context to resolve pronouns, tone, idioms, and ambiguous words, but do not translate the context lines.",
    "- Translate meaning naturally for subtitles; do not translate word-for-word when that would sound wrong.",
    "- Preserve names, numbers, URLs, placeholders, formatting tags (such as <i>...</i>), and intentional line breaks inside each cue.",
    "- Keep repeated lines translated consistently.",
    "- If a cue has no linguistic content (music symbols, numbers, punctuation), copy it unchanged.",
    "- Do not add explanations, timestamps, cue numbers, or quotation marks that were not in the source.",
    req.contextBefore.length ? `Context before (do not translate): ${JSON.stringify(req.contextBefore)}` : "",
    req.contextAfter.length ? `Context after (do not translate): ${JSON.stringify(req.contextAfter)}` : "",
    `Cues to translate as JSON: ${JSON.stringify(req.cues)}`,
  ].filter(Boolean).join("\n");
}

export function parseGeminiTranslations(payload: unknown, req: TranslationBatchRequest): TranslationCueInput[] {
  const root = payload as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const text = root?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
  if (!text) throw new Error("Gemini returned an empty response.");
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("Gemini returned invalid JSON."); }
  const list = (parsed as { translations?: unknown })?.translations;
  if (!Array.isArray(list) || list.length !== req.cues.length) throw new Error("Gemini returned a different number of cues.");
  const byIndex = new Map<number, string>();
  for (const item of list) {
    if (!item || typeof item !== "object") throw new Error("Gemini returned an invalid cue.");
    const cue = item as Record<string, unknown>;
    if (!Number.isInteger(cue.index) || typeof cue.text !== "string") throw new Error("Gemini returned an invalid cue.");
    if (byIndex.has(cue.index as number)) throw new Error("Gemini returned a duplicate cue.");
    byIndex.set(cue.index as number, cue.text);
  }
  return req.cues.map((cue) => {
    const translated = byIndex.get(cue.index);
    if (translated === undefined) throw new Error("Gemini missed a cue.");
    const clean = translated.replace(/\r\n?/g, "\n").trim();
    if (cue.text.trim() && !clean) throw new Error("Gemini returned an empty cue.");
    if (/-->|\n\s*\n|\u0000/.test(clean) || clean.length > Math.max(4000, cue.text.length * 6)) throw new Error("Gemini returned an invalid cue.");
    return { index: cue.index, text: clean || cue.text };
  });
}

export const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    translations: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { index: { type: "INTEGER" }, text: { type: "STRING" } },
        required: ["index", "text"],
      },
    },
  },
  required: ["translations"],
} as const;

export type GeminiRequestVariant = "schema" | "json" | "plain";
export type GeminiErrorCategory = "key" | "quota" | "model" | "request" | "service" | "response";

export function cleanGeminiApiKey(value: string | undefined): string {
  let key = (value ?? "").replace(/^\uFEFF/, "").trim();
  key = key.replace(/^GEMINI_API_KEY\s*=\s*/i, "").trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1).trim();
  return key.replace(/\s+/g, "");
}

export function geminiModelCandidates(configured: string | undefined): string[] {
  let model = (configured ?? "").replace(/^\uFEFF/, "").trim().replace(/^models\//, "");
  if ((model.startsWith('"') && model.endsWith('"')) || (model.startsWith("'") && model.endsWith("'"))) model = model.slice(1, -1).trim();
  const candidates = [/^[a-z0-9][a-z0-9.-]*$/i.test(model) ? model : "", "gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
  return [...new Set(candidates.filter(Boolean))];
}

export function classifyGeminiHttpError(status: number, body: string): { category: GeminiErrorCategory; message: string; trySimpler: boolean; tryNextModel: boolean } {
  const text = body.toLowerCase();
  if (status === 400 && /api key|api_key|invalid.*key|key.*invalid/.test(text))
    return { category: "key", message: "The Gemini API key was rejected. Check the key in .env.local (local) or hPanel (live), then restart and press RETRY.", trySimpler: false, tryNextModel: false };
  if (status === 401 || status === 403)
    return { category: "key", message: "Gemini rejected the API key or this key cannot use the selected model. Check the key restrictions/model access, then press RETRY.", trySimpler: false, tryNextModel: false };
  if (status === 429 || /quota|rate limit|resource_exhausted/.test(text))
    return { category: "quota", message: "Gemini quota/rate limit reached for this key. Wait a moment or check the key quota, then press RETRY.", trySimpler: false, tryNextModel: true };
  if (status === 404 || /model.*(not found|not supported|unavailable)|not found.*model/.test(text))
    return { category: "model", message: "The configured Gemini model is not available for this key.", trySimpler: false, tryNextModel: true };
  if (status === 400)
    return { category: "request", message: "Gemini rejected the translation request format.", trySimpler: true, tryNextModel: true };
  return { category: "service", message: "The translation service had a temporary problem. Press RETRY.", trySimpler: false, tryNextModel: status >= 500 };
}

export function buildGeminiRequestBody(req: TranslationBatchRequest, variant: GeminiRequestVariant) {
  const prompt = buildGeminiPrompt(req) + (variant === "plain"
    ? '\nReturn ONLY valid JSON in this exact shape: {"translations":[{"index":0,"text":"..."}]}'
    : "");
  return {
    systemInstruction: { parts: [{ text: "You are a professional subtitle translator. Follow the cue indexes exactly and return only the requested JSON." }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      thinkingConfig: { thinkingLevel: "LOW" },
      maxOutputTokens: 16384,
      ...(variant !== "plain" ? { responseMimeType: "application/json" } : {}),
      ...(variant === "schema" ? { responseSchema: GEMINI_RESPONSE_SCHEMA } : {}),
    },
  };
}
