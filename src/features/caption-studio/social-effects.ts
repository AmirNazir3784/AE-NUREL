import { drawFramedVideo, type VideoFraming } from "./studio-framing";
import type { SequenceView } from "./studio-sequence";
import { readStudioOverlayImage } from "./studio-overlays";
export type Mask = {
  shape?: "Oval" | "Rectangle";
  path?: import("./object-track").MotionPoint[];
  lost?: number;
  signature?: string;
  strength?: number;
  feather?: number;
  start: number;
  end: number;
  x: number;
  y: number;
  w: number;
  h: number;
  toX: number;
  toY: number;
  mode: "Cover" | "Pixelate" | "Blur";
};
export type Insert = {
  start: number;
  end: number;
  name: string;
  frame: (ms: number) => Promise<HTMLCanvasElement | OffscreenCanvas>;
  dispose: () => void;
};
export type Finish = {
  clips?: Record<number, NonNullable<Finish["look"]>>;
  look?: {
    opacity?: number;
    ramp?: number;
    zoom: number;
    endZoom: number;
    x: number;
    y: number;
    flip: boolean;
    brightness: number;
    contrast: number;
    saturate: number;
  };
  mask?: Mask;
  fade: number;
  tone: "Black" | "White";
  transition?: "dissolve" | "zoom" | "push" | "fade-black" | "glitch";
  insert?: Insert;
};
export const clean: Finish = { fade: 0, tone: "Black" };
export async function replacement(
  file: File,
  start: number,
  end: number,
): Promise<Insert> {
  const name = file.name;
  if (file.type.startsWith("image/")) {
    const raster = await readStudioOverlayImage(file);
    return { name, start, end, frame: async () => raster, dispose: () => {} };
  }
  const { Input, BlobSource, ALL_FORMATS, CanvasSink } =
    await import("mediabunny");
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) throw Error();
    const sink = new CanvasSink(track, { poolSize: 3 });
    const first = await track.getFirstTimestamp();
    const duration = await input.computeDuration();
    return {
      name,
      start,
      end,
      dispose: () => input.dispose(),
      async frame(ms) {
        const sample = await sink.getCanvas(
          Math.min(
            first + (ms - start) / 1000,
            Math.max(first, duration - 0.001),
          ),
        );
        if (!sample)
          throw Error(
            "Could not read the replacement clip. Choose a different video.",
          );
        return sample.canvas;
      },
    };
  } catch {
    input.dispose();
    throw Error("Choose a playable video or a PNG, JPEG or WebP image.");
  }
}
export function drawInsert(
  ctx: CanvasRenderingContext2D,
  frame: HTMLCanvasElement | OffscreenCanvas,
) {
  const w = ctx.canvas.width,
    h = ctx.canvas.height,
    sw = Number(frame.width),
    sh = Number(frame.height),
    scale = Math.max(w / sw, h / sh);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(
    frame,
    (w - sw * scale) / 2,
    (h - sh * scale) / 2,
    sw * scale,
    sh * scale,
  );
}
export function maskPoint(m: Mask, t: number) {
  if (m.path?.length) {
    let l = 0,
      r = m.path.length - 1;
    while (l < r) {
      const mid = (l + r) >> 1;
      if (m.path[mid].t < t) l = mid + 1;
      else r = mid;
    }
    const a = m.path[Math.max(0, l - 1)],
      b = m.path[l],
      u = Math.max(0, Math.min(1, (t - a.t) / Math.max(1, b.t - a.t)));
    return [a.x + u * (b.x - a.x), a.y + u * (b.y - a.y)];
  }
  const f = Math.max(
    0,
    Math.min(1, (t - m.start) / Math.max(1, m.end - m.start)),
  );
  return [
    Math.max(0, Math.min(100 - m.w, m.x + (m.toX - m.x) * f)),
    Math.max(0, Math.min(100 - m.h, m.y + (m.toY - m.y) * f)),
  ];
}
const buffers = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
const patches = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
export function finishFrame(
  ctx: CanvasRenderingContext2D,
  time: number,
  fx: Finish,
  slots: SequenceView["slots"],
  framing: VideoFraming,
  video?: HTMLVideoElement,
) {
  const { width: w, height: h } = ctx.canvas,
    m = fx.mask;
  ctx.save();
  try {
    if (m && time >= m.start && time < m.end) {
      if (m.lost != null && time >= m.lost) {
        // Solid cover for the rest of the interval; the transition below
        // still applies over it, as at any other cut.
        ctx.fillStyle = "#101318";
        ctx.fillRect(0, 0, w, h);
      } else {
      const [left, top] = maskPoint(m, time),
        x = Math.floor((w * left) / 100),
        y = Math.floor((h * top) / 100),
        width = Math.ceil((w * m.w) / 100),
        height = Math.ceil((h * m.h) / 100);
      ctx.save();
      ctx.beginPath();
      if (m.shape === "Oval")
        ctx.ellipse(
          x + width / 2,
          y + height / 2,
          width / 2,
          height / 2,
          0,
          0,
          Math.PI * 2,
        );
      else ctx.rect(x, y, width, height);
      ctx.clip();
      if (m.mode === "Cover") {
        ctx.fillStyle = "#101318";
        ctx.fillRect(x, y, width, height);
      } else {
        let buffer = buffers.get(ctx.canvas);
        if (!buffer) {
          buffer = document.createElement("canvas");
          buffers.set(ctx.canvas, buffer);
        }
        const strength = Math.min(100, Math.max(10, m.strength ?? 45));
        const factor = Math.round(
          (m.mode === "Blur" ? 110 : 82) * (1 - strength / 120),
        );
        const bw = Math.max(1, Math.round((w / Math.max(w, h)) * factor)),
          bh = Math.max(1, Math.round((h / Math.max(w, h)) * factor));
        if (buffer.width !== bw || buffer.height !== bh) {
          buffer.width = bw;
          buffer.height = bh;
        }
        const b = buffer.getContext("2d")!;
        if (video && video.readyState >= 2)
          drawFramedVideo(
            b,
            video.videoWidth,
            video.videoHeight,
            bw,
            bh,
            framing,
            (a, c, d, e) => b.drawImage(video, a, c, d, e),
          );
        else {
          b.fillStyle = "black";
          b.fillRect(0, 0, bw, bh);
        }
        b.drawImage(ctx.canvas, 0, 0, bw, bh);
        const radius =
          m.mode === "Blur"
            ? Math.max(2, Math.max(w, h) * strength * 0.00032)
            : 0;
        const blur = radius ? "blur(" + radius + "px)" : "none";
        const feather = Math.min(100, Math.max(0, m.feather ?? 20));
        if (!feather) {
          ctx.imageSmoothingEnabled = m.mode === "Blur";
          if ("filter" in ctx) ctx.filter = blur;
          ctx.fillStyle = "black";
          ctx.fillRect(x, y, width, height);
          ctx.drawImage(buffer, 0, 0, w, h);
        } else {
          // Feather softens the mask edge itself, for Pixelate as well as
          // Blur: paint the effected patch, then fade its alpha out toward
          // the border before compositing it over the frame.
          let patch = patches.get(ctx.canvas);
          if (!patch) {
            patch = document.createElement("canvas");
            patches.set(ctx.canvas, patch);
          }
          // Pad by the blur radius so the filter cannot fade the patch
          // edge and leak the sharp subject at the mask border.
          const pad = Math.ceil(radius);
          if (
            patch.width !== width + pad * 2 ||
            patch.height !== height + pad * 2
          ) {
            patch.width = width + pad * 2;
            patch.height = height + pad * 2;
          }
          const p = patch.getContext("2d")!;
          p.save();
          try {
            p.clearRect(0, 0, patch.width, patch.height);
            p.translate(pad, pad);
            p.imageSmoothingEnabled = m.mode === "Blur";
            if ("filter" in p) p.filter = blur;
            p.fillStyle = "black";
            p.fillRect(-pad, -pad, patch.width, patch.height);
            p.drawImage(buffer, -x, -y, w, h);
            if ("filter" in p) p.filter = "none";
            p.globalCompositeOperation = "destination-in";
            if (m.shape === "Oval") {
              p.translate(width / 2, height / 2);
              p.scale(width / 2, height / 2);
              const ring = p.createRadialGradient(0, 0, 0, 0, 0, 1);
              ring.addColorStop(Math.max(0, 1 - feather / 100), "rgba(0,0,0,1)");
              ring.addColorStop(1, "rgba(0,0,0,0)");
              p.fillStyle = ring;
              p.fillRect(-1, -1, 2, 2);
            } else {
              const inset =
                (feather / 100) * (Math.min(width, height) / 2);
              const across = p.createLinearGradient(0, 0, width, 0);
              across.addColorStop(0, "rgba(0,0,0,0)");
              across.addColorStop(Math.min(0.5, inset / width), "rgba(0,0,0,1)");
              across.addColorStop(Math.max(0.5, 1 - inset / width), "rgba(0,0,0,1)");
              across.addColorStop(1, "rgba(0,0,0,0)");
              p.fillStyle = across;
              p.fillRect(0, 0, width, height);
              const down = p.createLinearGradient(0, 0, 0, height);
              down.addColorStop(0, "rgba(0,0,0,0)");
              down.addColorStop(Math.min(0.5, inset / height), "rgba(0,0,0,1)");
              down.addColorStop(Math.max(0.5, 1 - inset / height), "rgba(0,0,0,1)");
              down.addColorStop(1, "rgba(0,0,0,0)");
              p.fillStyle = down;
              p.fillRect(0, 0, width, height);
            }
          } finally {
            p.restore();
          }
          ctx.drawImage(patch, x - pad, y - pad);
        }
      }
      ctx.restore();
      }
    }
    if (fx.fade) {
      const i = slots.findIndex(
        (s) => s.output <= time && time < s.output + s.end - s.start,
      );
      if (i >= 0) {
        const s = slots[i],
          length = s.end - s.start,
          elapsed = time - s.output;
        const distance = Math.min(
          i ? elapsed : Infinity,
          i < slots.length - 1 ? length - elapsed : Infinity,
        );
        const alpha = 1 - distance / Math.min(fx.fade / 2, length / 2);
        if (alpha > 0) {
          const kind = fx.transition ?? (fx.tone === "White" ? "dissolve" : "fade-black");
          if (kind === "fade-black" || kind === "dissolve") {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = kind === "dissolve" ? "White" : fx.tone;
            ctx.fillRect(0, 0, w, h);
          } else if (kind === "zoom") {
            const scale = 1 + alpha * 0.18;
            ctx.globalAlpha = 1 - alpha * 0.35;
            ctx.drawImage(ctx.canvas, (w - w * scale) / 2, (h - h * scale) / 2, w * scale, h * scale);
          } else if (kind === "push") {
            ctx.globalAlpha = 1;
            ctx.drawImage(ctx.canvas, alpha * w * 0.35, 0, w, h);
            ctx.globalAlpha = alpha * 0.5;
            ctx.fillStyle = "Black";
            ctx.fillRect(0, 0, alpha * w * 0.35, h);
          } else {
            const slices = 9;
            ctx.globalAlpha = 1;
            for (let n = 0; n < slices; n++) {
              const sy = (h / slices) * n, sh = h / slices;
              const shift = (n % 2 ? -1 : 1) * alpha * w * 0.06;
              ctx.drawImage(ctx.canvas, 0, sy, w, sh, shift, sy, w, sh);
            }
            ctx.globalAlpha = alpha * 0.35;
            ctx.fillStyle = "#ff2d78";
            ctx.fillRect(0, h * 0.42, w, h * 0.03);
            ctx.fillStyle = "#00e5ff";
            ctx.fillRect(0, h * 0.55, w, h * 0.03);
          }
        }
      }
    }
  } finally {
    ctx.restore();
  }
}

