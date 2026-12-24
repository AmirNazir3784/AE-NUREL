import { streamStudioAudioChunks } from "./studio-audio";
import { wordsToTimedText, type GeminiWord } from "@/lib/gemini-transcription";
import type { TimedText } from "../local-asr/asr-core";
const CHUNK_SECONDS = 55;
/**
 * No duration/size cap: audio is decoded and sent in 55-second pieces as it
 * streams out of the file, two pieces at a time, so a long video never has
 * to fit in memory at once.
 */
export async function transcribeWithGemini(file: File, duration: number, language: string, signal: AbortSignal, onStage: (s: string) => void, trackIndex = 0): Promise<{ words: TimedText[]; language?: string }> {
  onStage("Extracting audio… 5%");
  const total = Math.max(1, Math.ceil(duration / CHUNK_SECONDS));
  const all: TimedText[] = []; let detected: string | undefined; let done = 0;
  const inFlight = new Set<Promise<void>>();
  async function run(blob: Blob, offset: number) {
    signal.throwIfAborted();
    const form = new FormData(); form.append("audio", blob, "audio.wav"); form.append("language", language);
    const response = await fetch("/api/caption-transcribe", { method: "POST", body: form, signal });
    const data = await response.json().catch(() => ({})) as { words?: GeminiWord[]; language?: string; error?: string };
    if (!response.ok) throw new Error(data.error || "Gemini caption generation failed.");
    detected = detected ?? data.language;
    all.push(...wordsToTimedText(data.words ?? [], offset));
    done++; onStage(`Generating captions with Gemini… ${Math.min(95, 10 + Math.round(done / total * 85))}%`);
  }
  onStage("Generating captions with Gemini… 10%");
  await streamStudioAudioChunks(file, duration, signal, CHUNK_SECONDS, async (blob, offset) => {
    const job = run(blob, offset);
    inFlight.add(job);
    void job.finally(() => inFlight.delete(job)).catch(() => {});
    if (inFlight.size >= 2) await Promise.race(inFlight);
  }, trackIndex);
  await Promise.all(inFlight);
  all.sort((a, b) => (a.timestamp[0] ?? 0) - (b.timestamp[0] ?? 0));
  if (!all.length) throw new Error("Gemini found no speech in this video.");
  onStage("Preparing captions… 100%");
  return { words: all, language: detected };
}
