export const SUBTITLE_TRANSLATION_CODES = "af am ar ast az ba be bg bn br bs ca ceb cs cy da de el en es et fa ff fi fr fy ga gd gl gu ha he hi hr ht hu hy id ig ilo is it ja jv ka kk km kn ko lb lg ln lo lt lv mg mk ml mn mr ms my ne nl no ns oc or pa pl ps pt ro ru sd si sk sl so sq sr ss su sv sw ta th tl tn tr uk ur uz vi wo xh yi yo zh zu".split(" ");
export const MAX_SUBTITLE_CUES = 20000;
export const MAX_BATCH_CUES = 200;
export type TranslationCueInput = { index: number; text: string };
export type TranslationBatchRequest = {
  source: string; target: string; totalCues: number;
  cues: TranslationCueInput[]; contextBefore: string[]; contextAfter: string[];
  names?: string[];
};
export type TranslateRequest = TranslationBatchRequest & { mode?: "translate" };
export type SubtitleApiRequest = TranslateRequest;
export class TranslationRequestError extends Error { status: number; constructor(message: string, status = 400) { super(message); this.status = status; } }

export function languageName(code: string): string {
  try { return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code; } catch { return code; }
}

export function validateTranslationBatch(value: unknown): TranslationBatchRequest {
  if (!value || typeof value !== "object") throw new TranslationRequestError("Invalid translation request.");
  const v = value as Record<string, unknown>;
  const source = typeof v.source === "string" ? v.source : "";
  const target = typeof v.target === "string" ? v.target : "";
  // Hinglish: Hindi (Devanagari) transliterated into Roman letters.
  const hinglish = target === "hi-Latn";
  if ((source !== "auto" && source !== "hi-Latn" && !SUBTITLE_TRANSLATION_CODES.includes(source)) || (!hinglish && !SUBTITLE_TRANSLATION_CODES.includes(target)) || (hinglish && source !== "hi" && source !== "auto") || source === target)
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
  const names = Array.isArray(v.names) ? v.names.filter((n): n is string => typeof n === "string" && !!n.trim()).map((n) => n.trim().slice(0, 80)).slice(0, 100) : [];
  return { source, target, totalCues: v.totalCues as number, cues, contextBefore: context(v.contextBefore), contextAfter: context(v.contextAfter), names };
}
export function validateSubtitleApiRequest(value: unknown): SubtitleApiRequest {
  return { ...validateTranslationBatch(value), mode: "translate" };
}

