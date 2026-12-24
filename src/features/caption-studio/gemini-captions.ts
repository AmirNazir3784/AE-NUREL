import { extractStudioSamples, pcmWave } from "./studio-audio";
import { wordsToTimedText, type GeminiWord } from "@/lib/gemini-transcription";
import type { TimedText } from "../local-asr/asr-core";
const CHUNK_SECONDS = 55, RATE = 16000;
export async function transcribeWithGemini(file: File, duration: number, language: string, signal: AbortSignal, onStage: (s: string) => void): Promise<{ words: TimedText[]; language?: string }> {
  onStage("Extracting audio… 5%");
  const samples = await extractStudioSamples(file, duration, signal, 900);
  const chunks: { blob: Blob; offset: number }[] = [];
  for (let start = 0; start < samples.length; start += CHUNK_SECONDS * RATE)
    chunks.push({ blob: pcmWave(samples.subarray(start, Math.min(samples.length, start + CHUNK_SECONDS * RATE))), offset: start / RATE });
  const all: TimedText[] = []; let detected: string | undefined; let done = 0;
  async function run(chunk: { blob: Blob; offset: number }) {
    signal.throwIfAborted();
    const form = new FormData(); form.append("audio", chunk.blob, "audio.wav"); form.append("language", language);
    const response = await fetch("/api/caption-transcribe", { method: "POST", body: form, signal });
    const data = await response.json().catch(() => ({})) as { words?: GeminiWord[]; language?: string; error?: string };
    if (!response.ok) throw new Error(data.error || "Gemini caption generation failed.");
    detected = detected ?? data.language;
    all.push(...wordsToTimedText(data.words ?? [], chunk.offset));
    done++; onStage(`Generating captions with Gemini… ${Math.min(95, 10 + Math.round(done / chunks.length * 85))}%`);
  }
  onStage("Generating captions with Gemini… 10%");
  const queue = [...chunks];
  await Promise.all(Array.from({ length: Math.min(2, queue.length) }, async () => { while (queue.length) await run(queue.shift()!); }));
  all.sort((a, b) => (a.timestamp[0] ?? 0) - (b.timestamp[0] ?? 0));
  if (!all.length) throw new Error("Gemini found no speech in this video.");
  onStage("Preparing captions… 100%");
  return { words: all, language: detected };
}
