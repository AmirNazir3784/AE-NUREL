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

// Completed Gemini batches kept when translation pauses, so whichever
// engine the user picks next only finishes the missing cues and overall
// progress continues from the completed % instead of restarting at 0.
export type PartialCaptionTranslation = {
  translated: Array<{ id: string; text: string } | undefined>;
  done: number;
  percent: number;
};

// Gemini stopped (quota/timeout/wrong script): NOT an automatic switch.
// The caller pauses and asks the user first — switch to on-device, retry
// Gemini, or keep the original captions. Partial work rides along.
export class CaptionTranslationPausedError extends CaptionTranslationError {
  partial: PartialCaptionTranslation;
  constructor(message: string, code: string | undefined, partial: PartialCaptionTranslation) {
    super(message, code);
    this.partial = partial;
  }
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

export type TranslationProgress = (percent: number, label?: string) => void;

// On-device translation for a subset of cues (all cues, or only the ones
// Gemini could not finish). Progress is reported inside the caller's
// overall slice [basePercent, 100] so switching engines never resets the
// bar to 0: model download takes the first 30% of the remaining slice,
// cue translation the rest, with a creep ticker so it never sits frozen.
async function translateCuesOnDevice(
  document: EditorDocument, indexes: number[], source: string, target: string,
  signal: AbortSignal, onPercent?: TranslationProgress, basePercent = 0,
): Promise<Map<number, string>> {
  const [{ TranslationClient }, { translateStudioDocument }, { selectTranslationModel }] = await Promise.all([
    import("../local-asr/translation-client"),
    import("./translation-tools-core"),
    import("../local-asr/translation-core"),
  ]);
  const from = source === "auto"
    ? detectCaptionSource(document.cues.map((cue) => cue.text).join(" "))
    : source;
  if (from === target) throw new Error("These captions already look like the target language. Choose the exact source language in From, or a different target.");
  // hi->ur has no compact OPUS model, so it fell back to the 632 MB
  // M2M100 download (the long silent 0%). Pivot through English with the
  // compact hi-en + en-ur models (~250 MB total) whenever both legs exist.
  const legs: Array<[string, string]> =
    !selectTranslationModel(from, target).compact && from !== "en" && target !== "en"
      && selectTranslationModel(from, "en").compact && selectTranslationModel("en", target).compact
      ? [[from, "en"], ["en", target]]
      : [[from, target]];
  const subset: EditorDocument = { ...document, cues: indexes.map((i) => document.cues[i]) };
  const totalWork = Math.max(1, indexes.length * legs.length);
  let workDone = 0;
  let downloadFraction = 0;
  let shown = Math.floor(basePercent);
  const startedAt = Date.now();
  let lastActivity = Date.now();
  const report = (label?: string) => {
    const slice = 100 - basePercent;
    const real = basePercent + slice * (0.3 * downloadFraction + 0.7 * (workDone / totalWork));
    // Creep while a model downloads/compiles or a cue infers, capped so
    // it never claims completion early.
    const creep = basePercent + slice * 0.95 * (1 - Math.exp(-(Date.now() - startedAt) / 180000));
    shown = Math.max(shown, Math.min(workDone >= totalWork ? 100 : 97, Math.floor(Math.max(real, Math.min(creep, real + slice * 0.25)))));
    onPercent?.(shown, label ?? (downloadFraction < 1 && workDone === 0
      ? `Downloading translation model… ${shown}%`
      : `Translating on-device… ${shown}%`));
  };
  report();
  const ticker = setInterval(() => report(), 500);
  const client = new TranslationClient();
  // Watchdog: no download bytes and no finished cue for 5 minutes means
  // the worker is stuck (memory/compile), fail clearly instead of 0%.
  let watchdog: ReturnType<typeof setInterval> | undefined;
  const stuck = new Promise<never>((_, reject) => {
    watchdog = setInterval(() => {
      if (Date.now() - lastActivity > 5 * 60 * 1000) {
        client.cancel();
        reject(new Error("On-device translation stopped responding (the model download or your device memory may be the cause). Completed Gemini captions are kept; retry, or choose Gemini when its quota resets."));
      }
    }, 10000);
  });
  try {
    let current = subset;
    for (let legIndex = 0; legIndex < legs.length; legIndex++) { const [legFrom, legTarget] = legs[legIndex];
      const cache = new Map<string, string>();
      const fileLoaded = new Map<string, number>();
      const fileTotal = new Map<string, number>();
      const translated = await Promise.race([translateStudioDocument(
        current, legFrom, signal,
        (text) => client.translate(text, legFrom, legTarget, signal, (progress) => {
          lastActivity = Date.now();
          if (progress.stage === "download" && progress.file) {
            if (progress.loaded) fileLoaded.set(progress.file, Math.max(fileLoaded.get(progress.file) ?? 0, progress.loaded));
            if (progress.total) fileTotal.set(progress.file, progress.total);
            const loaded = [...fileLoaded.values()].reduce((a, b) => a + b, 0);
            const total = [...fileTotal.values()].reduce((a, b) => a + b, 0);
            if (total > 0) downloadFraction = Math.max(downloadFraction, Math.min(1, loaded / total / legs.length + legIndex / legs.length));
            report();
          } else if (progress.stage === "translating" || progress.stage === "loading") {
            if (progress.stage === "translating") downloadFraction = Math.max(downloadFraction, (legIndex + 1) / legs.length);
            report();
          }
        }),
        cache,
        (completed) => { lastActivity = Date.now(); workDone = Math.max(workDone, legIndex * indexes.length + completed); report(); },
      ), stuck]);
      current = { ...current, cues: current.cues.map((cue, i) => ({ ...cue, text: translated[i].text })) };
    }
    const result = new Map<number, string>();
    indexes.forEach((cueIndex, i) => result.set(cueIndex, current.cues[i].text));
    onPercent?.(100, "Translating on-device… 100%");
    return result;
  } finally {
    clearInterval(ticker);
    if (watchdog) clearInterval(watchdog);
    client.cancel();
  }
}

async function translateOnDevice(
  document: EditorDocument, source: string, target: string,
  signal: AbortSignal, onPercent?: TranslationProgress,
  partial?: PartialCaptionTranslation,
): Promise<EditorDocument> {
  // Resuming after a Gemini pause: only the missing cues go on-device,
  // progress continues from the completed % (download fixes preserved).
  const translated = partial ? [...partial.translated] : new Array(document.cues.length);
  const indexes = document.cues.map((_, i) => i).filter((i) => !translated[i]);
  if (indexes.length) {
    const base = partial?.percent ?? 0;
    const done = await translateCuesOnDevice(document, indexes, source, target, signal, onPercent, base);
    for (const i of indexes) translated[i] = { id: document.cues[i].id, text: done.get(i)! };
  }
  onPercent?.(100);
  return applyCueTranslations(document, translated as Array<{ id: string; text: string }>, target);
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
  onPercent?: TranslationProgress,
  engine: CaptionTranslationEngine = "gemini",
  partial?: PartialCaptionTranslation,
): Promise<EditorDocument> {
  // Hard guard: no explicit target language = no translation, ever.
  if (!target || target === "same" || target === "auto") return document;
  if (engine === "device") return translateOnDevice(document, source, target, signal, onPercent, partial);
  const cues = document.cues;
  const translated: Array<{ id: string; text: string } | undefined> =
    partial ? [...partial.translated] : new Array(cues.length);
  let done = partial?.done ?? cues.filter((_, i) => translated[i]).length;
  const batches: number[][] = [];
  let batch: number[] = []; let chars = 0;
  cues.forEach((cue, index) => {
    if (translated[index]) return; // already finished before the pause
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
      // Quota/key: fail fast so the caller can pause and ask the user.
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
  let geminiFailure: unknown = null;
  try {
    const settled = await Promise.allSettled([worker(), worker()]);
    geminiFailure = settled.find((r) => r.status === "rejected")?.reason ?? null;
  } finally {
    clearInterval(ticker);
  }
  if (geminiFailure) {
    signal.throwIfAborted();
    // Pause, never auto-switch: preserve every batch Gemini finished and
    // hand the partial work to the caller, which asks the user first —
    // switch to on-device, retry Gemini (missing cues only), or keep the
    // original captions.
    const missing = cues.map((_, i) => i).filter((i) => !translated[i]);
    if (missing.length) {
      const percent = Math.floor(done / Math.max(1, cues.length) * 100);
      const failure = geminiFailure instanceof CaptionTranslationError ? geminiFailure : null;
      throw new CaptionTranslationPausedError(
        failure?.message || (geminiFailure instanceof Error ? geminiFailure.message : "Gemini translation stopped."),
        failure?.code,
        { translated: [...translated], done, percent },
      );
    }
  }
  if (done >= cues.length) onPercent?.(100);
  signal.throwIfAborted();
  return applyCueTranslations(document, translated as Array<{ id: string; text: string }>, target);
}