export function buildGeminiPrompt(req: TranslationBatchRequest): string {
  if (req.target === "hi-Latn") return [
    "You transliterate Hindi subtitles into Hinglish: the same Hindi words written in Roman (English) letters, exactly the way people type them in chats and captions. This is NOT translation into English.",
    "Write ONLY in Roman letters. Zero Devanagari characters anywhere — not even one word. English words already in the cue stay exactly as they are.",
    "Rules:",
    "- Return exactly one transliteration for every input index, in the same order. Never merge, split, skip, or add cues. Timings are handled outside; only the text changes.",
    "- Spell Hindi sounds naturally (namaste, aaj, bahut, khaas, kya, nahi, tumhari, shakl), not academic IAST with diacritics. Keep the same word order and meaning; do not translate Hindi words into English.",
    "- Keep names, numbers, URLs, placeholders, formatting tags (such as <i>...</i>), punctuation and intentional line breaks. One consistent spelling for every recurring name.",
    ...(req.names?.length ? [`- These names/keywords keep ONE exact consistent Roman spelling in every cue: ${JSON.stringify(req.names)}.`] : []),
    "- If a cue has no linguistic content (music symbols, numbers, punctuation), copy it unchanged.",
    "- Do not add explanations, timestamps, cue numbers, or quotation marks that were not in the source.",
    req.contextBefore.length ? `Context before (do not transliterate): ${JSON.stringify(req.contextBefore)}` : "",
    req.contextAfter.length ? `Context after (do not transliterate): ${JSON.stringify(req.contextAfter)}` : "",
    `Cues to transliterate as JSON: ${JSON.stringify(req.cues)}`,
  ].filter(Boolean).join("\n");
  return [
    req.source === "auto"
      ? `You are a professional subtitle translator. First identify the source language of the cues yourself, then translate every cue into ${languageName(req.target)} (${req.target}) with maximum accuracy.`
      : `You are a professional subtitle translator. Translate every cue from ${languageName(req.source)} (${req.source}) into ${languageName(req.target)} (${req.target}) with maximum accuracy.`,
    scriptPrompt(req.target),
    req.target === "ur" ? "Urdu script check: every Urdu word must look like this example: یہ اردو ہے۔ Convert any Hindi/Devanagari or Roman Urdu word into Urdu script before returning." : "",
    req.target === "hi" ? "Hindi script check: every Hindi word must look like this example: यह हिन्दी है। Convert any Urdu/Arabic-script or Roman Hindi word into Devanagari before returning." : "",
    req.target === "be" ? "Belarusian check: write real Belarusian, not Russian or Ukrainian. Use і and ў; never use и, щ or ъ, which are not Belarusian letters." : "",
    req.target === "uk" ? "Ukrainian check: write real Ukrainian, not Russian. Use і, ї, є and ґ; never use ы, э, ъ or ё, which are not Ukrainian letters." : "",
    "Rules:",
    "- Return exactly one translation for every input index, in the same order. Never merge, split, skip, or add cues.",
    "- Use the surrounding context to resolve pronouns, tone, idioms, and ambiguous words, but do not translate the context lines.",
    "- Translate meaning naturally for subtitles; do not translate word-for-word when that would sound wrong. Idioms, slang, profanity, jokes and insults must keep their force and intent in natural target-language equivalents, not literal wording.",
    "- Infer speaker tone, relationships, pronouns and grammatical gender from scene context. Keep dialogue speakable and readable at subtitle speed; do not add or remove meaning.",
    "- Decide ONE consistent target rendering for every recurring character name, place, organization, invented term and catchphrase, and use it identically in every cue.",
    "- Before returning, silently proofread your own translation against the source: fix mistranslations, wrong pronouns/gender, spelling/grammar, unnatural idioms and inconsistent names. Return only the corrected final cues.",
    "- Preserve names, numbers, URLs, placeholders, formatting tags (such as <i>...</i>), and intentional line breaks inside each cue. Numbers, dates, times, prices and percentages must keep the exact same digits and value — never round, convert, spell out, drop or invent a number.",
    "- Use the target language's own punctuation (for example Urdu ۔ and ؟, Hindi ।, Spanish ¿ ¡, French « », Chinese/Japanese 。！？). Do not leave English punctuation habits in a non-English cue, and do not add a speaker label, dash or quotation marks that were not in the source.",
    ...(req.names?.length ? [`- These names/keywords must keep ONE exact consistent rendering in every cue, never translated by meaning: ${JSON.stringify(req.names)}. If the target script differs, use one consistent native-script transliteration of each name everywhere.`] : []),
    "- Keep repeated lines translated consistently.",
    "- If a cue has no linguistic content (music symbols, numbers, punctuation), copy it unchanged.",
    "- Do not add explanations, timestamps, cue numbers, or quotation marks that were not in the source.",
    req.contextBefore.length ? `Context before (do not translate): ${JSON.stringify(req.contextBefore)}` : "",
    req.contextAfter.length ? `Context after (do not translate): ${JSON.stringify(req.contextAfter)}` : "",
    `Cues to translate as JSON: ${JSON.stringify(req.cues)}`,
  ].filter(Boolean).join("\n");
}

export class GeminiResponseError extends Error {
  indexes: number[];
  constructor(message: string, indexes: number[] = []) { super(message); this.indexes = indexes; }
}

