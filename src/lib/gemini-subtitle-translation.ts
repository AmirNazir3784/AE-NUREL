export const SUBTITLE_TRANSLATION_CODES = "af am ar ast az ba be bg bn br bs ca ceb cs cy da de el en es et fa ff fi fr fy ga gd gl gu ha he hi hr ht hu hy id ig ilo is it ja jv ka kk km kn ko lb lg ln lo lt lv mg mk ml mn mr ms my ne nl no ns oc or pa pl ps pt ro ru sd si sk sl so sq sr ss su sv sw ta th tl tn tr uk ur uz vi wo xh yi yo zh zu".split(" ");
export const MAX_SUBTITLE_CUES = 3000;
export const MAX_BATCH_CUES = 25;
export type TranslationCueInput = { index: number; text: string };
export type GlossaryEntry = { source: string; target: string; note?: string };
export type TranslationBatchRequest = {
  source: string; target: string; totalCues: number;
  cues: TranslationCueInput[]; contextBefore: string[]; contextAfter: string[];
  glossary?: GlossaryEntry[]; tone?: string;
};
export type DetectRequest = { mode: "detect"; sample: string[] };
export type GlossaryRequest = { mode: "glossary"; source: string; target: string; totalCues: number; sample: string[] };
export type TranslateRequest = TranslationBatchRequest & { mode?: "translate" };
export type SubtitleApiRequest = DetectRequest | GlossaryRequest | TranslateRequest;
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
  const context = (x: unknown): string[] => Array.isArray(x) ? x.filter((s): s is string => typeof s === "string" && s.length <= 1000).slice(0, 5) : [];
  const glossary = Array.isArray(v.glossary) ? v.glossary.filter((g): g is GlossaryEntry => !!g && typeof g === "object" && typeof (g as GlossaryEntry).source === "string" && typeof (g as GlossaryEntry).target === "string").slice(0, 80).map((g) => ({ source: g.source.slice(0, 120), target: g.target.slice(0, 120), note: typeof g.note === "string" ? g.note.slice(0, 160) : undefined })) : [];
  return { source, target, totalCues: v.totalCues as number, cues, contextBefore: context(v.contextBefore), contextAfter: context(v.contextAfter), glossary, tone: typeof v.tone === "string" ? v.tone.slice(0, 300) : undefined };
}
function sampleList(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) throw new TranslationRequestError("Invalid subtitle sample.");
  const sample = value.filter((x): x is string => typeof x === "string" && x.trim().length > 0).map((x) => x.slice(0, 1000)).slice(0, max);
  if (!sample.length || sample.join("").length > 120000) throw new TranslationRequestError("Invalid subtitle sample.");
  return sample;
}
export function validateSubtitleApiRequest(value: unknown): SubtitleApiRequest {
  if (!value || typeof value !== "object") throw new TranslationRequestError("Invalid translation request.");
  const v = value as Record<string, unknown>;
  if (v.mode === "detect") return { mode: "detect", sample: sampleList(v.sample, 60) };
  if (v.mode === "glossary") {
    const source = typeof v.source === "string" ? v.source : ""; const target = typeof v.target === "string" ? v.target : "";
    if (!SUBTITLE_TRANSLATION_CODES.includes(source) || !SUBTITLE_TRANSLATION_CODES.includes(target) || source === target) throw new TranslationRequestError("Choose two different supported languages.");
    if (!Number.isInteger(v.totalCues) || (v.totalCues as number) < 1 || (v.totalCues as number) > MAX_SUBTITLE_CUES) throw new TranslationRequestError("Invalid subtitle file.", 413);
    return { mode: "glossary", source, target, totalCues: v.totalCues as number, sample: sampleList(v.sample, 400) };
  }
  return { ...validateTranslationBatch(value), mode: "translate" };
}

export function buildGeminiPrompt(req: TranslationBatchRequest): string {
  return [
    `You are a professional subtitle translator. Translate every cue from ${languageName(req.source)} (${req.source}) into ${languageName(req.target)} (${req.target}) with maximum accuracy.`,
    `Write ONLY in ${targetScript(req.target).name}. Never use transliteration (Roman letters for ${languageName(req.target)} words) and never use any other script. Use correct native spelling, grammar and punctuation; re-read each cue before returning it.`,
    "Rules:",
    "- Return exactly one translation for every input index, in the same order. Never merge, split, skip, or add cues.",
    "- Use the surrounding context to resolve pronouns, tone, idioms, and ambiguous words, but do not translate the context lines.",
    "- Translate meaning naturally for subtitles; do not translate word-for-word when that would sound wrong. Idioms, slang, profanity, jokes and insults must keep their force and intent in natural target-language equivalents, not literal wording.",
    "- Infer speaker tone, relationships, pronouns and grammatical gender from scene context. Keep dialogue speakable and readable at subtitle speed; do not add or remove meaning.",
    req.tone ? `- Overall tone/register: ${req.tone}` : "",
    req.glossary?.length ? `- Use this glossary EXACTLY for names/places/terms (source => preferred target rendering): ${JSON.stringify(req.glossary)}` : "",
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
    if (/-->|\n\s*\n|[\u0000\uFFFD\uE000-\uF8FF]/.test(clean) || clean.length > Math.max(4000, cue.text.length * 6)) throw new Error("Gemini returned an invalid cue.");
    return { index: cue.index, text: clean || cue.text };
  });
}

