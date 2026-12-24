import { streamStudioAudioChunks } from "./studio-audio";
import { wordsToTimedText, type GeminiWord } from "@/lib/gemini-transcription";
import type { TimedText } from "../local-asr/asr-core";
const CHUNK_SECONDS = 300;
const MIN_CHUNK_SECONDS = 55;
/**
 * No duration/size cap: audio is decoded and sent in ~5-minute pieces as it
 * streams out of the file, so a 17-minute video is ~4 Gemini requests
 * instead of ~19 (quota). A piece that fails for a non-quota reason is
 * split in half and retried, down to ~55-second pieces.
 */
function splitWav(blob: Blob): Promise<[Blob, Blob, number] | null> {
  return blob.arrayBuffer().then((buffer) => {
    if (buffer.byteLength <= 44 + 32000) return null;
    const view = new DataView(buffer);
    const rate = view.getUint32(24, true);
    const dataBytes = buffer.byteLength - 44;
    const half = Math.floor(dataBytes / 4) * 2; // 16-bit mono, frame aligned
    if (!rate || half <= 0 || half >= dataBytes) return null;
    const make = (bytes: ArrayBuffer) => {
      const out = new ArrayBuffer(44 + bytes.byteLength);
      new Uint8Array(out).set(new Uint8Array(buffer.slice(0, 44)));
      new Uint8Array(out, 44).set(new Uint8Array(bytes));
      const v = new DataView(out);
      v.setUint32(4, out.byteLength - 8, true);
      v.setUint32(40, bytes.byteLength, true);
      return new Blob([out], { type: "audio/wav" });
    };
    return [make(buffer.slice(44, 44 + half)), make(buffer.slice(44 + half)), half / 2 / rate] as [Blob, Blob, number];
  }).catch(() => null);
}
export async function transcribeWithGemini(file: File, duration: number, language: string, signal: AbortSignal, onStage: (s: string) => void, trackIndex = 0, names: string[] = []): Promise<{ words: TimedText[]; language?: string }> {
  onStage("Extracting audio… 5%");
  const all: TimedText[] = []; let detected: string | undefined; let doneSeconds = 0;
  const inFlight = new Set<Promise<void>>();
  async function run(blob: Blob, offset: number, seconds: number): Promise<void> {
    signal.throwIfAborted();
    const form = new FormData(); form.append("audio", blob, "audio.wav"); form.append("language", language); if (names.length) form.append("vocabulary", JSON.stringify(names.slice(0, 1000)));
    let response: Response;
    try {
      response = await fetch("/api/caption-transcribe", { method: "POST", body: form, signal });
    } catch (failure) {
      if (signal.aborted || seconds <= MIN_CHUNK_SECONDS) throw failure;
      const parts = await splitWav(blob);
      if (!parts) throw failure;
      await run(parts[0], offset, parts[2]);
      await run(parts[1], offset + parts[2], seconds - parts[2]);
      return;
    }
    const data = await response.json().catch(() => ({})) as { words?: GeminiWord[]; language?: string; error?: string; code?: string };
    if (!response.ok) {
      // Quota/key errors will not heal by splitting; size/service errors may.
      if (seconds > MIN_CHUNK_SECONDS && data.code !== "quota" && data.code !== "key" && data.code !== "key_missing") {
        const parts = await splitWav(blob);
        if (parts) {
          await run(parts[0], offset, parts[2]);
          await run(parts[1], offset + parts[2], seconds - parts[2]);
          return;
        }
      }
      throw new Error((data.error || "Caption generation failed.").replace(/Gemini/g, "Caption service"));
    }
    detected = detected ?? data.language;
    all.push(...wordsToTimedText(data.words ?? [], offset));
    doneSeconds += seconds;
    onStage(`Generating captions… ${Math.min(95, 10 + Math.round(doneSeconds / Math.max(1, duration) * 85))}%`);
  }
  onStage("Generating captions… 10%");
  await streamStudioAudioChunks(file, duration, signal, CHUNK_SECONDS, async (blob, offset) => {
    const job = run(blob, offset, Math.min(CHUNK_SECONDS, Math.max(0, duration - offset)));
    inFlight.add(job);
    void job.finally(() => inFlight.delete(job)).catch(() => {});
    if (inFlight.size >= 2) await Promise.race(inFlight);
  }, trackIndex);
  await Promise.all(inFlight);
  all.sort((a, b) => (a.timestamp[0] ?? 0) - (b.timestamp[0] ?? 0));
  if (!all.length) throw new Error("No speech was found in this video.");
  onStage("Preparing captions… 100%");
  return { words: all, language: detected };
}