export function parseGeminiTranslations(payload: unknown, req: TranslationBatchRequest): TranslationCueInput[] {
  const root = payload as {
    candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string }> } }>;
    promptFeedback?: { blockReason?: string };
    text?: string;
  };
  const candidate = root?.candidates?.[0];
  const text = candidate?.content?.parts?.map((part) => part.text ?? "").join("") || root?.text || "";
  const finish = candidate?.finishReason ?? "";
  if (!text.trim()) {
    if (root?.promptFeedback?.blockReason || /SAFETY|RECITATION|BLOCK/i.test(finish))
      throw new GeminiResponseError("Gemini blocked this batch. It will be retried in smaller pieces.", req.cues.map((cue) => cue.index));
    throw new GeminiResponseError(finish === "MAX_TOKENS" ? "Gemini ran out of output space for this batch." : "Gemini returned an empty response.", req.cues.map((cue) => cue.index));
  }
  let parsed: unknown;
  const stripped = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const jsonStart = Math.min(...["{", "["].map((mark) => { const at = stripped.indexOf(mark); return at < 0 ? Infinity : at; }));
  const jsonEnd = Math.max(stripped.lastIndexOf("}"), stripped.lastIndexOf("]"));
  const jsonText = Number.isFinite(jsonStart) && jsonEnd >= jsonStart ? stripped.slice(jsonStart, jsonEnd + 1) : stripped;
  try { parsed = JSON.parse(jsonText); } catch {
    throw new GeminiResponseError(finish === "MAX_TOKENS" ? "Gemini ran out of output space for this batch." : "Gemini returned invalid JSON.", req.cues.map((cue) => cue.index));
  }
  const container = parsed as Record<string, unknown>;
  let list: unknown = Array.isArray(parsed) ? parsed : container?.translations ?? container?.cues ?? container?.results ?? container?.items;
  if (!Array.isArray(list) && list && typeof list === "object")
    list = Object.entries(list as Record<string, unknown>).map(([index, value]) => ({ index: Number(index), text: value }));
  if (!Array.isArray(list))
    throw new GeminiResponseError("Gemini returned translations in an unexpected shape.", req.cues.map((cue) => cue.index));
  const wanted = new Set(req.cues.map((cue) => cue.index));
  const byIndex = new Map<number, string>();
  list.forEach((item, position) => {
    if (typeof item === "string") {
      const cue = req.cues[position];
      if (cue && !byIndex.has(cue.index)) byIndex.set(cue.index, item);
      return;
    }
    if (!item || typeof item !== "object") return;
    const cue = item as Record<string, unknown>;
    const rawIndex = cue.index ?? cue.id ?? cue.number;
    const index = typeof rawIndex === "string" && /^\d+$/.test(rawIndex.trim()) ? Number(rawIndex) : rawIndex;
    const value = cue.text ?? cue.translation ?? cue.translatedText ?? cue.translated_text ?? cue.value;
    const targetIndex = Number.isInteger(index) && wanted.has(index as number) ? index as number : req.cues[position]?.index;
    if (targetIndex !== undefined && typeof value === "string" && !byIndex.has(targetIndex)) byIndex.set(targetIndex, value);
  });
  const bad: number[] = [];
  const out = req.cues.map((cue) => {
    const translated = byIndex.get(cue.index);
    if (translated === undefined) { bad.push(cue.index); return cue; }
    const clean = translated.normalize("NFC").replace(/\r\n?/g, "\n").trim();
    if ((cue.text.trim() && !clean) || /-->|\n\s*\n|[\u0000\uFFFD\uE000-\uF8FF]/.test(clean) || clean.length > Math.max(8000, cue.text.length * 8 + 500)) {
      bad.push(cue.index); return cue;
    }
    return { index: cue.index, text: clean || cue.text };
  });
  // Missing/empty/invalid cues are retried on their own by the route instead
  // of failing every cue in the batch (a common generic-failure mode).
  if (bad.length) {
    const error = new GeminiResponseError(`Gemini missed or returned invalid text for ${bad.length} cue(s).`, bad);
    (error as GeminiResponseError & { partial?: TranslationCueInput[] }).partial = out.filter((cue) => !bad.includes(cue.index));
    throw error;
  }
  return out;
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
export type GeminiErrorCategory = "key" | "quota" | "model" | "request" | "service" | "response" | "script";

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
    return { category: "key", message: "Gemini rejected the API key or this key cannot use the selected model. Check the key restrictions/model access, then press RETRY.", trySimpler: false, tryNextModel: true };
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
      thinkingConfig: { thinkingLevel: "MEDIUM" },
      maxOutputTokens: Math.min(32768, 4096 + req.cues.length * 320),
      ...(variant !== "plain" ? { responseMimeType: "application/json" } : {}),
      ...(variant === "schema" ? { responseSchema: GEMINI_RESPONSE_SCHEMA } : {}),
    },
  };
}


