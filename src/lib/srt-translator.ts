import { formatTimestamp, parseSrt, type SrtDocument } from "./srt.ts";

export type TranslatedCue = { number: string; start: number; end: number; source: string; text: string };

export function openSrtForTranslation(bytes: ArrayBuffer, decode: (b: ArrayBuffer) => string): SrtDocument {
  return parseSrt(decode(bytes));
}

/** Plain text sent to the model: markup and line breaks removed, words kept. */
export function cuePlainText(text: string): string {
  return text.replace(/<[^>]+>/g, " ").replace(/\{\\[^}]*\}/g, " ").replace(/\s+/g, " ").trim();
}

export function needsTranslation(text: string): boolean {
  return /[\p{L}]/u.test(cuePlainText(text));
}

/** Split very long cue text into model-sized sentence chunks. */
export function chunkText(text: string, max = 450): string[] {
  const plain = cuePlainText(text);
  if (plain.length <= max) return plain ? [plain] : [];
  const parts = plain.match(/[^.!?…]+[.!?…]+["')\]]*\s*|[^.!?…]+$/g) ?? [plain];
  const chunks: string[] = [];
  let current = "";
  for (const part of parts) {
    if (current && (current + part).length > max) { chunks.push(current.trim()); current = part; }
    else current += part;
    while (current.length > max) { chunks.push(current.slice(0, max).trim()); current = current.slice(max); }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export function wrapCueText(text: string, width = 42): string {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (!words.length) return text.trim();
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line && (line + " " + word).length > width) { lines.push(line); line = word; }
    else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines.join("\n");
}

/** Timings and cue numbers are copied exactly; only the text changes. */
export function serializeTranslatedSrt(cues: readonly TranslatedCue[]): string {
  // Preserve intentional line breaks (and tags on them); wrap only long lines.
  const body = (text: string) => text.split("\n").map((line) => wrapCueText(line)).join("\n");
  return cues.map((cue) => `${cue.number}\n${formatTimestamp(cue.start)} --> ${formatTimestamp(cue.end)}\n${body(cue.text)}\n`).join("\n");
}

export function translatedFilename(filename: string, target: string): string {
  const base = filename.replace(/\.srt$/i, "") || "subtitles";
  return `${base}.${target}.srt`;
}
