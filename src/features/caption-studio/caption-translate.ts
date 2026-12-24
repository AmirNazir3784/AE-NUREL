import type { EditorDocument } from "@/lib/subtitle-editor";
import { applyCueTranslations } from "../local-asr/translation-core";

// 100-cue batches: large enough to stay quota-aware, small enough that a
// 23-minute video (~600 cues) never sends one huge slow request that times
// out or truncates. Failed batches split in half instead of retry-looping.
const BATCH = 100;
const BATCH_CHARS = 12000;
const BATCH_TIMEOUT_MS = 100_000;

export type CaptionTranslationEngine = "gemini" | "device";

export class CaptionTranslationError extends Error {
  code?: string;
  constructor(message: string, code?: string) { super(message); this.code = code; }
}

// On-device M2M100 needs a concrete source language. When the user left
// "Auto-detect", guess from the script of the captions (Latin defaults to
// English); the user can always pick the exact source in the From select.
export function detectCaptionSource(text: string): string {
  const sample = text.slice(0, 4000);
  const scripts: Array<[RegExp, string]> = [
    [/[\u0900-\u097F]/u, "hi"], [/[\u0600-\u06FF]/u, "ur"],
    [/[\u0980-\u09FF]/u, "bn"], [/[\u0A00-\u0A7F]/u, "pa"],
    [/[\u0A80-\u0AFF]/u, "gu"], [/[\u0B80-\u0BFF]/u, "ta"],
    [/[\u0C00-\u0C7F]/u, "te"], [/[\u0C80-\u0CFF]/u, "kn"],
    [/[\u0D00-\u0D7F]/u, "ml"], [/[\u0400-\u04FF]/u, "ru"],
    [/[\u0370-\u03FF]/u, "el"], [/[\u0590-\u05FF]/u, "he"],
    [/[\u3040-\u30FF]/u, "ja"], [/[\uAC00-\uD7AF]/u, "ko"],
    [/[\u4E00-\u9FFF]/u, "zh"], [/[\u0E00-\u0E7F]/u, "th"],
  ];
  let best = "en"; let bestCount = 0;
  for (const [pattern, code] of scripts) {
    const count = (sample.match(new RegExp(pattern.source, "gu")) ?? []).length;
    if (count > bestCount) { bestCount = count; best = code; }
  }
  return best;
}

async function translateOnDevice(
  document: EditorDocument, source: string, target: string,
  signal: AbortSignal, onPercent?: (percent: number) => void,
): Promise<EditorDocument> {
  const [{ TranslationClient }, { translateStudioDocument }] = await Promise.all([
    import("../local-asr/translation-client"),
    import("./translation-tools-core"),
  ]);
  const from = source === "auto"
    ? detectCaptionSource(document.cues.map((cue) => cue.text).join(" "))
    : source;
  if (from === target) throw new Error("These captions already look like the target language. Choose the exact source language in From, or a different target.");
  const client = new TranslationClient();
  const cache = new Map<string, string>();
  try {
    const translated = await translateStudioDocument(
      document, from, signal,
      (text) => client.translate(text, from, target, signal, (progress) => {
        if (progress.stage === "download") onPercent?.(0);
      }),
      cache,
      (completed, total) => onPercent?.(Math.round(completed / Math.max(1, total) * 100)),
    );
    return applyCueTranslations(document, translated, target);
  } finally {
    client.cancel();
  }
}

