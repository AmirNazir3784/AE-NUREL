import { type Finish } from "./social-effects";
import type { SequenceView } from "./studio-sequence";
import {
  activeStudioCues,
  paintStudioCaptions,
  type StudioStyle,
} from "./studio-core";
import { type EditorDocument } from "../../lib/subtitle-editor.ts";
import type { StudioAlignment } from "./studio-alignment";
import {
  DEFAULT_FRAMING,
  framedCaptionStyle,
  framedCaptionViewport,
  type VideoFraming,
} from "./studio-framing";
import { paintStudioOverlays, type StudioOverlay } from "./studio-overlays";
import { speakerForCue, type SpeakerState } from "./studio-speakers";

export type StudioVisualOptions = {
  social60?: boolean;
  hideText?: boolean;
  finish?: Finish;
  slots?: SequenceView["slots"];
  framing?: VideoFraming;
  overlays?: readonly StudioOverlay[];
  speakerState?: SpeakerState;
  timelineTime?: number;
  durationSeconds?: number;
};

export function paintStudioScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  doc: EditorDocument,
  time: number,
  style: StudioStyle,
  font: string,
  reducedMotion: boolean,
  alignment: StudioAlignment,
  visual: StudioVisualOptions = {},
) {
  if (visual.overlays?.length)
    paintStudioOverlays(
      ctx,
      width,
      height,
      doc.cues,
      time,
      visual.overlays,
      reducedMotion,
      visual.timelineTime,
    );
  if (visual.hideText) return;
  const framing = visual.framing ?? DEFAULT_FRAMING;
  const area = framedCaptionViewport(width, height, framing),
    captionStyle = framedCaptionStyle(style, framing);
  const active = activeStudioCues(doc, time);
  const speakerState = visual.speakerState;
  const labels = speakerState?.showLabels
    ? active.map((cue) => speakerForCue(speakerState, cue.id))
    : [];
  ctx.save();
  ctx.translate(area.x, area.y);
  try {
    if (!labels.some(Boolean)) {
      paintStudioCaptions(
        ctx,
        area.width,
        area.height,
        doc,
        time,
        captionStyle,
        font,
        reducedMotion,
        alignment,
        undefined,
        visual.durationSeconds ?? 0,
      );
      return;
    }
    // Avoid a single blended color when independently labeled cues overlap.
    for (let index = 0; index < active.length; index++) {
      const cue = active[index],
        speaker = labels[index];
      const y =
        active.length > 1
          ? Math.min(
              90,
              Math.max(10, captionStyle.y - (active.length - 1 - index) * 11),
            )
          : captionStyle.y;
      const color = speaker?.color ?? captionStyle.color;
      paintStudioCaptions(
        ctx,
        area.width,
        area.height,
        { ...doc, cues: [cue] },
        time,
        { ...captionStyle, y, color },
        font,
        reducedMotion,
        alignment,
        undefined,
        visual.durationSeconds ?? 0,
      );
    }
    const speakers = Array.from(
      new Map(
        labels.filter((label) => !!label).map((label) => [label.id, label]),
      ).values(),
    ).slice(0, 4);
    const base = Math.min(area.width, area.height);
    const size = Math.max(11, Math.round(base * 0.042));
    let x = area.width * 0.035,
      y = Math.max(size * 0.75, area.height * 0.055);
    ctx.font = `700 ${size}px system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.direction = "ltr";
    for (const speaker of speakers) {
      const label = speaker.name.trim() || "Speaker";
      const w = Math.min(
          area.width * 0.87,
          ctx.measureText(label).width + size * 1.2,
        ),
        h = size * 1.5;
      if (x + w > area.width * 0.965) {
        x = area.width * 0.035;
        y += h + size * 0.25;
      }
      ctx.fillStyle = "#0b182ee6";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, size * 0.35);
      ctx.fill();
      ctx.fillStyle = speaker.color;
      let shown = label;
      const maxText = w - size * 1.2;
      if (ctx.measureText(shown).width > maxText) {
        while (shown.length > 1 && ctx.measureText(shown + "…").width > maxText)
          shown = shown.slice(0, -1);
        shown = shown.trimEnd() + "…";
      }
      ctx.fillText(shown, x + size * 0.6, y + h / 2);
      x += w + size * 0.35;
    }
  } finally {
    ctx.restore();
  }
}
