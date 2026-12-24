export type GeminiWord = { text: string; start: number; end: number; speaker?: string };
export function parseOffset(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string") { const n = parseFloat(v.replace(/s$/, "")); return Number.isFinite(n) ? n : NaN; }
  if (v && typeof v === "object") { const o = v as { seconds?: unknown; nanos?: unknown }; return Number(o.seconds ?? 0) + Number(o.nanos ?? 0) / 1e9; }
  return NaN;
}
export function parseGeminiTranscription(json: unknown): { words: GeminiWord[]; language?: string; text: string } {
  const root = json as { candidates?: { content?: { parts?: Record<string, unknown>[] } }[] };
  const parts = root.candidates?.[0]?.content?.parts ?? [];
  const words: GeminiWord[] = []; let language: string | undefined; let text = "";
  for (const part of parts) {
    if (typeof part.text === "string") text += part.text;
    const tx = (part.audioTranscription ?? part.audio_transcription) as Record<string, unknown> | undefined;
    if (!tx) continue;
    language = language ?? (tx.languageCode as string) ?? (tx.language_code as string);
    const speaker = (tx.speakerLabel as string) ?? (tx.speaker_label as string);
    if (typeof tx.text === "string" && !text) text = tx.text;
    for (const w of (tx.words as Record<string, unknown>[] | undefined) ?? []) {
      const word = String(w.word ?? w.text ?? "").trim();
      const start = parseOffset(w.startOffset ?? w.start_offset);
      const end = parseOffset(w.endOffset ?? w.end_offset);
      if (word && Number.isFinite(start) && Number.isFinite(end) && end > start)
        words.push({ text: word, start, end, speaker: (w.speaker as string) ?? speaker });
    }
  }
  words.sort((a, b) => a.start - b.start);
  return { words, language, text: text.trim() };
}
export function wordsToTimedText(words: GeminiWord[], offset = 0) {
  return words.map(w => ({ text: w.text, timestamp: [w.start + offset, w.end + offset] as [number, number] }));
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
};
export function buildTranscribeBody(base64: string, mimeType: string, diarization: boolean, language?: string, vocabulary: string[] = []) {
  return {
    contents: [{ parts: [{ inlineData: { mimeType, data: base64 } }] }],
    generationConfig: { audioTranscriptionConfig: { wordTimestamp: true, ...(diarization ? { diarization: true } : {}), ...(language && language !== "auto" ? { languageCodes: [BCP47[language] ?? language] } : {}), ...(vocabulary.length ? { customVocabulary: vocabulary.slice(0, 1000) } : {}) } },
  };
}