export function buildDetectPrompt(sample: string[]): string {
  return `Identify the language of these movie subtitle lines. Choose exactly one code from: ${SUBTITLE_TRANSLATION_CODES.join(" ")}. Judge by vocabulary/grammar, not only script. Return ONLY JSON {"code":"en","confidence":0.95}. Lines: ${JSON.stringify(sample)}`;
}
export function parseDetectedLanguage(payload: unknown): { code: string; confidence: number } {
  const root = payload as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const text = root?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const parsed = JSON.parse(text) as { code?: unknown; confidence?: unknown };
  if (typeof parsed.code !== "string" || !SUBTITLE_TRANSLATION_CODES.includes(parsed.code)) throw new Error("Could not detect the subtitle language.");
  return { code: parsed.code, confidence: typeof parsed.confidence === "number" ? Math.max(0, Math.min(1, parsed.confidence)) : 0 };
}
export function buildGlossaryPrompt(req: GlossaryRequest): string {
  return [
    `You are preparing an accurate movie subtitle translation from ${languageName(req.source)} (${req.source}) to ${languageName(req.target)} (${req.target}), written only in ${targetScript(req.target).name}.`,
    "From the sample dialogue, extract recurring character names, places, organizations, invented terms, titles, catchphrases and culturally specific terms that must stay consistent. For each, give the preferred natural target rendering/transliteration. Do not invent entries not supported by the sample. Also describe overall tone/register, relationships and formality in one short sentence.",
    'Return ONLY JSON {"tone":"...","glossary":[{"source":"...","target":"...","note":"..."}]} with at most 60 entries.',
    `Sample cues (${req.totalCues} total): ${JSON.stringify(req.sample)}`,
  ].join("\n");
}
export function parseGlossary(payload: unknown): { tone: string; glossary: GlossaryEntry[] } {
  const root = payload as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  const text = root?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const parsed = JSON.parse(text) as { tone?: unknown; glossary?: unknown };
  const glossary = Array.isArray(parsed.glossary) ? parsed.glossary.filter((g): g is GlossaryEntry => !!g && typeof g === "object" && typeof (g as GlossaryEntry).source === "string" && typeof (g as GlossaryEntry).target === "string").slice(0, 60) : [];
  return { tone: typeof parsed.tone === "string" ? parsed.tone.slice(0, 300) : "", glossary };
}
export function buildProofreadPrompt(req: TranslationBatchRequest, draft: TranslationCueInput[]): string {
  return [
    `You are a senior subtitle proofreader. Compare each ${languageName(req.source)} source cue with its ${languageName(req.target)} draft and return the corrected final cue.`,
    `Write ONLY in ${targetScript(req.target).name} with correct native spelling/grammar. Fix mistranslations, wrong pronouns/gender, unnatural idioms/slang/profanity/humor, inconsistent names and awkward literal wording. Keep meaning, tone, tags, line breaks, names/numbers and readable subtitle length.`,
    req.tone ? `Overall tone/register: ${req.tone}` : "",
    req.glossary?.length ? `Glossary to follow exactly: ${JSON.stringify(req.glossary)}` : "",
    req.contextBefore.length ? `Context before: ${JSON.stringify(req.contextBefore)}` : "",
    req.contextAfter.length ? `Context after: ${JSON.stringify(req.contextAfter)}` : "",
    "Return exactly one final translation per index, same order; never merge/split/skip cues.",
    `Source cues: ${JSON.stringify(req.cues)}`,
    `Draft translations: ${JSON.stringify(draft)}`,
  ].filter(Boolean).join("\n");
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

export function buildGeminiRequestBody(req: TranslationBatchRequest, variant: GeminiRequestVariant, correction = "", promptOverride?: string) {
  const prompt = (promptOverride ?? buildGeminiPrompt(req)) + (correction ? `\nCORRECTION: ${correction}` : "") + (variant === "plain"
    ? '\nReturn ONLY valid JSON in this exact shape: {"translations":[{"index":0,"text":"..."}]}'
    : "");
  return {
    systemInstruction: { parts: [{ text: "You are a professional subtitle translator. Follow the cue indexes exactly and return only the requested JSON." }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      thinkingConfig: { thinkingLevel: "HIGH" },
      maxOutputTokens: 16384,
      ...(variant !== "plain" ? { responseMimeType: "application/json" } : {}),
      ...(variant === "schema" ? { responseSchema: GEMINI_RESPONSE_SCHEMA } : {}),
    },
  };
}


// Native script expected per target language (major non-Latin scripts).
const SCRIPT_RANGES: Record<string, { name: string; ranges: Array<[number, number]> }> = {
  arabic: { name: "Arabic script (Urdu/Arabic/Persian letters)", ranges: [[0x0600,0x06ff],[0x0750,0x077f],[0x08a0,0x08ff],[0xfb50,0xfdff],[0xfe70,0xfeff]] },
  devanagari: { name: "Devanagari script", ranges: [[0x0900,0x097f]] },
  bengali: { name: "Bengali script", ranges: [[0x0980,0x09ff]] },
  gurmukhi: { name: "Gurmukhi script", ranges: [[0x0a00,0x0a7f]] },
  gujarati: { name: "Gujarati script", ranges: [[0x0a80,0x0aff]] },
  oriya: { name: "Odia script", ranges: [[0x0b00,0x0b7f]] },
  tamil: { name: "Tamil script", ranges: [[0x0b80,0x0bff]] },
  malayalam: { name: "Malayalam script", ranges: [[0x0d00,0x0d7f]] },
  kannada: { name: "Kannada script", ranges: [[0x0c80,0x0cff]] },
  sinhala: { name: "Sinhala script", ranges: [[0x0d80,0x0dff]] },
  thai: { name: "Thai script", ranges: [[0x0e00,0x0e7f]] },
  khmer: { name: "Khmer script", ranges: [[0x1780,0x17ff]] },
  myanmar: { name: "Myanmar script", ranges: [[0x1000,0x109f]] },
  ethiopic: { name: "Ethiopic script", ranges: [[0x1200,0x137f]] },
  hebrew: { name: "Hebrew script", ranges: [[0x0590,0x05ff]] },
  greek: { name: "Greek script", ranges: [[0x0370,0x03ff]] },
  cyrillic: { name: "Cyrillic script", ranges: [[0x0400,0x04ff]] },
  armenian: { name: "Armenian script", ranges: [[0x0530,0x058f]] },
  georgian: { name: "Georgian script", ranges: [[0x10a0,0x10ff]] },
  hangul: { name: "Hangul script", ranges: [[0xac00,0xd7af],[0x1100,0x11ff]] },
  han: { name: "Chinese Han characters", ranges: [[0x4e00,0x9fff]] },
  japanese: { name: "Japanese script (hiragana/katakana/kanji)", ranges: [[0x3040,0x30ff],[0x4e00,0x9fff]] },
};
const TARGET_SCRIPT: Record<string, string> = {
  ar:"arabic", fa:"arabic", ps:"arabic", sd:"arabic", ur:"arabic",
  hi:"devanagari", mr:"devanagari", ne:"devanagari", bn:"bengali", pa:"gurmukhi",
  gu:"gujarati", or:"oriya", ta:"tamil", ml:"malayalam", kn:"kannada", si:"sinhala",
  th:"thai", km:"khmer", my:"myanmar", am:"ethiopic", he:"hebrew", yi:"hebrew",
  el:"greek", bg:"cyrillic", be:"cyrillic", mk:"cyrillic", ru:"cyrillic", sr:"cyrillic", uk:"cyrillic", kk:"cyrillic",
  hy:"armenian", ka:"georgian", ko:"hangul", zh:"han", ja:"japanese",
};
export function targetScript(code: string): { name: string; ranges: Array<[number, number]> } {
  const key = TARGET_SCRIPT[code];
  return key ? SCRIPT_RANGES[key] : { name: `the native script of ${languageName(code)}`, ranges: [] };
}
function inRanges(cp: number, ranges: Array<[number, number]>): boolean {
  return ranges.some(([a, b]) => cp >= a && cp <= b);
}
// Returns a correction note when translated text uses the wrong script or garbled chars, else null.
export function scriptIssue(translations: TranslationCueInput[], req: TranslationBatchRequest): string | null {
  const script = targetScript(req.target);
  for (const cue of translations) {
    if (/[\uFFFD\uE000-\uF8FF]/.test(cue.text))
      return `Cue ${cue.index} contained garbled characters. Rewrite every cue cleanly in ${script.name} with correct spelling.`;
    if (!script.ranges.length) {
      const letters = [...cue.text.replace(/<[^>]*>/g, "")].filter((ch) => /\p{L}/u.test(ch));
      const nonLatin = letters.filter((ch) => (ch.codePointAt(0) ?? 0) >= 0x0250).length;
      if (letters.length > 3 && nonLatin > letters.length * 0.4)
        return `Cue ${cue.index} was written in the wrong script. Rewrite EVERY cue in the native script of ${languageName(req.target)}.`;
      continue;
    }
    let expected = 0, foreign = 0;
    for (const ch of cue.text.replace(/<[^>]*>/g, "")) {
      const cp = ch.codePointAt(0) ?? 0;
      if (!/\p{L}/u.test(ch)) continue;
      if (inRanges(cp, script.ranges)) expected++;
      else if (cp >= 0x0250) foreign++; // non-Latin letter outside expected script (Latin names/URLs allowed)
    }
    if (foreign > 2 && foreign > expected * 0.25)
      return `Cue ${cue.index} was written in the wrong script. Rewrite EVERY cue only in ${script.name}, correct native spelling, no transliteration and no other script.`;
    if (expected === 0 && foreign > 0)
      return `Cue ${cue.index} was not written in ${script.name}. Rewrite EVERY cue only in ${script.name}.`;
  }
  return null;
}