// Shared caption translation: same cue count/timings. Gemini batches up to
// 100 cues per request with server-side native-script validation;
// on-device uses the local M2M100/OPUS model, no quota. Used by the
// Translate tab and by Generate captions when a caption language is chosen.
export async function translateCaptionDocument(
  document: EditorDocument,
  source: string,
  target: string,
  signal: AbortSignal,
  onPercent?: (percent: number) => void,
  engine: CaptionTranslationEngine = "gemini",
): Promise<EditorDocument> {
  if (engine === "device") return translateOnDevice(document, source, target, signal, onPercent);
  const cues = document.cues;
  const translated: { id: string; text: string }[] = new Array(cues.length);
  let done = 0;
  const batches: number[][] = [];
  let batch: number[] = []; let chars = 0;
  cues.forEach((cue, index) => {
    if (batch.length && (batch.length >= BATCH || chars + cue.text.length > BATCH_CHARS)) { batches.push(batch); batch = []; chars = 0; }
    batch.push(index); chars += cue.text.length;
  });
  if (batch.length) batches.push(batch);
  // Progress must keep moving while a batch is in flight: completed batches
  // give the floor, elapsed time creeps toward (never past) 95% until the
  // real responses land, then 100% only on completion.
  const startedAt = Date.now();
  let shown = 0;
  const report = () => {
    const floor = cues.length ? done / cues.length * 100 : 100;
    const creep = floor + (100 - floor) * (1 - Math.exp(-(Date.now() - startedAt) / 60000)) * 0.6;
    shown = Math.max(shown, Math.min(done >= cues.length ? 100 : 95, Math.floor(creep)));
    onPercent?.(shown);
  };
  report();
  const ticker = setInterval(report, 500);
  const wait = (ms: number) => new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
  const splitBatch = async (indexes: number[]): Promise<void> => {
    const mid = Math.ceil(indexes.length / 2);
    await translateBatch(indexes.slice(0, mid), 0);
    await translateBatch(indexes.slice(mid), 0);
  };
  const translateBatch = async (indexes: number[], attempt = 0): Promise<void> => {
    signal.throwIfAborted();
    let response: Response;
    try {
      response = await fetch("/api/subtitle-translate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Per-batch timeout: one stuck request can never hang the whole job.
        signal: AbortSignal.any([signal, AbortSignal.timeout(BATCH_TIMEOUT_MS)]),
        body: JSON.stringify({
          source, target, totalCues: cues.length,
          cues: indexes.map(index => ({ index, text: cues[index].text })),
          contextBefore: cues.slice(Math.max(0, indexes[0] - 5), indexes[0]).map(c => c.text),
          contextAfter: cues.slice(indexes[indexes.length - 1] + 1, indexes[indexes.length - 1] + 6).map(c => c.text),
        }),
      });
    } catch (failure) {
      if (signal.aborted) throw failure;
      // Timeout/network: one retry, then split smaller (faster, easier).
      if (attempt < 1) { await wait(2000); return translateBatch(indexes, attempt + 1); }
      if (indexes.length > 10) return splitBatch(indexes);
      throw new CaptionTranslationError("The translation service took too long. Press RETRY.", "service");
    }
    const data = await response.json().catch(() => null) as { translations?: Array<{ index: number; text: string }>; error?: string; code?: string } | null;
    if (!response.ok || !data?.translations || data.translations.length !== indexes.length) {
      // Quota/key: fail fast so the caller can fall back on-device at once.
      if (data?.code === "key" || data?.code === "key_missing" || data?.code === "quota")
        throw new CaptionTranslationError(data.error, data.code);
      if (response.status === 413 && indexes.length > 5) return splitBatch(indexes);
      // Wrong script / invalid / transient: split sooner instead of
      // re-sending the same large batch (that looped hi->ur failures).
      if (indexes.length > 20) return splitBatch(indexes);
      if (attempt < 1) { await wait(2500 + Math.random() * 1000); return translateBatch(indexes, attempt + 1); }
      if (indexes.length > 5) return splitBatch(indexes);
      throw new CaptionTranslationError(data?.error || "Translation failed. Please try again.", data?.code || "service");
    }
    for (const item of data.translations) {
      if (!indexes.includes(item.index) || typeof item.text !== "string" || !item.text.trim())
        throw new CaptionTranslationError("Translation returned an invalid cue. Please try again.", "response");
      translated[item.index] = { id: cues[item.index].id, text: item.text };
    }
    done += indexes.length;
    report();
  };
  let next = 0;
  const worker = async () => { while (next < batches.length) await translateBatch(batches[next++]); };
  try {
    await Promise.all([worker(), worker()]);
  } finally {
    clearInterval(ticker);
  }
  if (done >= cues.length) onPercent?.(100);
  signal.throwIfAborted();
  return applyCueTranslations(document, translated, target);
}
