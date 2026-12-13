import type { EditorDocument } from "../../lib/subtitle-editor.ts";
import { textSeparator } from "../local-asr/text-boundaries.ts";
import type { TimedText } from "../local-asr/asr-core.ts";
import type { StudioAlignedCue, StudioAlignment } from "./studio-alignment.ts";

export type TimeRange = { start: number; end: number }; // source milliseconds, half-open
export type CutKind = "silence" | "filler" | "manual";
export type Cut = TimeRange & { id: string; kind: CutKind; label: string };
export type KeptRange = TimeRange & { output: number }; // output start, milliseconds
export const MAX_CUTS = 300;
export const FILLERS = ["um", "uh", "erm", "er", "umm", "uhh", "hmm", "like", "you know", "i mean", "sort of", "kind of"].join(", ");

export function detectPauses(envelope: Float32Array, frameMs: number, duration: number, threshold: number, minimum: number, pad: number): Cut[] {
  if (![frameMs, duration, threshold, minimum, pad].every(Number.isFinite) || frameMs <= 0 || duration <= 0 || minimum <= 0 || pad < 0) throw new Error("Choose valid silence settings.");
  const limit = Math.min(Math.ceil(duration / frameMs), envelope.length), cuts: Cut[] = [];
  const quiet = 10 ** (threshold / 20);
  let start = -1, speech = false;
  for (let i = 0; i <= limit; i++) {
    if (i < limit && envelope[i] <= quiet) { if (start < 0) start = i; continue; }
    if (i < limit) speech = true;
    if (start < 0) continue;
    const low = Math.round(start * frameMs), high = Math.min(duration, Math.round(i * frameMs));
    if (high - low >= minimum) {
      const a = low > 0 ? low + pad : 0, b = high < duration ? high - pad : duration;
      if (b - a >= 20) cuts.push({ id: `silence-${a}-${b}`, kind: "silence", start: a, end: b, label: "Quiet pause" });
    }
    start = -1;
  }
  if (!speech) throw new Error("No audio above this threshold. Lower the threshold to protect quiet speech; an entirely quiet video cannot be auto-cut.");
  if (cuts.length > MAX_CUTS) throw new Error("Too many pauses. Increase the minimum pause length and scan again.");
  return cuts;
}

function terms(value: string) { return value.normalize("NFKC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu) ?? []; }

export function detectFillers(chunks: readonly TimedText[], list: string, duration: number): Cut[] {
  const patterns = list.split(",").map(terms).filter(t => t.length).sort((a,b) => b.length-a.length);
  const words = chunks.flatMap(chunk => {
    const [start, end] = chunk.timestamp;
    const token = terms(chunk.text);
    if (start === null || end === null || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return [];
    return [{ start: Math.max(0, Math.round(start * 1000)), end: Math.min(duration, Math.round(end * 1000)), token: token.length === 1 ? token[0] : "", raw: chunk.text.trim() }];
  }).filter(w => w.end > w.start).sort((a,b) => a.start-b.start || a.end-b.end);
  const matches: Cut[] = [];
  for (let i=0; i<words.length; i++) {
    const given = patterns.find(p => p.every((word,j) => {
      const current = words[i+j], previous = words[i+j-1];
      return current?.token === word && (j === 0 || current.start-previous.start <= 950 && current.start-previous.end <= 220);
    }));
    if (!given) continue;
    const last = i + given.length-1;
    const start = Math.max(words[i].start, words[i-1]?.end ?? 0);
    const end = Math.min(words[last].end, words[last+1]?.start ?? duration);
    if (end-start >= 30) matches.push({ id: `filler-${start}-${end}`, kind: "filler", start, end, label: words.slice(i,last+1).map(w => w.raw).join(" ") });
    i = last;
  }
  if (matches.length > MAX_CUTS) throw new Error("Too many matches. Search for fewer filler words.");
  return matches;
}

export function mergeCuts(cuts: readonly TimeRange[], duration: number): TimeRange[] {
  const sorted = cuts.filter(c => Number.isFinite(c.start) && Number.isFinite(c.end)).map(c => ({ start: Math.max(0,Math.round(c.start)), end: Math.min(duration,Math.round(c.end)) })).filter(c => c.end > c.start).sort((a,b) => a.start-b.start || a.end-b.end);
  const merged: TimeRange[] = [];
  for (const cut of sorted) {
    const previous = merged.at(-1);
    if (previous && cut.start <= previous.end) previous.end = Math.max(previous.end,cut.end);
    else merged.push(cut);
  }
  return merged;
}

export function makeKept(cuts: readonly TimeRange[], duration: number): KeptRange[] {
  let start=0, output=0;
  const kept: KeptRange[] = [];
  for (const cut of [...mergeCuts(cuts,duration), { start: duration, end: duration }]) {
    if (cut.start>start) { kept.push({ start, end:cut.start, output }); output+=cut.start-start; }
    start=cut.end;
  }
  return kept;
}
export function keptDuration(kept: readonly KeptRange[]) {
  const last=kept.at(-1);
  return last ? last.output + last.end-last.start : 0;
}
export function sourceToEdited(kept: readonly KeptRange[], source: number) {
  for (const range of kept) if (source <= range.end) return range.output + Math.max(0,source-range.start);
  return keptDuration(kept);
}
function intersect(kept: readonly KeptRange[], start: number, end: number) {
  const retained=kept.filter(range => range.start < end && range.end > start);
  if (!retained.length) return null;
  const first=retained[0], last=retained.at(-1)!;
  return { start:first.output+Math.max(start,first.start)-first.start, end:last.output+Math.min(end,last.end)-last.start };
}

export function retimeStudioCaptions(doc: EditorDocument, alignment: StudioAlignment, kept: readonly KeptRange[], fillers: readonly TimeRange[]) {
  const entries=new Map(alignment.map(entry => [entry.id,entry]));
  const aligned: StudioAlignedCue[]=[];
  const cues=doc.cues.flatMap(cue=>{
    if (cue.start === null || cue.end === null || cue.start >= cue.end) return [cue]; // surface invalid timings, never silently repair
    const interval=intersect(kept,cue.start,cue.end);
    if (!interval) return [];
    const entry=entries.get(cue.id);
    let cleanText=cue.text;
    if (entry) {
      let text="";
      const words: StudioAlignedCue["words"]=[];
      for (const word of entry.words) {
        const inside=intersect(kept,word.start,word.end);
        // Word timings can overlap: drop only a word mostly covered by a selected filler cut.
        const removed=fillers.some(cut=>Math.min(cut.end,word.end)-Math.max(cut.start,word.start) >= (word.end-word.start)*.45);
        if (!inside || removed) continue;
        const value=cue.text.slice(word.from,word.to);
        const join=text?textSeparator(text,value):"";
        const from=text.length+join.length;
        text+=join+value;
        words.push({ from, to:text.length, ...inside });
      }
      if (!words.length) return [];
      cleanText=words.length===entry.words.length ? cue.text : text;
      aligned.push({ id:cue.id, text:cleanText, ...interval, words:words.length===entry.words.length ? words.map((w,i)=>({...w,from:entry.words[i].from,to:entry.words[i].to})) : words });
    }
    const {startDraft: _startDraft,endDraft: _endDraft,...base}=cue;
    return [{...base,...interval,text:cleanText}];
  });
  return { document:{...doc,cues}, alignment:aligned };
}
