/** Source-time audio edits: no change to captions, video length, or the source file. */
export type AudioClip = { id: number; start: number; end: number; muted: boolean; gainDb: number };
export type AudioEdit = { clips: AudioClip[]; selected: number | null; nextId: number };
export const initialEdit = (duration: number): AudioEdit => ({
  clips: [{ id: 1, start: 0, end: duration, muted: false, gainDb: 0 }], selected: 1, nextId: 2,
});

export function splitAudio(edit: AudioEdit, at: number): AudioEdit {
  const clip = edit.clips.find(item => at - item.start >= .02 && item.end - at >= .02);
  if (!clip) return edit;
  return {
    clips: edit.clips.flatMap(item => item === clip ? [
      { ...clip, end: at }, { ...clip, id: edit.nextId, start: at },
    ] : [item]),
    selected: edit.nextId, nextId: edit.nextId + 1,
  };
}

export function changeClip(edit: AudioEdit, action: "lift" | "mute" | "trimStart" | "trimEnd", at: number): AudioEdit {
  const clip = edit.clips.find(item => item.id === edit.selected);
  if (!clip) return edit;
  if (action === "lift") return { ...edit, clips: edit.clips.filter(item => item !== clip), selected: null };
  if (action !== "mute" && (at - clip.start < .02 || clip.end - at < .02)) return edit;
  const updated = action === "mute" ? { ...clip, muted: !clip.muted }
    : action === "trimStart" ? { ...clip, start: at } : { ...clip, end: at };
  return { ...edit, clips: edit.clips.map(item => item === clip ? updated : item) };
}

/** Muted or lifted source intervals, independent from the video cleanup cuts. */
export function setClipGain(edit: AudioEdit, gainDb: number): AudioEdit {
  if (!Number.isFinite(gainDb) || gainDb < -24 || gainDb > 0) return edit;
  const clip = edit.clips.find(item => item.id === edit.selected);
  if (!clip || clip.gainDb === gainDb) return edit;
  return { ...edit, clips: edit.clips.map(item => item === clip ? { ...item, gainDb } : item) };
}

export type AudioGap = { start: number; end: number; gain: number }; // milliseconds
export function audioGaps(clips: readonly AudioClip[], seconds: number): AudioGap[] {
  const gaps: AudioGap[] = [];
  let cursor = 0;
  function add(start: number, end: number, gain: number) {
    if (start >= end || gain === 1) return;
    const previous = gaps.at(-1);
    if (previous && previous.gain === gain && previous.end === start * 1000) previous.end = end * 1000;
    else gaps.push({ start: start * 1000, end: end * 1000, gain });
  }
  for (const clip of clips) {
    add(cursor, clip.start, 0);
    add(clip.start, clip.end, clip.muted ? 0 : 10 ** (clip.gainDb / 20));
    cursor = clip.end;
  }
  add(cursor, seconds, 0);
  return gaps;
}

export function sourceAudioGain(gaps: readonly AudioGap[], timeMs: number) {
  return gaps.find(gap => timeMs >= gap.start && timeMs < gap.end)?.gain ?? 1;
}

/** Use absolute source samples for the audio mask, even when video cuts have
 * compressed the output clock. Create a mask only for intersecting PCM blocks. */
export function sourceAudioMask(gaps: readonly AudioGap[], startFrame: number, length: number, rate: number) {
  const fade = Math.max(1, Math.round(rate * .005));
  let mask: Float32Array | undefined;
  for (const gap of gaps) {
    const start = Math.round(gap.start * rate / 1000), end = Math.round(gap.end * rate / 1000);
    if (end + fade <= startFrame) continue;
    if (start - fade >= startFrame + length) break;
    const first = Math.max(0, start - fade - startFrame), last = Math.min(length, end + fade - startFrame);
    if (!mask) mask = new Float32Array(length).fill(1);
    for (let i = first; i < last; i++) {
      const sourceFrame = startFrame + i;
      const gain = sourceFrame < start ? (start - sourceFrame) / fade :
        sourceFrame >= end ? (sourceFrame - end) / fade : 0;
      mask[i] = Math.min(mask[i], gap.gain + (1 - gap.gain) * gain);
    }
  }
  return mask;
}