export function drawSource(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sw: number,
  sh: number,
  framing: VideoFraming,
  fx: Finish | undefined,
  t: number,
  duration: number,
  draw: (x: number, y: number, w: number, h: number) => void,
) {
  const look = fx?.look;
  if (!look) return drawFramedVideo(ctx, sw, sh, w, h, framing, draw);
  const zoom =
    (look.zoom +
      (look.endZoom - look.zoom) *
        Math.min(1, Math.max(0, t / Math.max(1, duration)))) /
    100;
  ctx.save();
  try {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = (look.opacity ?? 100) / 100;
    if (look.flip) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter =
      "brightness(" +
      look.brightness +
      "%) contrast(" +
      look.contrast +
      "%) saturate(" +
      look.saturate +
      "%)";
    drawFramedVideo(ctx, sw, sh, w, h, framing, (_, __, width, height) =>
      draw(
        ((w - width * zoom) * look.x) / 100,
        ((h - height * zoom) * look.y) / 100,
        width * zoom,
        height * zoom,
      ),
    );
  } finally {
    ctx.restore();
  }
}

export function clipLook(
  fx: Finish | undefined,
  slots: SequenceView["slots"] | undefined,
  time: number,
  duration: number,
) {
  const slot =
    fx?.clips &&
    slots?.find((s) => time >= s.output && time < s.output + s.end - s.start);
  const look = slot && fx?.clips?.[slot.piece.v];
  return slot && look
    ? {
        fx: { ...fx, look },
        t: time - slot.output,
        duration: slot.end - slot.start,
      }
    : { fx, t: time, duration };
}

// Integrate a linear playback rate. Opposite endpoint deviations keep the
// original in/out frames and leave the linked audio and cue clock intact.
export function rampSource(
  fx: Finish | undefined,
  slots: SequenceView["slots"] | undefined,
  time: number,
) {
  if (!fx?.clips) return;
  const slot = slots?.find(
    (s) => time >= s.output && time < s.output + s.end - s.start,
  );
  if (!slot) return;
  const a = fx.clips[slot.piece.v]?.ramp;
  if (!a) return;
  const d = slot.end - slot.start,
    u = (time - slot.output) / d;
  return slot.start + d * (u + a * (u * u - u));
}
