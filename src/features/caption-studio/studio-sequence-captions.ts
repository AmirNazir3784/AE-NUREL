import type { EditorDocument } from "@/lib/subtitle-editor";
import type { StudioAlignment } from "./studio-alignment";
import { retimeStudioCaptions, type KeptRange, type TimeRange } from "./studio-cleanup";

export function captionSourceId(id: string) {
  return id.replace(/::sequence-part:\d+$/, "");
}

// Normal cleanup stays on its original path. For rearranged edits, retime each
// monotonic run independently so captions never span an unrelated inserted clip.
export function retimeSequenceCaptions(document: EditorDocument, alignment: StudioAlignment, order: readonly KeptRange[], fillers: readonly TimeRange[]) {
  const runs: KeptRange[][] = [];
  for (const range of order) {
    const current = runs.at(-1);
    if (current && (current.at(-1)?.end ?? Infinity) <= range.start) current.push(range);
    else runs.push([range]);
  }
  if (runs.length <= 1) return retimeStudioCaptions(document, alignment, order, fillers);
  const cues: EditorDocument["cues"] = [], wordTimings: StudioAlignment[number][] = [];
  for (const [index, run] of runs.entries()) {
    const part = retimeStudioCaptions(document, alignment, run, fillers);
    const suffix = `::sequence-part:${index}`;
    cues.push(...part.document.cues.filter(cue => index === 0 || (cue.start !== null && cue.end !== null && cue.end > cue.start))
      .map(cue => ({ ...cue, id: cue.id + suffix, identifier: "" })));
    wordTimings.push(...part.alignment.map(item => ({ ...item, id: item.id + suffix })));
  }
  cues.sort((a,b)=>(a.start ?? Infinity)-(b.start ?? Infinity));
  return { document: { ...document, cues }, alignment: wordTimings };
}
