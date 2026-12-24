import type { StudioStyle } from "./studio-core.ts";
import { STUDIO_LIMITS } from "./studio-limits.ts";

export type VideoFraming = { ratio: "source" | "16:9" | "9:16" | "1:1" | "4:5"; fit: "cover" | "contain" };
export const DEFAULT_FRAMING: VideoFraming = { ratio: "source", fit: "cover" };
export const CLIP_FRAMING: VideoFraming = { ratio: "9:16", fit: "cover" };
export const FRAME_OPTIONS = [["source", "Original"], ["16:9", "16:9 · Landscape"], ["9:16", "9:16 · Vertical"], ["1:1", "1:1 · Square"], ["4:5","4:5 · Feed"]] as const;
const dimensions = { "16:9": [16, 9], "9:16": [9, 16], "1:1": [1, 1], "4:5":[4,5] } as const;

export function framingSize(width: number, height: number, framing: VideoFraming) {
  if (!(width > 0 && height > 0)) throw new Error("The original video has invalid dimensions.");
  if (framing.ratio === "source") return { width, height };
  const [w, h] = dimensions[framing.ratio];
  const limit = Math.min(Math.max(width, height), 4096, Math.sqrt(STUDIO_LIMITS.pixels * Math.max(w,h)**2 / (w*h)));
  // A common even factor preserves the exact aspect ratio and chroma compatibility.
  const unit = Math.max(2, Math.floor(limit / (2 * Math.max(w, h))) * 2);
  return { width: w * unit, height: h * unit };
}

export function framedVideoRect(sourceWidth: number, sourceHeight: number, width: number, height: number, framing: VideoFraming) {
  if (!(sourceWidth > 0 && sourceHeight > 0 && width > 0 && height > 0)) throw new Error("A frame has invalid dimensions.");
  if (framing.ratio === "source") return { x: 0, y: 0, width, height };
  const scale = Math[framing.fit === "contain" ? "min" : "max"](width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * scale, h = sourceHeight * scale;
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}

export function drawFramedVideo(ctx: CanvasRenderingContext2D, sourceWidth: number, sourceHeight: number, width: number, height: number, framing: VideoFraming, draw: (x: number, y: number, width: number, height: number) => void) {
  const rect = framedVideoRect(sourceWidth, sourceHeight, width, height, framing);
  ctx.save();
  try {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    draw(rect.x, rect.y, rect.width, rect.height);
  } finally { ctx.restore(); }
}

/** Editor-relative safe area. Portrait leaves room for right-side controls
 * and the lower description/action areas commonly overlaid on short video. */
export function framedCaptionViewport(width: number, height: number, framing: VideoFraming) {
  if (framing.ratio === "source") return { x: 0, y: 0, width, height };
  if (framing.ratio === "9:16") return { x: Math.round(width * .075), y: Math.round(height * .095), width: Math.floor(width * .775), height: Math.floor(height * .685) };
  return { x: Math.round(width * .06), y: Math.round(height * .08), width: Math.floor(width * .88), height: Math.floor(height * .82) };
}

export function framedCaptionStyle(style: StudioStyle, framing: VideoFraming): StudioStyle {
  if (framing.ratio === "source") return style;
  // Safe-area fitting is intentionally enabled without mutating the source style.
  return { ...style, fit: true, maxWidth: Math.min(90, style.maxWidth) };
}

export function inFramedCaptionViewport(ctx: CanvasRenderingContext2D, width: number, height: number, framing: VideoFraming, paint: (width: number, height: number) => void) {
  if (framing.ratio === "source") { paint(width,height); return; }
  const rect = framedCaptionViewport(width,height,framing);
  ctx.save();
  try {
    ctx.translate(rect.x,rect.y);
    paint(rect.width,rect.height);
  } finally { ctx.restore(); }
}
