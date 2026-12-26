export type GeminiWord = { text: string; start: number; end: number; speaker?: string };
export function parseOffset(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string") { const n = parseFloat(v.replace(/s$/, "")); return Number.isFinite(n) ? n : NaN; }
  if (v && typeof v === "object") { const o = v as { seconds?: unknown; nanos?: unknown }; return Number(o.seconds ?? 0) + Number(o.nanos ?? 0) / 1e9; }
  return NaN;
}
const wordCore = (value: string) =>
  value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * Gemini's timed words can be bare words while the segment text carries
 * the model's sentence punctuation. That punctuation is the dialogue
 * boundary signal, so transfer it onto the matching timed words instead
 * of discarding it and later guessing boundaries from pauses alone.
 */
function attachSegmentPunctuation(words: GeminiWord[], segmentText: string) {
  const clean = segmentText
    .replace(/^\s*(?:speaker\s*\d+|spk\s*\d+)\s*[:\-]\s*/iu, "")
    .trim();
  if (!clean || !words.length) return;
  const tokens = clean.split(/\s+/u).filter(Boolean);
  let cursor = 0;
  for (const [tokenIndex, token] of tokens.entries()) {
    if (!/[\p{L}\p{N}]/u.test(token)) {
      // A punctuation-only token belongs to the previous spoken word.
      if (cursor > 0) words[cursor - 1] = { ...words[cursor - 1], text: words[cursor - 1].text + token };
      continue;
    }
    const core = wordCore(token);
    let match = -1;
    for (let i = cursor; i < Math.min(words.length, cursor + 5); i++) {
      const candidate = wordCore(words[i].text);
      if (candidate === core || (candidate.length > 3 && core.length > 3 && Math.abs(candidate.length - core.length) <= 1 && (candidate.startsWith(core) || core.startsWith(candidate)))) {
        match = i;
        break;
      }
    }
    if (match < 0) {
      // Counts can differ when the model joins/splits a word. Only use
      // positional alignment when the remaining counts still line up.
      if (tokens.length - tokenIndex !== words.length - cursor) continue;
      match = cursor;
    }
    const leading = token.match(/^[^\p{L}\p{N}]+/u)?.[0] ?? "";
    const trailing = token.match(/[^\p{L}\p{N}]+$/u)?.[0] ?? "";
    const current = words[match].text;
    words[match] = {
      ...words[match],
      text: (leading && !current.startsWith(leading) ? leading : "") + current +
        (trailing && !current.endsWith(trailing) ? trailing : ""),
    };
    cursor = match + 1;
  }
}

