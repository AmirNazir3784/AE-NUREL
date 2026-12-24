/** Local caption-anchored visuals and independent timeline images. */
export const MAX_STUDIO_OVERLAYS = 16;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_EDGE = 8192;
const MAX_IMAGE_PIXELS = 33_554_432;
const RASTER_EDGE = 1600;

export type OverlayCue = { id: string; start: number | null; end: number | null; text?: string };
export type OverlayPlacement = "top-left" | "top" | "top-right" | "left" | "center" | "right" | "bottom-left" | "bottom" | "bottom-right";
export type OverlayMotion = "none" | "fade" | "pop";
export type OverlayAppearance = { cueId: string; placement: OverlayPlacement; size: number; motion: OverlayMotion };
export type TimelineImageRange = { start:number; end:number; x:number; y:number }; // milliseconds, normalized center
export type StudioOverlay = { id: string; opacity?: number; rotation?: number } & OverlayAppearance & (
  { kind: "emoji"; text: string } |
  { kind: "image"; name: string; raster: HTMLCanvasElement; fit: "popup" | "fill"; pipAspect?: string; timeline?: TimelineImageRange }
);

function identifyRaster(bytes: Uint8Array) {
  if ([137,80,78,71,13,10,26,10].every((byte,i) => bytes[i] === byte)) return "image/png";
  if ([255,216,255].every((byte,i) => bytes[i] === byte)) return "image/jpeg";
  if ([82,73,70,70].every((byte,i) => bytes[i] === byte) && [87,69,66,80].every((byte,i) => bytes[i+8] === byte)) return "image/webp";
  return null;
}
export async function readStudioOverlayImage(file: File): Promise<HTMLCanvasElement> {
  if (file.size < 12 || file.size > MAX_IMAGE_BYTES) throw new Error("Choose a PNG, JPEG or WebP image up to 12 MiB.");
  const mime = identifyRaster(new Uint8Array(await file.slice(0,12).arrayBuffer()));
  if (!mime) throw new Error("Choose a PNG, JPEG or WebP image. SVG and linked images are not supported.");
  const url = URL.createObjectURL(file.slice(0,file.size,mime));
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("This image could not be decoded. Try another image."));
      image.src = url;
    });
    const width = image.naturalWidth; const height = image.naturalHeight;
    if (!width || !height || width > MAX_IMAGE_EDGE || height > MAX_IMAGE_EDGE || width*height > MAX_IMAGE_PIXELS) {
      throw new Error("This image is too large to use safely. Resize it and try again.");
    }
    // Rasterize once: animated PNG/WebP become still images. Preview and export
    // always use these same pixels, without depending on the image's clock.
    const scale = Math.min(1, RASTER_EDGE/Math.max(width,height));
    const raster = document.createElement("canvas");
    raster.width = Math.max(1,Math.round(width*scale)); raster.height = Math.max(1,Math.round(height*scale));
    const ctx = raster.getContext("2d");
    if (!ctx) throw new Error("Could not prepare an image on this device.");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image,0,0,raster.width,raster.height);
    return raster;
  } finally { URL.revokeObjectURL(url); }
}

