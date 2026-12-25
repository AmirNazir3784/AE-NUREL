import type { AudioGap } from "./timeline-audio";
import type { KeptRange, TimeRange } from "./studio-cleanup";

export type TrackTarget = "linked" | "video" | "audio";
export type SequencePiece = TimeRange & { id: number; v: number; a: number; picture: boolean; muted: boolean; gainDb: number };
export type SequenceEdit = { pieces: readonly SequencePiece[]; next: number };
export type SequenceRow = KeptRange & { id: number; first: number; last: number; gap: boolean; muted: boolean; gainDb: number };
export const MIN_CLIP_MS = 20;
export const emptySequence = (duration: number): SequenceEdit => ({
  pieces: duration > 0 ? [{ id: 1, start: 0, end: duration, v: 1, a: 1, picture: true, muted: false, gainDb: 0 }] : [],
  next: 2,
});
const group = (p: SequencePiece, target: TrackTarget) => target === "linked" ? p.id : target === "video" ? p.v : p.a;

function splitAt(edit: SequenceEdit, source: number, target: TrackTarget) {
  if (edit.pieces.length >= 300) return edit;
  const index = edit.pieces.findIndex(p => source - p.start >= MIN_CLIP_MS && p.end - source >= MIN_CLIP_MS);
  const p = edit.pieces[index];
  if (!p || (target === "video" && !p.picture) || (target === "audio" && p.muted && p.gainDb === -Infinity)) return edit;
  const id = edit.next, v = target === "audio" ? p.v : id, a = target === "video" ? p.a : id;
  const after = edit.pieces.slice(index + 1).map(item => ({
    ...item, v: target !== "audio" && item.v === p.v ? id : item.v, a: target !== "video" && item.a === p.a ? id : item.a,
  }));
  return { pieces: [...edit.pieces.slice(0, index), { ...p, end: source }, { ...p, id, v, a, start: source }, ...after], next: id + 1 };
}

export function splitSequence(edit: SequenceEdit, source: number, target: TrackTarget): SequenceEdit {
  // A real source boundary may already exist because the other lane was split.
  const raw = Math.round(source);
  const next = splitAt(edit, raw, target);
  if (next !== edit || edit.pieces.length >= 300) return next;
  const i = edit.pieces.findIndex((piece, index) => index > 0 && piece.start === raw && edit.pieces[index - 1].end === raw);
  if (i < 0) return edit;
  const previous = edit.pieces[i - 1], right = edit.pieces[i];
  const splitVideo = target!=="audio" && previous.v === right.v, splitAudio = target!=="video" && previous.a===right.a;
  if (!splitVideo && !splitAudio) return edit;
  return { pieces: edit.pieces.map((piece, index) => index < i ? piece : {
    ...piece, v: splitVideo && piece.v === right.v ? edit.next : piece.v,
    a: splitAudio && piece.a === right.a ? edit.next : piece.a,
  }), next: edit.next + 1 };
}

function selection(edit: SequenceEdit, active: number, target: TrackTarget) {
  const index = edit.pieces.findIndex(p => p.id === active);
  if (index < 0) return null;
  const id = group(edit.pieces[index], target);
  let first = index, last = index;
  while (first > 0 && group(edit.pieces[first - 1], target) === id) --first;
  while (last + 1 < edit.pieces.length && group(edit.pieces[last + 1], target) === id) ++last;
  return { first, last };
}

export function updateSequence(edit: SequenceEdit, active: number, target: TrackTarget, action: "remove" | "mute" | "gain", value = 0): SequenceEdit {
  const range = selection(edit, active, target);
  if (!range) return edit;
  if (action === "remove" && target === "linked") {
    const pieces = edit.pieces.filter((_, i) => i < range.first || i > range.last);
    if (pieces.reduce((sum, p) => sum + p.end - p.start, 0) < 100) return edit;
    return { ...edit, pieces };
  }
  const unmute = edit.pieces.slice(range.first, range.last + 1).every(p => p.muted);
  return { ...edit, pieces: edit.pieces.map((p, i) => {
    if (i < range.first || i > range.last) return p;
    if (action === "gain") return Number.isFinite(value) && value <= 0 && value >= -24 ? { ...p, gainDb: value } : p;
    if (action === "mute") return p.gainDb === -Infinity ? p : { ...p, muted: !unmute };
    return target === "video" ? { ...p, picture: false } : { ...p, muted: true, gainDb: -Infinity };
  }) };
}

export function reorderSequence(edit: SequenceEdit, fromId: number, toId: number, insertAfter: boolean): SequenceEdit {
  if (fromId === toId) return edit;
  const item = edit.pieces.find(p => p.id === fromId);
  if (!item) return edit;
  const pieces = edit.pieces.filter(p => p.id !== fromId);
  const to = pieces.findIndex(p => p.id === toId);
  if (to < 0) return edit;
  pieces.splice(to + Number(insertAfter), 0, item);
  return pieces.every((p, i) => p === edit.pieces[i]) ? edit : { ...edit, pieces };
}

