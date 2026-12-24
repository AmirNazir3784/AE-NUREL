import type { EditorDocument } from "@/lib/subtitle-editor";
import { applyCueTranslations } from "../local-asr/translation-core";

const BATCH = 50;
const BATCH_CHARS = 10000;

// Shared Gemini caption translation: same cue count/timings, native-script
// validation happens server-side in /api/subtitle-translate. Used by the
// Translate tab and by Generate captions when a caption language is chosen.
export async function translateCaptionDocument(
  document: EditorDocument,
  source: string,
  target: string,
  signal: AbortSignal,
  onPercent?: (percent: number) => void,
): Promise<EditorDocument> {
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
  const wait = (ms: number) => new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
  const translateBatch = async (indexes: number[], attempt = 0): Promise<void> => {
    signal.throwIfAborted();
    let response: Response;
    try {
      response = await fetch("/api/subtitle-translate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal,
        body: JSON.stringify({
          source, target, totalCues: cues.length,
          cues: indexes.map(index => ({ index, text: cues[index].text })),
          contextBefore: cues.slice(Math.max(0, indexes[0] - 5), indexes[0]).map(c => c.text),
          contextAfter: cues.slice(indexes[indexes.length - 1] + 1, indexes[indexes.length - 1] + 6).map(c => c.text),
        }),
      });
    } catch (failure) {
      if (signal.aborted) throw failure;
      if (attempt < 2) { await wait(2000 * (attempt + 1)); return translateBatch(indexes, attempt + 1); }
      throw new Error("Could not reach the translation service. Press RETRY.");
    }
    const data = await response.json().catch(() => null) as { translations?: Array<{ index: number; text: string }>; error?: string; code?: string } | null;
    if (!response.ok || !data?.translations || data.translations.length !== indexes.length) {
      if (data?.code === "key" || data?.code === "key_missing" || data?.code === "quota") throw new Error(data.error);
      if (response.status === 413 && indexes.length > 5) {
        const mid = Math.ceil(indexes.length / 2);
        await translateBatch(indexes.slice(0, mid)); await translateBatch(indexes.slice(mid)); return;
      }
      if (attempt < 2) { await wait(3000 * (attempt + 1) + Math.random() * 1000); return translateBatch(indexes, attempt + 1); }
      if (indexes.length > 10) {
        const mid = Math.ceil(indexes.length / 2);
        await translateBatch(indexes.slice(0, mid)); await translateBatch(indexes.slice(mid)); return;
      }
      throw new Error(data?.error || "Translation failed. Please try again.");
    }
    for (const item of data.translations) {
      if (!indexes.includes(item.index) || typeof item.text !== "string" || !item.text.trim())
        throw new Error("Translation returned an invalid cue. Please try again.");
      translated[item.index] = { id: cues[item.index].id, text: item.text };
    }
    done += indexes.length;
    onPercent?.(Math.round(done / cues.length * 100));
  };
  let next = 0;
  const worker = async () => { while (next < batches.length) await translateBatch(batches[next++]); };
  await Promise.all([worker(), worker(), worker()]);
  signal.throwIfAborted();
  return applyCueTranslations(document, translated, target);
}
