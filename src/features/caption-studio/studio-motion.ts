// Pure frame math for caption entrance animations. All effects settle to the
// same position/size at completion; no cue timing or source media is modified.
export const STUDIO_ANIMATIONS = [
  ["none", "None"], ["fade", "Fade in"], ["pop", "Soft pop"], ["rise", "Rise and fade"],
  ["slide-left", "Slide from left"], ["slide-right", "Slide from right"],
  ["drop", "Drop in"], ["zoom-in", "Zoom in"], ["zoom-out", "Zoom out"],
  ["bounce", "Gentle bounce"], ["swing", "Light swing"], ["blur", "Focus in"],
  ["glide", "Glide"], ["punch", "Punch"], ["settle", "Settle"], ["tilt", "Tilt in"],
  ["glitch", "Digital glitch"], ["rgb-split", "Color split"], ["typewriter", "Typewriter wipe"],
  ["elastic", "Elastic pop"], ["whip-left", "Whip from left"], ["whip-right", "Whip from right"],
  ["snap", "Snap zoom"], ["jitter", "Micro jitter"],
] as const;
export type StudioAnimation = (typeof STUDIO_ANIMATIONS)[number][0];
/** Keep stored effect IDs stable and group the picker by what the viewer sees. */
export const STUDIO_ANIMATION_GROUPS = [
  { label: "Subtle", ids: ["fade", "rise", "glide", "blur", "settle"] },
  { label: "Scale and bounce", ids: ["pop", "zoom-in", "zoom-out", "bounce", "punch", "elastic", "snap"] },
  { label: "Direction and rotation", ids: ["slide-left", "slide-right", "drop", "swing", "tilt", "whip-left", "whip-right"] },
  { label: "Stylized", ids: ["typewriter", "rgb-split", "glitch", "jitter"] },
] as const satisfies readonly { label: string; ids: readonly StudioAnimation[] }[];
export type StudioMotionFrame = {
  opacity: number; scale: number; x: number; y: number;
  rotation: number; blur: number;
};
const IDENTITY: StudioMotionFrame = { opacity: 1, scale: 1, x: 0, y: 0, rotation: 0, blur: 0 };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function studioMotionFrame(animation: StudioAnimation, elapsedMs: number, durationMs: number, reducedMotion: boolean): StudioMotionFrame {
  if (reducedMotion || animation === "none" || !Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) return { ...IDENTITY };
  const t = clamp(elapsedMs / durationMs);
  if (t >= 1) return { ...IDENTITY };
  const out = 1 - (1 - t) ** 3, remaining = 1 - out;
  const smooth = t * t * (3 - 2 * t);
  const sin = Math.sin(Math.PI * t), degree = Math.PI / 180;
  const backOut = 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
  switch (animation) {
    case "fade": return { ...IDENTITY, opacity: smooth };
    case "pop": return { ...IDENTITY, scale: .89 + .11 * backOut };
    case "rise": return { ...IDENTITY, y: .58 * remaining, opacity: .38 + .62 * out };
    case "slide-left": return { ...IDENTITY, x: -1.32 * remaining, opacity: .50 + .50 * out };
    case "slide-right": return { ...IDENTITY, x: 1.32 * remaining, opacity: .50 + .50 * out };
    case "drop": return { ...IDENTITY, y: -.88 * (1 - backOut), opacity: .58 + .42 * out };
    case "zoom-in": return { ...IDENTITY, scale: .78 + .22 * out, opacity: .56 + .44 * out };
    case "zoom-out": return { ...IDENTITY, scale: 1.19 - .19 * out, opacity: .52 + .48 * out };
    case "bounce": return { ...IDENTITY, y: .68 * remaining - .18 * Math.abs(Math.sin(2.6 * Math.PI * t)) * (1 - t) ** 2, opacity: .86 + .14 * out };
    case "swing": return { ...IDENTITY, rotation: -6.5 * degree * Math.cos(2.5 * Math.PI * t) * (1 - t) ** 2 };
    case "blur": return { ...IDENTITY, blur: .12 * remaining, opacity: .46 + .54 * out };
    case "glide": return { ...IDENTITY, x: -.54 * remaining, y: .27 * remaining, opacity: .54 + .46 * out };
    case "punch": return { ...IDENTITY, scale: .81 + .19 * out + .16 * sin * (1 - t) ** 2 };
    case "settle": return { ...IDENTITY, y: -.50 * (1 - backOut), rotation: 4 * degree * remaining };
    case "tilt": return { ...IDENTITY, x: -.32 * remaining, rotation: -7 * degree * remaining, opacity: .68 + .32 * out };
    case "glitch": {
      // Three small spatial jumps, never full-frame flashing.
      const jump = t < .18 ? 1 : t < .36 ? -1 : t < .52 ? 1 : 0;
      return { ...IDENTITY, x: jump * .16 * (1 - t), opacity: .75 + .25 * t };
    }
    case "rgb-split": return { ...IDENTITY, scale: .96 + .04 * out, opacity: .8 + .2 * t };
    case "typewriter": return { ...IDENTITY };
    case "elastic": return { ...IDENTITY, scale: .73 + .27 * out + .16 * Math.sin(Math.PI * 3 * t) * (1 - t) ** 2 };
    case "whip-left": return { ...IDENTITY, x: -2.2 * remaining, opacity: .45 + .55 * out, blur: .06 * remaining };
    case "whip-right": return { ...IDENTITY, x: 2.2 * remaining, opacity: .45 + .55 * out, blur: .06 * remaining };
    case "snap": return { ...IDENTITY, scale: .68 + .32 * (1 - (1 - Math.min(1, t * 2.9)) ** 3), opacity: Math.min(1, .56 + t * 2.8) };
    case "jitter": return { ...IDENTITY, x: Math.sin(t * 19) * .11 * (1-t), rotation: Math.sin(t * 11) * degree * 1.7 * (1-t) };
    default: return { ...IDENTITY };
  }
}
