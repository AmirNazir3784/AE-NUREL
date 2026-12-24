import type { EditorCue, EditorDocument } from "../../lib/subtitle-editor.ts";
import type { TimedText } from "../local-asr/asr-core.ts";
import { textSeparator } from "../local-asr/text-boundaries.ts";
import { plainCaption } from "../../lib/subtitle-conversion.ts";

export type StudioAlignedCue = { id: string; text: string; start: number; end: number; words: { from: number; to: number; start: number; end: number }[] };
export type StudioAlignment = readonly StudioAlignedCue[];

/** Associate actual model spans with the exact generated cue, never estimated words. */
export function buildStudioAlignment(document: EditorDocument, chunks: readonly TimedText[]): StudioAlignment {
  const aligned: StudioAlignedCue[] = []; let index = 0;
  for (const cue of document.cues) {
    if (cue.start === null || cue.end === null) continue;
    const words: StudioAlignedCue["words"] = []; let text = "";
    while (index < chunks.length) {
      const chunk = chunks[index], [start, end] = chunk.timestamp;
      if (start === null || end === null || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return [];
      const begin = Math.round(start * 1000), finish = Math.round(end * 1000);
      if (begin >= cue.end) break;
      index++;
      const word = chunk.text.replace(/\s+/gu, " ").trim();
      if (!word || begin < cue.start || finish > cue.end + 1) continue;
      const separator = text ? textSeparator(text, word) : "", from = text.length + separator.length;
      text += separator + word;
      words.push({ from, to: text.length, start: begin, end: Math.min(finish, cue.end) });
    }
    // Cue text may carry a balanced line break; word offsets map onto the
    // single-line form and the newline counts as the separator it replaced.
    const cueSingleLine = cue.text.replace(/\n/g, " ");
    if (text === cueSingleLine && plainCaption(cueSingleLine) === cueSingleLine && words.length) aligned.push({ id: cue.id, text: cue.text, start: cue.start, end: cue.end, words });
  }
  return aligned;
}

// Editing text/timing invalidates only that cue. Undo can restore the exact
// source snapshot; imported/manual cues never acquire synthetic word timings.
export function currentStudioAlignment(document: EditorDocument, source: StudioAlignment): StudioAlignment {
  const cues = new Map(document.cues.map(cue => [cue.id, cue]));
  return source.filter(entry => { const cue = cues.get(entry.id); return cue && cue.text === entry.text && cue.start === entry.start && cue.end === entry.end; });
}
export function studioWordSpans(cues: readonly EditorCue[], source: StudioAlignment, time: number): { from: number; to: number }[] {
  // Exactly one active word is highlighted. A model timing chunk can
  // contain two words, and neighbouring timings can overlap; neither
  // may light up two words at the same time.
  const candidates: { from: number; to: number; start: number; end: number }[] = []; let offset = 0;
  for (const cue of cues) {
    const match = source.find(entry => entry.id === cue.id && entry.text === cue.text && entry.start === cue.start && entry.end === cue.end);
    const singleLine = match?.text.replace(/\n/g, " ") ?? "";
    for (const word of match?.words ?? []) {
      if (!(word.start <= time + 1e-6 && time + 1e-6 < word.end)) continue;
      const segment = singleLine.slice(word.from, word.to);
      const tokens = [...segment.matchAll(/\S+/g)];
      if (tokens.length <= 1) {
        candidates.push({ from: offset + word.from, to: offset + word.to, start: word.start, end: word.end });
        continue;
      }
      const totalWeight = tokens.reduce((sum, token) => sum + token[0].length, 0);
      const progress = Math.min(0.999999, Math.max(0, (time - word.start) / Math.max(1, word.end - word.start)));
      let cursor = 0, chosen = tokens[tokens.length - 1];
      for (const token of tokens) {
        cursor += token[0].length / totalWeight;
        if (progress < cursor) { chosen = token; break; }
      }
      const from = word.from + (chosen.index ?? 0);
      candidates.push({ from: offset + from, to: offset + from + chosen[0].length, start: word.start, end: word.end });
    }
    offset += plainCaption(cue.text).length + 1;
  }
  candidates.sort((a, b) => b.start - a.start || a.end - b.end || a.from - b.from);
  return candidates.length ? [{ from: candidates[0].from, to: candidates[0].to }] : [];
}
