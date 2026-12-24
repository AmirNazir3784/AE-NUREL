import { plainCaption } from "../../lib/subtitle-conversion.ts";
import type { EditorDocument } from "../../lib/subtitle-editor.ts";
import { textSeparator } from "../local-asr/text-boundaries.ts";

export function translationInput(text: string) {
  return plainCaption(text).replace(/\s+/gu, " ").trim();
}

function segmenter(language: string, granularity: "sentence" | "word") {
  // Language codes come from the picker/model table; a code Intl does
  // not accept as a locale (e.g. "auto") must not crash a long cue.
  try { return new Intl.Segmenter(language, { granularity }); }
  catch { return new Intl.Segmenter("und", { granularity }); }
}

/** Keep each actual request well below the worker budget without losing any source text. */
export function splitTranslationInput(text: string, language: string, limit = 380): string[] {
  const result: string[] = [];
  if (text.length <= limit) return text ? [text] : [];
  const sentences = segmenter(language, "sentence").segment(text);
  let part = "";
  const push = (piece: string) => {
    if (part.length + piece.length > limit) {
      if (part.trim()) result.push(part.trim());
      part = "";
    }
    if (piece.length <= limit) { part += piece; return; }
    for (const point of piece) {
      if (part.length + point.length > limit) {
        if (part.trim()) result.push(part.trim());
        part = "";
      }
      part += point;
    }
  };
  for (const {segment} of sentences) {
    if (segment.length <= limit) push(segment);
    else for (const {segment: word} of segmenter(language, "word").segment(segment)) push(word);
  }
  if (part.trim()) result.push(part.trim());
  return result;
}

export async function translateStudioDocument(
  document: EditorDocument, language: string, signal: AbortSignal, request: (text: string) => Promise<string>,
  cache: Map<string, string>, processed: (completed: number, total: number) => void,
) {
  if (!document.cues.length) throw new Error("Generate or import captions before translating.");
  const result: {id:string; text:string}[] = [];
  processed(0, document.cues.length);
  // Cancel must take effect even if the worker request ignores the
  // signal (model download/compile): race every request against abort
  // so the caller can cancel the worker instead of waiting it out.
  let rejectAbort: (reason: unknown) => void = () => {};
  const aborted = new Promise<never>((_, reject) => { rejectAbort = reject; });
  const onAbort = () => rejectAbort(signal.reason);
  if (signal.aborted) onAbort();
  else signal.addEventListener("abort", onAbort, { once: true });
  try {
    for (const cue of document.cues) {
      signal.throwIfAborted();
      const source = translationInput(cue.text);
      if (!source) throw new Error("Fill in or delete empty caption cues before translating.");
      let translated = cache.get(source);
      if (translated === undefined) {
        translated = "";
        for (const part of splitTranslationInput(source, language)) {
          const output = (await Promise.race([request(part), aborted])).replace(/\s+/gu," ").trim();
          signal.throwIfAborted();
          if (!output || !/[\p{L}\p{N}]/u.test(output) || /\u0000|-->/u.test(output)) throw new Error("The model returned an invalid translation; no incomplete file was exported.");
          translated += (translated ? textSeparator(translated, output) : "") + output;
        }
        if (!translated || translated.length > 8000) throw new Error("A translated cue exceeded the output limit. Split the source cue and retry.");
        cache.set(source, translated);
      }
      result.push({id:cue.id,text:translated});
      processed(result.length,document.cues.length);
    }
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
  return result;
}