export function projectSequence(edit: SequenceEdit, cuts: readonly TimeRange[] = []) {
  let output = 0;
  const slots: (KeptRange & { piece: SequencePiece })[] = [];
  const kept: KeptRange[] = [];
  const pictureGaps: TimeRange[] = [];
  const audioGaps: AudioGap[] = [];
  const bySource = [...edit.pieces].sort((a, b) => a.start - b.start);
  const add = <T extends TimeRange>(list: T[], entry: T, same: (old: T) => boolean) => {
    const last = list.at(-1);
    const lastOutput = (last as unknown as KeptRange | undefined)?.output;
    const entryOutput = (entry as unknown as KeptRange).output;
    const outputContiguous =
      lastOutput === undefined || entryOutput === undefined ||
      lastOutput + last!.end - last!.start === entryOutput;
    if (last && last.end === entry.start && outputContiguous && same(last)) last.end = entry.end;
    else list.push(entry);
  };
  for (const p of bySource) {
    if (!p.picture) add(pictureGaps, { start: p.start, end: p.end }, () => true);
    const gain = p.muted ? 0 : 10 ** (p.gainDb / 20);
    if (gain < 1) add(audioGaps, { start: p.start, end: p.end, gain }, old => old.gain === gain);
  }
  for (const p of edit.pieces) {
    let cursor = p.start;
    const put = (end: number) => {
      if (end <= cursor) return;
      slots.push({ start: cursor, end, output, piece: p });
      add(kept, { start: cursor, end, output }, () => true);
      output += end - cursor;
    };
    for (const cut of cuts) {
      if (cut.end <= cursor) continue;
      if (cut.start >= p.end) break;
      put(Math.min(p.end, cut.start));
      cursor = Math.max(cursor, cut.end);
    }
    put(p.end);
  }
  return { slots, kept, duration: output, audioGaps, pictureGaps };
}

export type SequenceView = ReturnType<typeof projectSequence>;
export function sequenceRows(view: SequenceView, target: TrackTarget): SequenceRow[] {
  return view.slots.reduce<SequenceRow[]>((rows, slot) => {
    const { piece, start, end, output } = slot, id = group(piece, target);
    const gap = target === "video" ? !piece.picture : target === "audio" && piece.gainDb === -Infinity;
    const prev = rows.at(-1);
    if (prev && prev.id === id && prev.end === start && prev.output + prev.end - prev.start === output && prev.gap === gap && (target === "video" || (prev.muted === piece.muted && prev.gainDb === piece.gainDb))) {
      prev.end = end; prev.last = piece.id;
    } else rows.push({ start, end, output, id, first: piece.id, last: piece.id, gap, muted: piece.muted, gainDb: piece.gainDb });
    return rows;
  }, []);
}
export function projectToSource(view: SequenceView, ms: number) {
  const range = view.kept.find(k => k.output + k.end - k.start > ms) ?? view.kept.at(-1);
  return range ? range.start + Math.max(0, Math.min(range.end-range.start, ms-range.output)) : 0;
}
export function sourceToProject(view: SequenceView, ms: number) {
  const range = view.kept.find(k => ms >= k.start && ms < k.end);
  if (range) return range.output + ms - range.start;
  let distance = Infinity, clock = 0;
  for (const k of view.kept) for (const [from, at] of [[k.start, k.output], [k.end, k.output + k.end - k.start]]) {
    if (Math.abs(ms - from) < distance) { distance = Math.abs(ms - from); clock = at; }
  }
  return clock;
}
export function clipAtProjectTime(view: SequenceView, ms: number) {
  return view.slots.find(s => s.output <= ms && s.output + s.end - s.start > ms)?.piece.id ?? null;
}
export function sourceOrderChanged(view: SequenceView, duration: number) {
  return duration > 0 && (view.kept.length !== 1 || view.kept[0].start !== 0 || view.kept[0].end !== duration);
}

/** Trim only the chosen lane and leave its elapsed time in place. */
export function trimSequence(edit: SequenceEdit, active: number, target: "audio" | "video", source: number, edge: "start" | "end"): SequenceEdit {
  const range = selection(edit,active,target);
  if (!range) return edit;
  const at=Math.round(source);
  const atIndex=edit.pieces.findIndex((p,i)=>i>=range.first&&i<=range.last&&p.start<=at&&p.end>at);
  if(atIndex<0 || at<=edit.pieces[range.first].start || at>=edit.pieces[range.last].end) return edit;
  const split=splitSequence(edit,at,target);
  if(split===edit)return edit;
  const boundary=split.pieces.findIndex(p=>p.start===at);
  const discard=split.pieces[edge==="start" ? boundary-1 : boundary];
  return discard ? updateSequence(split,discard.id,target,"remove") : edit;
}

/** A user can jump to seconds (12.5), M:SS.mmm or H:MM:SS.mmm. */
export function parseSequenceTime(raw: string): number | null {
  const value=raw.trim();
  if (!/^(?:\d+:){0,2}\d+(?:\.\d{1,3})?$/.test(value))return null;
  const parts=value.split(":").map(Number);
  if(parts.length>1 && parts.slice(1).some(p=>p>=60))return null;
  const ms=Math.round(parts.reduce((total,part)=>total*60+part,0)*1000);
  return Number.isSafeInteger(ms) ? ms : null;
}