// Native script expected per target language. Audited for all 100 model
// languages plus Hinglish: every code not listed here is written in Latin
// script in this tool (including Fula, Hausa, Igbo, Yoruba, Vietnamese and
// Azerbaijani, whose native letters/diacritics must be accepted, not treated
// as a foreign script). Unicode Script properties cover each script's
// extension blocks and presentation forms, unlike fixed code-point ranges.
const SCRIPT_INFO: Record<string, { name: string; scripts: string[]; alsoAllowed?: string[] }> = {
  latin: { name: "Latin script (Roman letters with native diacritics and special letters)", scripts: ["Latin"] },
  arabic: { name: "Arabic script (Urdu/Arabic/Persian letters)", scripts: ["Arabic"] },
  devanagari: { name: "Devanagari script", scripts: ["Devanagari"] },
  bengali: { name: "Bengali script", scripts: ["Bengali"] },
  gurmukhi: { name: "Gurmukhi script", scripts: ["Gurmukhi"] },
  gujarati: { name: "Gujarati script", scripts: ["Gujarati"] },
  oriya: { name: "Odia script", scripts: ["Oriya"] },
  tamil: { name: "Tamil script", scripts: ["Tamil"] },
  malayalam: { name: "Malayalam script", scripts: ["Malayalam"] },
  kannada: { name: "Kannada script", scripts: ["Kannada"] },
  sinhala: { name: "Sinhala script", scripts: ["Sinhala"] },
  thai: { name: "Thai script", scripts: ["Thai"] },
  telugu: { name: "Telugu script", scripts: ["Telugu"] },
  lao: { name: "Lao script", scripts: ["Lao"] },
  tibetan: { name: "Tibetan script", scripts: ["Tibetan"] },
  khmer: { name: "Khmer script", scripts: ["Khmer"] },
  myanmar: { name: "Myanmar script", scripts: ["Myanmar"] },
  ethiopic: { name: "Ethiopic script", scripts: ["Ethiopic"] },
  hebrew: { name: "Hebrew script", scripts: ["Hebrew"] },
  greek: { name: "Greek script", scripts: ["Greek"] },
  cyrillic: { name: "Cyrillic script", scripts: ["Cyrillic"] },
  armenian: { name: "Armenian script", scripts: ["Armenian"] },
  georgian: { name: "Georgian script", scripts: ["Georgian"] },
  hangul: { name: "Hangul script", scripts: ["Hangul"], alsoAllowed: ["Han"] },
  han: { name: "Chinese Han characters", scripts: ["Han"] },
  japanese: { name: "Japanese script (hiragana/katakana/kanji)", scripts: ["Hiragana", "Katakana", "Han"] },
};
const TARGET_SCRIPT: Record<string, string> = {
  ar:"arabic", fa:"arabic", ps:"arabic", sd:"arabic", ur:"arabic",
  hi:"devanagari", mr:"devanagari", ne:"devanagari", bn:"bengali", pa:"gurmukhi",
  gu:"gujarati", or:"oriya", ta:"tamil", ml:"malayalam", kn:"kannada", si:"sinhala",
  th:"thai", km:"khmer", my:"myanmar", am:"ethiopic", te:"telugu", lo:"lao", bo:"tibetan", as:"bengali", sa:"devanagari", mn:"cyrillic", tg:"cyrillic", tt:"cyrillic", ba:"cyrillic", he:"hebrew", yi:"hebrew",
  el:"greek", bg:"cyrillic", be:"cyrillic", mk:"cyrillic", ru:"cyrillic", sr:"cyrillic", uk:"cyrillic", kk:"cyrillic",
  hy:"armenian", ka:"georgian", ko:"hangul", zh:"han", ja:"japanese",
};
// Native Latin letters that models sometimes strip or replace with another
// alphabet. Naming them keeps the correct orthography in the output.
const LATIN_NATIVE_LETTERS: Record<string, string> = {
  ff: "ɓ, ɗ, ŋ and ƴ (never Adlam or Arabic/Ajami script)",
  ha: "ɓ, ɗ, ƙ and ƴ (never Arabic/Ajami script)",
  ig: "ị, ọ, ụ and ṅ with their dots",
  yo: "ẹ, ọ and ṣ with dots and tone marks",
  vi: "Vietnamese tone and vowel marks (ă, â, đ, ê, ô, ơ, ư and tones)",
  az: "ə, ğ, ı, ö, ü, ç and ş",
  wo: "ŋ and ë",
  hr: "č, ć, ž, š and đ",
  bs: "č, ć, ž, š and đ",
  cs: "č, ď, ě, ň, ř, š, ť, ů and ž",
  sk: "č, ď, ľ, ĺ, ň, ŕ, š, ť, ž and ä",
  pl: "ą, ć, ę, ł, ń, ó, ś, ź and ż",
  tr: "ç, ğ, ı, ö, ş and ü",
  uz: "oʻ and gʻ",
  cy: "ŵ and ŷ",
  lv: "ā, č, ē, ģ, ī, ķ, ļ, ņ, š, ū and ž",
  lt: "ą, č, ę, ė, į, š, ų, ū and ž",
  hu: "ő and ű",
  ro: "ă, â, î, ș and ț",
  sq: "ç and ë",
  ht: "è and ò",
};
export function targetScript(code: string): { name: string; scripts: string[]; alsoAllowed?: string[] } {
  if (code === "hi-Latn") return { name: "Roman letters (Hinglish)", scripts: ["Latin"] };
  return SCRIPT_INFO[TARGET_SCRIPT[code] ?? "latin"];
}
export function scriptPrompt(code: string): string {
  const script = targetScript(code);
  const language = languageName(code);
  if (script.scripts.includes("Latin")) {
    const letters = LATIN_NATIVE_LETTERS[code];
    return `Write ONLY in ${script.name}: ${language} is written in Roman/Latin letters in this tool, so Roman letters are correct here — never switch to any other alphabet or script. Keep every native diacritic and special letter${letters ? `, especially ${letters}` : ""}; do not strip accents to plain ASCII. Use correct native spelling, grammar and punctuation; re-read each cue character by character before returning it.`;
  }
  return `Write ONLY in ${script.name}. Never use transliteration (Roman letters for ${language} words) and never use any other script — not even one word. Urdu must contain zero Devanagari/Hindi-script words; Hindi must contain zero Arabic/Urdu-script words. Use correct native spelling, grammar and punctuation; re-read each cue character by character before returning it and rewrite any cue containing a foreign-script word.`;
}
const scriptTestCache = new Map<string, RegExp>();
function inScript(ch: string, script: string): boolean {
  let test = scriptTestCache.get(script);
  if (!test) { test = new RegExp(`\\p{Script=${script}}`, "u"); scriptTestCache.set(script, test); }
  return test.test(ch);
}
// Returns a correction note when translated text uses the wrong script or garbled chars, else null.
export function scriptIssue(translations: TranslationCueInput[], req: TranslationBatchRequest): string | null {
  // Same-script neighbour languages: Russian letters inside Belarusian or
  // Ukrainian mean the model translated into the wrong language, which the
  // script check alone cannot see. Reject for a correction retry.
  const neighbourLetters: Record<string, RegExp> = { be: /[ищъИЩЪ]/, uk: /[ыэъёЫЭЪЁ]/, ru: /[іїєґўІЇЄҐЎ]/ };
  const neighbour = neighbourLetters[req.target];
  if (neighbour) for (const cue of translations)
    if (neighbour.test(cue.text.replace(/<[^>]*>/g, " ")))
      return `Cue ${cue.index} used letters from a neighbouring language instead of ${languageName(req.target)}. Rewrite EVERY cue in correct ${languageName(req.target)} spelling only.`;
  // Numbers and supplied names are word-mistake checks too: a changed
  // digit or a differently-spelled name is a wrong subtitle even when
  // the script is right. Digit systems are normalised (Arabic-Indic,
  // Devanagari, Bengali etc. digits count as the same value), and
  // decimal/thousands separators are ignored, so 1,000 = 1000 = ١٠٠٠.
  const digitsOf = (text: string) => {
    const zeroBases = [0x30, 0x660, 0x6F0, 0x7C0, 0x966, 0x9E6, 0xA66, 0xAE6, 0xB66, 0xBE6, 0xC66, 0xCE6, 0xD66, 0xDE6, 0xE50, 0xED0, 0xF20, 0x1040, 0x17E0, 0x1810, 0x1946, 0x19D0, 0x1A80, 0x1A90, 0x1B50, 0x1BB0, 0x1C40, 0x1C50, 0xA620, 0xA8D0, 0xA900, 0xA9D0, 0xA9F0, 0xAA50, 0xABF0, 0xFF10];
    const normalized = [...text].map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      for (const base of zeroBases) if (cp >= base && cp <= base + 9) return String(cp - base);
      return ch;
    }).join("");
    return (normalized.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/[.,](?=\d{3}\b)/g, "").replace(",", "."));
  };
  const sourceByIndex = new Map(req.cues.map((cue) => [cue.index, cue.text]));
  for (const cue of translations) {
    const source = sourceByIndex.get(cue.index);
    if (source === undefined) continue;
    const want = digitsOf(source.replace(/<[^>]*>/g, " "));
    const got = digitsOf(cue.text.replace(/<[^>]*>/g, " "));
    if (want.length && want.join("|") !== got.join("|"))
      return `Cue ${cue.index} changed a number. Rewrite EVERY cue keeping every number, date, time and price exactly as in the source (same digits and value).`;
    // Supplied names must keep their exact spelling when the target uses
    // Latin letters (incl. Hinglish); in another script the prompt asks
    // for one consistent transliteration, which cannot be string-checked.
    if (req.names?.length && targetScript(req.target).scripts.includes("Latin")) {
      for (const name of req.names) {
        if (name.length >= 2 && source.toLowerCase().includes(name.toLowerCase()) &&
            !cue.text.toLowerCase().includes(name.toLowerCase()))
          return `Cue ${cue.index} changed the name "${name}". Rewrite EVERY cue keeping supplied names spelled exactly that way.`;
      }
    }
  }
  const script = targetScript(req.target);
  const latinTarget = script.scripts.includes("Latin");
  for (const cue of translations) {
    if (/[\uFFFD\uE000-\uF8FF]/.test(cue.text))
      return `Cue ${cue.index} contained garbled characters. Rewrite every cue cleanly in ${script.name} with correct spelling.`;
    // Word by word for every target: one word with 2+ foreign-script letters
    // (Devanagari inside Urdu, Urdu inside English/Fula/Croatian) rejects the
    // batch for a correction retry instead of reaching the user. Latin names,
    // URLs and brands may stay in Latin inside a non-Latin cue; native Latin
    // diacritics/special letters are Latin script and always pass.
    let expected = 0, foreign = 0;
    for (const word of cue.text.replace(/<[^>]*>/g, " ").split(/[^\p{L}\p{M}]+/u)) {
      if (!word) continue;
      let wordForeign = 0, wordLetters = 0;
      for (const ch of word.normalize("NFC")) {
        if (!/\p{L}/u.test(ch)) continue;
        wordLetters++;
        if (script.scripts.some((name) => inScript(ch, name))) expected++;
        else if (script.alsoAllowed?.some((name) => inScript(ch, name))) continue;
        else if (!latinTarget && inScript(ch, "Latin")) continue;
        else if (inScript(ch, "Common") || inScript(ch, "Inherited")) continue;
        else { foreign++; wordForeign++; }
      }
      // A purely foreign-script word rejects at any length (e.g. Hindi है
      // inside Urdu); a mixed word needs 2+ foreign letters so one stray
      // symbol-like letter in a name does not fail the whole batch.
      if (wordForeign >= 2 || (wordForeign >= 1 && wordForeign === wordLetters))
        return `Cue ${cue.index} mixed another script into ${script.name}. Rewrite EVERY cue only in ${script.name} — every single word, correct native spelling, no other script anywhere.`;
    }
    if (expected === 0 && foreign > 0)
      return `Cue ${cue.index} was not written in ${script.name}. Rewrite EVERY cue only in ${script.name}.`;
  }
  return null;
}