export function isStudioEmoji(value: string) {
  if (!value || value.length > 32 || /[\p{Cc}\p{Z}]/u.test(value)) return false;
  if (!/\p{Extended_Pictographic}|^\p{Regional_Indicator}{2}$|^[#*0-9]\ufe0f?\u20e3$/u.test(value)) return false;
  return typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(value)).length === 1 : !/[A-Za-z]/u.test(value);
}

export function isTimedOverlayCue(cue: OverlayCue) {
  return cue.start !== null && cue.end !== null && Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.start >= 0 && cue.end > cue.start;
}
function bounded(value: number, lo: number, hi: number) { return Math.min(hi, Math.max(lo, value)); }
function placement(position: OverlayPlacement) {
  const x = position.endsWith("left") ? 0 : position.endsWith("right") ? 1 : .5;
  const y = position.startsWith("top") ? 0 : position.startsWith("bottom") ? 1 : .5;
  return [x,y] as const;
}

export type TimelineImageOverlay = Extract<StudioOverlay,{kind:"image"}> & { timeline: TimelineImageRange };
export function isTimelineImage(item: StudioOverlay): item is TimelineImageOverlay {
  return item.kind === "image" && !!item.timeline;
}
export function timelineImageVisible(item: TimelineImageOverlay, timeMs: number) {
  return Number.isFinite(timeMs) && item.timeline.start <= timeMs + 1e-6 && timeMs + 1e-6 < item.timeline.end;
}
export function timelineImageRect(item: TimelineImageOverlay, width: number, height: number, scale = 1) {
  const iw=item.raster.width, ih=item.raster.height;
  const fraction=Math.min(width,height)*bounded(Number.isFinite(item.size)?item.size:34,10,90)/100/Math.max(1,iw,ih)*scale;
  const w=iw*fraction, h=ih*fraction;
  const x=bounded((Number.isFinite(item.timeline.x)?item.timeline.x:.5)*width-w/2,0,Math.max(0,width-w));
  const y=bounded((Number.isFinite(item.timeline.y)?item.timeline.y:.5)*height-h/2,0,Math.max(0,height-h));
  return { x, y, width:w, height:h };
}
export function studioTimelineOverlayFrameKey(overlays: readonly StudioOverlay[], timeMs: number, reducedMotion = false) {
  return overlays.filter(isTimelineImage).filter(item => timelineImageVisible(item,timeMs)).map(item =>
    item.id + (item.motion !== "none" && !reducedMotion ? ':'+Math.floor(timeMs/16) : '')).join('|');
}

/** Paint on the destination clock. The caller supplies the current, retimed cues. */
export function paintStudioOverlays(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  width: number, height: number, cues: readonly OverlayCue[], timeMs: number,
  overlays: readonly StudioOverlay[], reducedMotion = false, timelineTime = timeMs,
) {
  if (!overlays.length || !Number.isFinite(timeMs) || width <= 0 || height <= 0) return;
  const at = timeMs + 1e-6;
  const active = new Map(cues.filter(cue => isTimedOverlayCue(cue) && cue.start! <= at && at < cue.end!).map(cue => [cue.id,cue]));

  const base=Math.min(width,height), margin=base*.04;
  // Fill backgrounds always paint before popup layers, regardless of add order.
  const layers = overlays.filter(item => item.kind === "image" && item.fit === "fill")
    .concat(overlays.filter(item => item.kind !== "image" || item.fit !== "fill"));
  for (const item of layers) {
    const timeline=isTimelineImage(item) ? item.timeline : null;
    const cue=timeline ?? active.get(item.cueId);
    const position=timeline ? timelineTime+1e-6 : at;
    if (!cue || !Number.isFinite(position) || position < cue.start! || position >= cue.end!) continue;
    const duration=cue.end!-cue.start!;
    const intro=Math.max(1,Math.min(210,duration*.28));
    const p=bounded((position-cue.start!)/intro,0,1);
    const outro=bounded((cue.end!-position)/intro,0,1);
    const staticMotion=reducedMotion || item.motion === "none";
    const alpha=staticMotion ? 1 : item.motion === "fade" ? Math.min(p,outro) : Math.min(1,p*2.5);
    const scale=!staticMotion && item.motion === "pop" ? .65+.35*(1-(1-p)**3) : 1;
    ctx.save();
    try {
      ctx.globalAlpha *= alpha * bounded(Number.isFinite(item.opacity) ? item.opacity! : 100, 0, 100) / 100;
      const rotation = bounded(Number.isFinite(item.rotation) ? item.rotation! : 0, -180, 180) * Math.PI / 180;
      if (item.kind === "image" && item.fit === "fill") {
        const iw=item.raster.width; const ih=item.raster.height;
        if (!iw || !ih) continue;
        const zoom=Math.max(width/iw,height/ih);
        const cropWidth=width/zoom; const cropHeight=height/zoom;
        ctx.imageSmoothingQuality="high";
        ctx.drawImage(item.raster,(iw-cropWidth)/2,(ih-cropHeight)/2,cropWidth,cropHeight,0,0,width,height);
        continue;
      }
      if (isTimelineImage(item)) {
        const box=timelineImageRect(item,width,height,scale);
        ctx.imageSmoothingQuality="high";
        if (rotation) {
          ctx.translate(box.x+box.width/2,box.y+box.height/2);
          ctx.rotate(rotation);
          ctx.drawImage(item.raster,-box.width/2,-box.height/2,box.width,box.height);
        } else ctx.drawImage(item.raster,box.x,box.y,box.width,box.height);
        continue;
      }
      const [x,y]=placement(item.placement);
      const edge=base*bounded(Number.isFinite(item.size)?item.size:28,10,90)/100*scale;
      if (item.kind === "image") {
        const iw=item.raster.width; const ih=item.raster.height;
        if (!iw || !ih) continue;
        const ratios: Record<string,number> = { "9:16":9/16, "1:1":1, "4:5":4/5, "16:9":16/9 };
        const ratio=ratios[item.pipAspect ?? ""] ?? iw/ih;
        const dw=ratio>=1?edge:edge*ratio, dh=ratio>=1?edge/ratio:edge;
        const dx=margin+(width-2*margin-dw)*x, dy=margin+(height-2*margin-dh)*y;
        const cropW=Math.min(iw,ih*ratio), cropH=cropW/ratio;
        ctx.imageSmoothingQuality="high";
        // Rotate about the PiP centre; a fill image is never rotated, as
        // turning it would expose the frame corners.
        ctx.translate(dx+dw/2,dy+dh/2);
        if (rotation) ctx.rotate(rotation);
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") ctx.roundRect(-dw/2,-dh/2,dw,dh,Math.min(dw,dh)*.08); else ctx.rect(-dw/2,-dh/2,dw,dh);
        ctx.clip();
        ctx.drawImage(item.raster,(iw-cropW)/2,(ih-cropH)/2,cropW,cropH,-dw/2,-dh/2,dw,dh);
        ctx.strokeStyle="rgba(255,255,255,.9)"; ctx.lineWidth=Math.max(2,base*.004); ctx.stroke();
      } else if (item.text) {
        ctx.font=`${edge*.82}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", emoji, sans-serif`;
        ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.direction="ltr"; ctx.fillStyle="#fff";
        ctx.translate(margin+edge*.5+(width-2*margin-edge)*x,margin+edge*.5+(height-2*margin-edge)*y);
        if (rotation) ctx.rotate(rotation);
        ctx.fillText(item.text,0,0,edge);
      }
    } finally { ctx.restore(); }
  }
}
