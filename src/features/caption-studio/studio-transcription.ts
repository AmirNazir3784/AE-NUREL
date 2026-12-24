import { ASR_SAMPLE_RATE, captionDocument, type AsrProgress, type TimedText } from "../local-asr/asr-core.ts";
import { validateSpokenLanguage, validateTranscriptionQuality, accurateDeviceReason, type TranscriptionQuality } from "../local-asr/subtitle-capabilities.ts";
import type { AsrClient } from "../local-asr/asr-client.ts";
import { streamStudioSampleChunks } from "./studio-audio.ts";
import { withProcessingLease } from "../local-asr/processing-lease.ts";

export type DeviceTranscription = { language: string; quality: TranscriptionQuality; names?: string; completeDialogue?: boolean };
export const STUDIO_MODEL_REUSE = { keepAlive: true, idleTimeoutMs: 5 * 60 * 1000 } as const;
export function validateDeviceTranscription(options: DeviceTranscription, duration: number, memoryGiB?: number) {
  validateSpokenLanguage(options.language); validateTranscriptionQuality(options.quality);
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("This video has no readable duration.");
  const reason = options.quality === "accurate" && accurateDeviceReason(memoryGiB);
  if (reason) throw new Error(reason);
}

const CHUNK_SECONDS = 55;

/** Offset one piece's word timings onto the full timeline. Pure; unit-tested. */
export function offsetWords(words: readonly TimedText[], offsetSeconds: number, duration: number): TimedText[] {
  const out: TimedText[] = [];
  for (const word of words) {
    const [start, end] = word.timestamp;
    if (start === null || end === null || !Number.isFinite(start) || !Number.isFinite(end)) continue;
    const a = Math.max(0, start + offsetSeconds), b = Math.min(duration, end + offsetSeconds);
    if (b > a && word.text.trim()) out.push({ text: word.text, timestamp: [a, b] });
  }
  return out.sort((x, y) => (x.timestamp[0] ?? 0) - (y.timestamp[0] ?? 0));
}

// Explicit device mode only. Audio is decoded and recognised in 55-second
// pieces, so a long video never loads all samples (or one giant inference)
// into memory at once. Server/Gemini mode never calls this as a fallback.
export async function transcribeStudioOnDevice(file: File, duration: number, options: DeviceTranscription, client: AsrClient, signal: AbortSignal, progress: (value: AsrProgress) => void, memoryGiB?: number, trackIndex = 0) {
  validateDeviceTranscription(options, duration, memoryGiB); signal.throwIfAborted();
  return withProcessingLease(signal, async () => {
    progress({ stage: "preparing" });
    const words: TimedText[] = [];
    let detectedLanguage: string | null = null, speechSeconds = 0, done = 0;
    // One bad section must not fail the whole scan: alignment/timing errors
    // retry the piece in halves, and a still-failing small piece is skipped
    // while the remaining sections continue.
    const processPiece = async (samples: Float32Array, offset: number): Promise<void> => {
      signal.throwIfAborted();
      let peak = 0;
      for (let i = 0; i < samples.length; i += 16) peak = Math.max(peak, Math.abs(samples[i]));
      if (peak <= 0.0005) return;
      try {
        const result = await client.run(samples, "auto", signal, (p) => {
          if (p.stage === "download" || p.stage === "loading") progress(p);
          else progress({ stage: "transcribing", completed: Math.min(99, Math.round(((offset + Math.min(CHUNK_SECONDS, duration - offset) / 2) / duration) * 100)), sections: 100, unit: "sections" });
        }, { language: detectedLanguage ?? options.language, quality: options.quality, multilingual: options.language !== "en", audioKind: "speech", wordTimestamps: true, ...STUDIO_MODEL_REUSE });
        detectedLanguage = detectedLanguage ?? result.language ?? null;
        speechSeconds += result.speechActivity?.speechSeconds ?? 0;
        words.push(...offsetWords(result.chunks, offset, duration));
      } catch (failure) {
        if (signal.aborted) throw failure;
        const message = failure instanceof Error ? failure.message : "";
        // A quiet/music-only piece must not kill captions for the rest.
        if (/no (timed )?speech|silence|no readable audio/i.test(message)) return;
        if (/alignment|word timing|incomplete timing|overlapping|invalid.*timing|extends too far/i.test(message)) {
          const pieceSeconds = samples.length / ASR_SAMPLE_RATE;
          if (pieceSeconds > 15) {
            const half = Math.floor(samples.length / 2);
            await processPiece(samples.subarray(0, half), offset);
            await processPiece(samples.subarray(half), offset + half / ASR_SAMPLE_RATE);
            return;
          }
          return; // skip this small piece; other sections still count
        }
        throw failure;
      }
    };
    await streamStudioSampleChunks(file, duration, signal, CHUNK_SECONDS, async (samples, offset) => {
      await processPiece(samples, offset);
      done = Math.min(duration, offset + CHUNK_SECONDS);
      progress({ stage: "transcribing", completed: Math.min(99, Math.round((done / duration) * 100)), sections: 100, unit: "sections" });
    }, trackIndex);
    signal.throwIfAborted(); progress({ stage: "building" });
    const sorted: TimedText[] = [];
    for (const word of words.sort((a, b) => (a.timestamp[0] ?? 0) - (b.timestamp[0] ?? 0))) {
      const [start, end] = word.timestamp;
      if (start === null || end === null) continue;
      const previousEnd = sorted.at(-1)?.timestamp[1] ?? 0;
      const a = Math.max(start, previousEnd), b = Math.min(duration, end);
      if (b > a && word.text.trim()) sorted.push({ text: word.text, timestamp: [a, b] });
    }
    const document = captionDocument(sorted, duration, file.name, true, (options.names ?? "").split(/[,\n]/).map((n) => n.trim()).filter(Boolean), { completeDialogue: options.completeDialogue === true });
    if (!document.cues.length) throw new Error("No timed speech was found. Try a clearer recording or select the spoken language.");
    return { document, words: sorted, detectedLanguage, speechSeconds: speechSeconds || null };
  });
}