export function parseGeminiTranscription(json: unknown): { words: GeminiWord[]; language?: string; text: string } {
  const root = json as { candidates?: { content?: { parts?: Record<string, unknown>[] } }[] };
  const parts = root.candidates?.[0]?.content?.parts ?? [];
  const words: GeminiWord[] = []; let language: string | undefined; let text = "";
  for (const part of parts) {
    if (typeof part.text === "string") text += (text ? " " : "") + part.text.trim();
    const tx = (part.audioTranscription ?? part.audio_transcription) as Record<string, unknown> | undefined;
    if (!tx) continue;
    language = language ?? (tx.languageCode as string) ?? (tx.language_code as string);
    const speaker = (tx.speakerLabel as string) ?? (tx.speaker_label as string);
    const segmentWords: GeminiWord[] = [];
    for (const w of (tx.words as Record<string, unknown>[] | undefined) ?? []) {
      const word = String(w.word ?? w.text ?? "").trim();
      const start = parseOffset(w.startOffset ?? w.start_offset);
      const end = parseOffset(w.endOffset ?? w.end_offset);
      if (word && Number.isFinite(start) && Number.isFinite(end) && end > start)
        segmentWords.push({ text: word, start, end, speaker: (w.speaker as string) ?? speaker });
    }
    if (typeof tx.text === "string" && tx.text.trim()) {
      attachSegmentPunctuation(segmentWords, tx.text);
      if (!text.includes(tx.text.trim())) text += (text ? " " : "") + tx.text.trim();
    }
    words.push(...segmentWords);
  }
  words.sort((a, b) => a.start - b.start);
  return { words, language, text: text.trim() };
}
export function wordsToTimedText(words: GeminiWord[], offset = 0) {
  return words.map(w => ({
    text: w.text,
    timestamp: [w.start + offset, w.end + offset] as [number, number],
    ...(w.speaker ? { speaker: w.speaker } : {}),
  }));
}
// BCP-47 tags help Gemini honour the explicit spoken language/script
// (ur-PK Urdu script vs hi-IN Devanagari, zh-Hans, pt-BR, ...). Output is
// still script-checked client-side and converted if it comes back wrong.
const BCP47: Record<string, string> = {
  ur: "ur-PK", hi: "hi-IN", ar: "ar-SA", fa: "fa-IR", ps: "ps-AF", sd: "sd-PK",
  zh: "zh-Hans", ja: "ja-JP", ko: "ko-KR", ru: "ru-RU", uk: "uk-UA", bg: "bg-BG",
  sr: "sr-RS", el: "el-GR", he: "he-IL", th: "th-TH", bn: "bn-BD", ta: "ta-IN",
  te: "te-IN", kn: "kn-IN", ml: "ml-IN", mr: "mr-IN", gu: "gu-IN", pa: "pa-IN",
  or: "or-IN", si: "si-LK", my: "my-MM", km: "km-KH", lo: "lo-LA", am: "am-ET",
  ka: "ka-GE", hy: "hy-AM", pt: "pt-BR", es: "es-ES", en: "en-US",
  de: "de-DE", fr: "fr-FR", it: "it-IT", nl: "nl-NL", pl: "pl-PL", tr: "tr-TR",
  id: "id-ID", ms: "ms-MY", vi: "vi-VN", sv: "sv-SE", da: "da-DK", no: "nb-NO",
  nn: "nn-NO", fi: "fi-FI", cs: "cs-CZ", ro: "ro-RO", hu: "hu-HU", hr: "hr-HR",
  lt: "lt-LT", lv: "lv-LV", et: "et-EE", sk: "sk-SK", sl: "sl-SI", bs: "bs-BA",
  mk: "mk-MK", be: "be-BY", kk: "kk-KZ", az: "az-Latn-AZ", uz: "uz-Latn-UZ",
  tg: "tg-TJ", tt: "tt-RU", ba: "ba-RU", mn: "mn-Cyrl-MN", ne: "ne-NP",
  sa: "sa-IN", as: "as-IN", yi: "yi-IL", bo: "bo-CN", cy: "cy-GB",
  ca: "ca-ES", gl: "gl-ES", eu: "eu-ES", br: "br-FR", oc: "oc-FR",
  la: "la", mi: "mi-NZ", haw: "haw-US", fo: "fo-FO", mt: "mt-MT",
  lb: "lb-LU", sw: "sw-KE", so: "so-SO", sn: "sn-ZW", yo: "yo-NG",
  ha: "ha-NG", ln: "ln-CD", mg: "mg-MG", su: "su-ID", jw: "jv-ID",
  tk: "tk-TM", sq: "sq-AL", ht: "ht-HT",
};
export function buildTranscribeBody(base64: string, mimeType: string, diarization: boolean, language?: string, vocabulary: string[] = []) {
  return {
    contents: [{ parts: [{ inlineData: { mimeType, data: base64 } }] }],
    generationConfig: { audioTranscriptionConfig: { wordTimestamp: true, ...(diarization ? { diarization: true } : {}), ...(language && language !== "auto" ? { languageCodes: [BCP47[language] ?? language] } : {}), ...(vocabulary.length ? { customVocabulary: vocabulary.slice(0, 1000) } : {}) } },
  };
}
