import {
  rampSource,
  clipLook,
  drawSource,
  type Finish,
  type Mask,
} from "./social-effects";
import { projectToSource, type SequenceView } from "./studio-sequence";
import type { VideoFraming } from "./studio-framing";

export type MotionPoint = { t: number; x: number; y: number };
export function signature(
  view: SequenceView,
  framing: VideoFraming,
  fx: Finish,
) {
  return JSON.stringify([
    view.kept,
    framing,
    fx.look,
    fx.clips,
    fx.insert?.name,
    fx.insert?.start,
    fx.insert?.end,
  ]);
}

// Compare a sparse color patch to both the first frame and an adaptive
// template. A coarse search followed by pixel refinement limits CPU work.
export function follower(width: number, height: number, m: Mask) {
  const w = Math.max(1, Math.floor((m.w * width) / 100)),
    h = Math.max(1, Math.floor((m.h * height) / 100));
  let x = Math.max(0, Math.min(width - w, Math.round((m.x * width) / 100))),
    y = Math.max(0, Math.min(height - h, Math.round((m.y * height) / 100))),
    dx = 0,
    dy = 0;
  const offsets: number[] = [];
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 13; i++)
      offsets.push(
        4 *
          (Math.floor(((j + 0.5) * h) / 13) * width +
            Math.floor(((i + 0.5) * w) / 13)),
      );
  let anchor: number[] | undefined,
    template: number[] = [];
  function extract(data: Uint8ClampedArray) {
    return offsets.flatMap((o) => {
      const k = o + 4 * (y * width + x);
      return [data[k], data[k + 1], data[k + 2]];
    });
  }
  return (pixels: Uint8ClampedArray, t: number) => {
    if (!anchor) {
      anchor = extract(pixels);
      template = anchor.slice();
      const mean = anchor.reduce(
        (v, a, i) => {
          v[i % 3] += a / offsets.length;
          return v;
        },
        [0, 0, 0],
      );
      if (
        anchor.reduce((v, a, i) => v + Math.abs(a - mean[i % 3]), 0) /
          anchor.length <
        4
      )
        throw Error(
          "Select a region with more detail, including the edges of the subject.",
        );
      return { t, x: m.x, y: m.y };
    }
    const first = anchor;
    let best = Infinity,
      bx = x,
      by = y;
    function sample(u: number, v: number) {
      if (u < 0 || u + w > width || v < 0 || v + h > height) return;
      let s = 0,
        n = 0;
      const k = 4 * (v * width + u);
      for (const o of offsets) {
        for (let c = 0; c < 3; c++) {
          const value = pixels[k + o + c];
          s +=
            Math.abs(value - template[n]) * 0.72 +
            Math.abs(value - first[n]) * 0.28;
          n++;
        }
      }
      const cost = s / n + 0.13 * Math.hypot(u - x - dx, v - y - dy);
      if (cost < best) {
        best = cost;
        bx = u;
        by = v;
      }
    }
    const cx = Math.round(x + dx),
      cy = Math.round(y + dy);
    sample(x, y);
    for (let v = cy - 24; v <= cy + 24; v += 3)
      for (let u = cx - 24; u <= cx + 24; u += 3) sample(u, v);
    // Try a wider window only when the predicted motion is a poor match.
    // Require a strong match before accepting a jump to a distant patch.
    if (best > 32) {
      const previous = { best, bx, by };
      for (let v = cy - 48; v <= cy + 48; v += 4)
        for (let u = cx - 48; u <= cx + 48; u += 4)
          if (Math.max(Math.abs(u - cx), Math.abs(v - cy)) > 24) sample(u, v);
      const wideX = bx,
        wideY = by;
      for (let v = wideY - 2; v <= wideY + 2; v++)
        for (let u = wideX - 2; u <= wideX + 2; u++) sample(u, v);
      if (best > 26) ({ best, bx, by } = previous);
    }
    const rx = bx,
      ry = by;
    for (let v = ry - 2; v <= ry + 2; v++)
      for (let u = rx - 2; u <= rx + 2; u++) sample(u, v);
    if (best > 39) return null;
    dx = 0.5 * dx + 0.5 * (bx - x);
    dy = 0.5 * dy + 0.5 * (by - y);
    x = bx;
    y = by;
    const next = extract(pixels);
    if (best < 27) template = template.map((a, i) => a * 0.86 + next[i] * 0.14);
    return {
      t,
      x: Math.max(0, Math.min(100 - m.w, (x / width) * 100)),
      y: Math.max(0, Math.min(100 - m.h, (y / height) * 100)),
    };
  };
}
export async function trackRegion(
  file: File,
  view: SequenceView,
  fx: Finish,
  framing: VideoFraming,
  shape: number,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  const mask = fx.mask!;
  if (mask.end - mask.start < 100)
    throw Error("Choose at least 0.1 seconds to track.");
  if (fx.insert && mask.start < fx.insert.end && mask.end > fx.insert.start)
    throw Error(
      "Track a section outside the replacement clip or restore the original picture first.",
    );
  const { Input, BlobSource, ALL_FORMATS, CanvasSink } =
    await import("mediabunny");
  signal.throwIfAborted();
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });
  const dispose = () => input.dispose();
  signal.addEventListener("abort", dispose, { once: true });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw Error();
    const canvas = document.createElement("canvas");
    const width = (canvas.width = Math.max(
        24,
        Math.round(320 * Math.min(1, shape)),
      )),
      height = (canvas.height = Math.max(
        24,
        Math.round(320 / Math.max(1, shape)),
      ));
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const sink = new CanvasSink(track, {
      width: Math.max(
        1,
        Math.round(
          (track.displayWidth * 400) /
            Math.max(track.displayWidth, track.displayHeight),
        ),
      ),
      poolSize: 1,
    });
    const follow = follower(width, height, mask);
    const path: MotionPoint[] = [];
    const end = Math.min(mask.end, view.duration);
    const count = Math.ceil((end - mask.start) / 65);
    let i = 0;
    const times = Array.from({ length: count }, (_, k) => mask.start + k * 65);
    const first = await track.getFirstTimestamp();
    for await (const frame of sink.canvasesAtTimestamps(
      times.map((t) =>
        Math.max(
          first,
          (rampSource(fx, view.slots, t) ?? projectToSource(view, t)) / 1000,
        ),
      ),
    )) {
      signal.throwIfAborted();
      const t = times[i++];
      if (!frame) break;
      const local = clipLook(fx, view.slots, t, view.duration);
      drawSource(
        ctx,
        width,
        height,
        track.displayWidth,
        track.displayHeight,
        framing,
        local.fx,
        local.t,
        local.duration,
        (x, y, w, h) => ctx.drawImage(frame.canvas, x, y, w, h),
      );
      const found = follow(ctx.getImageData(0, 0, width, height).data, t);
      if (!found) break;
      path.push(found);
      if (i % 6 === 0) {
        progress(Math.floor((i / count) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    signal.throwIfAborted();
    if (path.length < 2)
      throw Error(
        "Could not follow that region. Try a tighter selection or use a solid cover.",
      );
    return {
      path,
      lost: path.length < count ? path.at(-1)!.t : undefined,
      signature: signature(view, framing, fx),
    };
  } finally {
    signal.removeEventListener("abort", dispose);
    dispose();
  }
}
