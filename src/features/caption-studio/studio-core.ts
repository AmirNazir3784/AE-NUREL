import {
  editorExportErrors,
  type EditorDocument,
} from "../../lib/subtitle-editor.ts";
import { plainCaption } from "../../lib/subtitle-conversion.ts";
import { wrapCaption } from "../../lib/subtitle-video.ts";
import { studioWordSpans, type StudioAlignment } from "./studio-alignment.ts";
import { restoreDialoguePunctuation } from "../local-asr/caption-segmentation.ts";
import {
  measureStudioTextRange,
  drawStudioHighlightedLine,
  drawStudioWordBackground,
  type StudioRangeMeasurer,
} from "./studio-text-ranges.ts";
import {
  STUDIO_ANIMATIONS,
  studioMotionFrame,
  type StudioAnimation,
} from "./studio-motion.ts";

import { STUDIO_LIMITS } from "./studio-limits.ts";
export { STUDIO_LIMITS, validateStudioFile } from "./studio-limits.ts";
// Five editorial families use local WOFF2 assets, and Inter/Sora come from
// the site fonts. System fonts keep portable serif, sans and mono fallbacks.
export const STUDIO_FONTS = [
  "Inter",
  "Sora",
  "Arial",
  "Georgia",
  "Times New Roman",
  "Verdana",
  "Courier New",
  "Trebuchet MS",
  "Segoe UI",
  "Tahoma",
  "Impact",
  "Arial Black",
  "Palatino Linotype",
  "Cambria",
  "Consolas",
  "Franklin Gothic Medium",
  "Anton",
  "Bebas Neue",
  "Barlow Condensed",
  "Bangers",
  "Luckiest Guy",
  "Shrikhand",
  "Oswald",
  "Playfair Display",
  "DM Sans",
  "Montserrat",
  "Poppins",
  "Rubik",
  "Cinzel",
  "Cormorant Garamond",
  "Rajdhani",
  "Plus Jakarta Sans",
  "Caveat",
  "Geist Mono",
] as const;
export type StudioStyle = {
  preset: string;
  /** Preset this style started from; survives edits that mark it Custom. */
  basePreset?: string;
  font: (typeof STUDIO_FONTS)[number];
  /** Font supplied by the selected preset, shown as Template in the picker. */
  templateFont?: (typeof STUDIO_FONTS)[number];
  fontFromTemplate?: boolean;
  size: number;
  sizeAuto?: boolean;
  weight: number;
  color: string;
  opacity: number;
  highlight: string;
  background: boolean;
  backgroundOpacity: number;
  paddingX: number;
  paddingY: number;
  radius: number;
  outline: number;
  outlineColor: string;
  shadow: boolean;
  shadowColor: string;
  shadowOpacity: number;
  shadowBlur: number;
  shadowX: number;
  shadowY: number;
  position: "top" | "middle" | "bottom" | "custom";
  x: number;
  y: number;
  rotation: number;
  align: "left" | "center" | "right";
  maxWidth: number;
  maxLines: number;
  lineHeight: number;
  letterSpacing: number;
  wordSpacing: number;
  fit: boolean;
  textCase: "original" | "upper" | "lower";
  animation: StudioAnimation;
  motionDuration: number;
  wordHighlight: boolean;
  wordColor: string;
  wordBackground: boolean;
  wordBackgroundColor: string;
  wordBackgroundOpacity: number;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  templateColor: string;
  gradient: boolean;
  gradientColor: string;
  entranceBlur: number;
  wordsPerCaption: 0 | 1 | 2 | 3 | 4 | 5 | 8;
  /** 0 = Auto (fit to caption width); otherwise wrap after this many words. */
  wordsPerLine: 0 | 1 | 2 | 3 | 4;
  hoverDrift: boolean;
  emojis: boolean;
  randomHighlights: boolean;
  /** True only when the user picked Words per caption themselves. */
  wordsPerCaptionUserSet?: boolean;
  removePunctuation: boolean;
  removeFillerWords: boolean;
  closeGaps: boolean;
};
const baseStyle: StudioStyle = {
  preset: "Podcast Pill",
  basePreset: "Podcast Pill",
  font: "Inter",
  templateFont: "Inter",
  fontFromTemplate: true,
  size: 4.8,
  sizeAuto: true,
  weight: 600,
  color: "#ffffff",
  opacity: 1,
  highlight: "#187e70",
  background: false,
  backgroundOpacity: 0.95,
  paddingX: 40,
  paddingY: 10,
  radius: 18,
  outline: 0,
  outlineColor: "#101716",
  shadow: true,
  shadowColor: "#000000",
  shadowOpacity: 0.7,
  shadowBlur: 14,
  shadowX: 0,
  shadowY: 4,
  position: "bottom",
  x: 50,
  y: 84,
  rotation: 0,
  align: "center",
  maxWidth: 86,
  maxLines: 2,
  lineHeight: 1.3,
  letterSpacing: 0,
  wordSpacing: 0,
  fit: true,
  textCase: "original",
  animation: "none",
  motionDuration: 180,
  wordHighlight: false,
  wordColor: "#ffae58",
  wordBackground: false,
  wordBackgroundColor: "#243f36",
  wordBackgroundOpacity: 0.9,
  italic: false,
  underline: false,
  strikethrough: false,
  templateColor: "#187e70",
  gradient: false,
  gradientColor: "#7c3aed",
  entranceBlur: 0,
  wordsPerCaption: 0,
  wordsPerCaptionUserSet: false,
  wordsPerLine: 0,
  hoverDrift: false,
  emojis: false,
  randomHighlights: false,
  removePunctuation: false,
  removeFillerWords: false,
  closeGaps: false,
};
function preset(name: string, changes: Partial<StudioStyle> = {}): StudioStyle {
  return {
    ...baseStyle,
    preset: name,
    basePreset: name,
    ...changes,
    templateFont: changes.font ?? baseStyle.font,
    fontFromTemplate: true,
  };
}
export const STUDIO_PRESETS: readonly StudioStyle[] = [
  // Only Faisal's reference-board presets (2026-12-24): 16 signature,
  // 16 platform-native (incl. Vol. 2 variants), Vol. 5 and Vol. 6 = 40.
  // Preview and MP4 export share
  // paintStudioCaptions, so these values are the exported look too.
  // Reference cards 2026-12-24: Spotlight (POPULAR), Word Fill (VIBRANT),
  // Read Along (NEW) — video-preview cards with name + badge.
  preset("Modern SaaS Glass", { font:"Inter", weight:700, size:5.7, color:"#ffffff", background:true, highlight:"#111827", backgroundOpacity:.58, radius:42, paddingX:58, paddingY:34, shadow:true, shadowOpacity:.45, shadowBlur:24, shadowY:7, lineHeight:1.22, templateColor:"#2f7bff", wordHighlight:true, wordColor:"#3b82f6", wordsPerCaption:5, animation:"rise", motionDuration:340, y:79, maxWidth:84 }),
  preset("Podcast Pill", { font:"Inter", weight:800, size:6.1, color:"#ffffff", shadow:true, shadowOpacity:.8, shadowBlur:16, shadowY:5, lineHeight:1.2, templateColor:"#ffe600", wordHighlight:true, wordColor:"#111111", wordBackground:true, wordBackgroundColor:"#ffe600", wordBackgroundOpacity:1, wordsPerCaption:5, animation:"pop", motionDuration:280, y:79, maxWidth:84 }),
  preset("Kinetic Hook", { font:"Montserrat", weight:900, size:7.8, color:"#ffffff", textCase:"upper", outline:0, shadow:true, shadowOpacity:.65, shadowBlur:14, shadowY:5, lineHeight:1.04, templateColor:"#ff4d00", wordHighlight:true, wordColor:"#ff4d00", wordsPerCaption:3, animation:"punch", motionDuration:240, y:74, maxWidth:82 }),
  preset("Snapchat", { font:"Inter", weight:600, size:5.5, color:"#ffffff", background:true, highlight:"#000000", backgroundOpacity:.72, radius:5, paddingX:52, paddingY:28, shadow:false, lineHeight:1.25, templateColor:"#ffffff", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:8, animation:"fade", motionDuration:320, y:80, maxWidth:86 }),
  preset("Spotlight", { font:"Poppins", weight:800, size:6.4, color:"#ffffff", outline:6, outlineColor:"#000000", shadow:true, shadowOpacity:.55, shadowBlur:10, shadowY:4, lineHeight:1.15, templateColor:"#00e5ff", wordHighlight:true, wordColor:"#00e5ff", wordsPerCaption:5, animation:"pop", motionDuration:280, y:79, maxWidth:86 }),
  preset("Word Fill", { font:"Montserrat", weight:900, size:6.6, color:"#ffffff", textCase:"upper", outline:5, outlineColor:"#111111", shadow:true, shadowOpacity:.5, shadowBlur:12, shadowY:4, lineHeight:1.12, templateColor:"#ff2e88", gradient:true, gradientColor:"#ff8a00", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#ff2e88", wordBackgroundOpacity:1, wordsPerCaption:3, animation:"punch", motionDuration:250, y:78, maxWidth:86 }),
  preset("Read Along", { font:"Inter", weight:700, size:5.8, color:"#ffffff", background:true, highlight:"#111827", backgroundOpacity:.72, radius:30, paddingX:50, paddingY:30, shadow:true, shadowOpacity:.45, shadowBlur:18, shadowY:6, lineHeight:1.25, templateColor:"#22c55e", wordHighlight:true, wordColor:"#4ade80", wordsPerCaption:8, animation:"fade", motionDuration:400, y:80, maxWidth:84 }),
  preset("Luxury Editorial", { font:"Inter", weight:400, size:5.6, color:"#ffffff", shadow:true, shadowOpacity:.75, shadowBlur:22, shadowY:5, lineHeight:1.22, templateColor:"#e8dcc3", wordHighlight:true, wordColor:"#f3e5c3", wordsPerCaption:5, animation:"fade", motionDuration:500, y:79, maxWidth:82 }),
  preset("Hormozi Neon", { font:"Montserrat", weight:900, size:7.1, color:"#ffffff", textCase:"upper", outline:0, shadow:true, shadowColor:"#000000", shadowOpacity:.55, shadowBlur:20, shadowY:4, lineHeight:1.08, templateColor:"#00ff66", wordHighlight:true, wordColor:"#00ff66", wordsPerCaption:5, animation:"punch", motionDuration:250, y:78, maxWidth:86 }),
  preset("Documentary Cinema", { font:"Playfair Display", weight:600, size:5.7, color:"#fff8ec", textCase:"upper", letterSpacing:3, shadow:true, shadowOpacity:.9, shadowBlur:20, shadowY:5, lineHeight:1.28, templateColor:"#d6b25e", wordHighlight:true, wordColor:"#e7c873", wordsPerCaption:5, animation:"fade", motionDuration:600, y:80, maxWidth:84 }),
  preset("Creator Handwritten", { font:"Caveat", weight:700, size:6, color:"#ffffff", shadow:true, shadowOpacity:.8, shadowBlur:16, shadowY:5, rotation:-1, lineHeight:1.18, templateColor:"#8b5cf6", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#7c3aed", wordBackgroundOpacity:1, wordsPerCaption:5, animation:"settle", motionDuration:340, y:79, maxWidth:84 }),
  preset("Minimal Cyber", { font:"Geist Mono", weight:700, size:5.6, color:"#ffffff", textCase:"upper", letterSpacing:2, shadow:true, shadowColor:"#0891b2", shadowOpacity:.7, shadowBlur:18, shadowY:3, lineHeight:1.25, templateColor:"#22d3ee", wordHighlight:true, wordColor:"#67e8f9", wordBackground:true, wordBackgroundColor:"#164e63", wordBackgroundOpacity:.92, wordsPerCaption:5, animation:"snap", motionDuration:300, y:79, maxWidth:84 }),
  preset("Retro VHS", { font:"Montserrat", weight:900, size:6.8, color:"#ffe600", textCase:"upper", outline:0, shadow:true, shadowColor:"#000000", shadowOpacity:.75, shadowBlur:14, shadowY:5, lineHeight:1.1, templateColor:"#00e676", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:5, animation:"snap", motionDuration:300, y:79, maxWidth:84 }),
  preset("Breaking News", { font:"Oswald", weight:700, size:6, color:"#111827", textCase:"upper", background:true, highlight:"#ffffff", backgroundOpacity:1, radius:5, paddingX:48, paddingY:26, shadow:true, shadowOpacity:.5, shadowBlur:14, shadowY:5, lineHeight:1.15, templateColor:"#dc2626", wordHighlight:true, wordColor:"#dc2626", wordsPerCaption:5, animation:"whip-left", motionDuration:300, y:80, maxWidth:86 }),
  preset("3D Comic Pop", { font:"Anton", weight:400, italic:true, size:7.4, color:"#ffffff", textCase:"upper", outline:5, outlineColor:"#111111", shadow:true, shadowColor:"#ec4899", shadowOpacity:1, shadowBlur:0, shadowX:6, shadowY:6, rotation:-2, lineHeight:1.05, templateColor:"#ec4899", wordHighlight:true, wordColor:"#f9a8d4", wordsPerCaption:3, animation:"elastic", motionDuration:380, y:77, maxWidth:84 }),
  preset("Karaoke Gradient", { font:"Poppins", weight:800, size:6.2, color:"#ffffff", gradient:true, templateColor:"#ff7a00", gradientColor:"#ec4899", shadow:true, shadowOpacity:.8, shadowBlur:18, shadowY:5, lineHeight:1.18, wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:5, animation:"pop", motionDuration:300, y:79, maxWidth:84 }),
  preset("Apple Notes", { font:"Inter", weight:500, size:5.6, color:"#111827", align:"left", background:true, highlight:"#ffffff", backgroundOpacity:1, radius:36, paddingX:56, paddingY:34, shadow:true, shadowOpacity:.42, shadowBlur:20, shadowY:7, lineHeight:1.25, templateColor:"#fbbf24", wordHighlight:true, wordColor:"#d97706", wordsPerCaption:8, animation:"rise", motionDuration:340, y:79, maxWidth:82 }),
  preset("Luxury Gold Serif", { font:"Playfair Display", weight:700, size:6.2, color:"#e8c877", textCase:"upper", letterSpacing:2, shadow:true, shadowOpacity:.85, shadowBlur:20, shadowY:5, lineHeight:1.2, templateColor:"#d4af37", wordHighlight:true, wordColor:"#fff0b3", wordsPerCaption:5, animation:"fade", motionDuration:600, y:79, maxWidth:84 }),
  preset("Sticker Cutout", { font:"Montserrat", weight:900, size:7, color:"#111827", textCase:"upper", outline:13, outlineColor:"#ffffff", shadow:true, shadowOpacity:.55, shadowBlur:16, shadowY:7, rotation:-2, lineHeight:1.08, templateColor:"#2563eb", wordHighlight:true, wordColor:"#2563eb", wordsPerCaption:3, animation:"elastic", motionDuration:380, y:78, maxWidth:84 }),
  preset("Subtle Lyric", { font:"Inter", weight:600, size:5.4, color:"#ffffff", shadow:true, shadowOpacity:.7, shadowBlur:18, shadowY:4, lineHeight:1.3, templateColor:"#cbd5e1", wordHighlight:true, wordColor:"#cbd5e1", wordsPerCaption:8, animation:"fade", motionDuration:500, y:80, maxWidth:82 }),
  // Platform-native systems.
  preset("TikTok", { font:"Rubik", weight:800, size:6, color:"#111827", background:true, highlight:"#ffffff", backgroundOpacity:1, radius:28, paddingX:52, paddingY:30, shadow:true, shadowOpacity:.45, shadowBlur:16, shadowY:6, lineHeight:1.2, templateColor:"#111827", wordHighlight:true, wordColor:"#111827", wordsPerCaption:5, animation:"pop", motionDuration:280, y:79, maxWidth:84 }),
  preset("Instagram Reels", { font:"Inter", weight:700, size:6, color:"#ffffff", shadow:true, shadowOpacity:.8, shadowBlur:18, shadowY:5, lineHeight:1.22, templateColor:"#8b5cf6", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#7c3aed", wordBackgroundOpacity:1, wordsPerCaption:5, animation:"rise", motionDuration:320, y:79, maxWidth:84 }),
  preset("YouTube Shorts", { font:"Montserrat", weight:900, size:6.8, color:"#ffffff", textCase:"upper", outline:0, shadow:true, shadowOpacity:.85, shadowBlur:12, shadowY:5, lineHeight:1.1, templateColor:"#ffe600", wordHighlight:true, wordColor:"#ffe600", wordsPerCaption:5, animation:"punch", motionDuration:260, y:78, maxWidth:84 }),
  preset("Facebook Reels", { font:"Inter", weight:700, size:5.8, color:"#ffffff", background:true, highlight:"#0b1f3a", backgroundOpacity:.96, radius:6, paddingX:56, paddingY:30, shadow:true, shadowOpacity:.5, shadowBlur:16, shadowY:6, lineHeight:1.22, templateColor:"#ffd60a", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:8, animation:"rise", motionDuration:320, y:80, maxWidth:88 }),
  preset("LinkedIn", { font:"Inter", weight:700, size:5.7, color:"#ffffff", background:true, highlight:"#0a2540", backgroundOpacity:.98, radius:8, paddingX:56, paddingY:32, shadow:true, shadowOpacity:.5, shadowBlur:16, shadowY:6, align:"left", lineHeight:1.25, templateColor:"#0a66c2", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:8, animation:"rise", motionDuration:340, y:80, maxWidth:84 }),
  preset("X", { font:"Inter", weight:800, size:6, color:"#ffffff", shadow:true, shadowOpacity:.85, shadowBlur:18, shadowY:5, lineHeight:1.22, templateColor:"#1d9bf0", wordHighlight:true, wordColor:"#1d9bf0", wordsPerCaption:5, animation:"snap", motionDuration:280, y:79, maxWidth:84 }),
  preset("Pinterest", { font:"Playfair Display", weight:600, italic:true, size:6.2, color:"#fff8ec", shadow:true, shadowOpacity:.85, shadowBlur:20, shadowY:5, lineHeight:1.2, templateColor:"#e60023", wordHighlight:true, wordColor:"#f3d27a", wordsPerCaption:5, animation:"fade", motionDuration:550, y:79, maxWidth:82 }),
  preset("YouTube Long-form", { font:"Inter", weight:600, size:4.9, color:"#ffffff", background:true, highlight:"#000000", backgroundOpacity:.78, radius:8, paddingX:44, paddingY:22, shadow:false, lineHeight:1.3, templateColor:"#ff0033", wordHighlight:true, wordColor:"#ffe600", wordsPerCaption:8, animation:"fade", motionDuration:300, y:86, maxWidth:88 }),
  preset("Spotify Podcast", { font:"Inter", weight:700, size:5.5, color:"#ffffff", shadow:true, shadowOpacity:.8, shadowBlur:18, shadowY:5, align:"left", lineHeight:1.28, templateColor:"#1db954", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:8, animation:"fade", motionDuration:420, y:80, maxWidth:84 }),
  preset("Threads", { font:"Inter", weight:600, size:5.5, color:"#ffffff", background:true, highlight:"#111111", backgroundOpacity:.68, radius:42, paddingX:54, paddingY:30, shadow:true, shadowOpacity:.45, shadowBlur:18, shadowY:6, lineHeight:1.28, templateColor:"#ffffff", wordHighlight:true, wordColor:"#d6d6d6", wordsPerCaption:8, animation:"fade", motionDuration:420, y:80, maxWidth:82 }),
  preset("WhatsApp Status", { font:"Inter", weight:600, size:5.5, color:"#ffffff", background:true, highlight:"#0b2e2a", backgroundOpacity:.96, radius:5, paddingX:54, paddingY:30, shadow:true, shadowOpacity:.5, shadowBlur:16, shadowY:6, lineHeight:1.28, templateColor:"#25d366", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:8, animation:"rise", motionDuration:320, y:80, maxWidth:86 }),
  // Vol. 5.
  preset("TikTok Proxima", { font:"Rubik", weight:800, size:6, color:"#ffffff", shadow:true, shadowOpacity:.85, shadowBlur:18, shadowY:5, lineHeight:1.2, templateColor:"#22d3ee", wordHighlight:true, wordColor:"#22d3ee", wordsPerCaption:5, animation:"pop", motionDuration:280, y:79, maxWidth:84 }),
  preset("Instagram Serif", { font:"Playfair Display", weight:600, italic:true, size:6, color:"#fff6e5", shadow:true, shadowOpacity:.85, shadowBlur:20, shadowY:5, lineHeight:1.22, templateColor:"#f3d27a", wordHighlight:true, wordColor:"#f3d27a", wordsPerCaption:5, animation:"fade", motionDuration:500, y:79, maxWidth:82 }),
  preset("YouTube Poppins", { font:"Poppins", weight:800, size:6, color:"#ffffff", shadow:true, shadowOpacity:.85, shadowBlur:18, shadowY:5, lineHeight:1.2, templateColor:"#ff0033", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#ff0033", wordBackgroundOpacity:1, wordsPerCaption:5, animation:"pop", motionDuration:280, y:79, maxWidth:84 }),
  preset("Facebook Jakarta", { font:"Plus Jakarta Sans", weight:700, size:5.8, color:"#ffffff", background:true, highlight:"#0f2748", backgroundOpacity:.92, radius:22, paddingX:54, paddingY:32, shadow:true, shadowOpacity:.5, shadowBlur:18, shadowY:6, align:"left", lineHeight:1.24, templateColor:"#1877f2", wordHighlight:true, wordColor:"#ffffff", wordsPerCaption:8, animation:"rise", motionDuration:320, y:80, maxWidth:84 }),
  preset("Podcast Clip", { font:"Poppins", weight:700, size:6, color:"#ffffff", shadow:true, shadowOpacity:.8, shadowBlur:18, shadowY:5, lineHeight:1.22, templateColor:"#8b5cf6", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#7c3aed", wordBackgroundOpacity:1, wordsPerCaption:5, animation:"pop", motionDuration:300, y:79, maxWidth:84 }),
  preset("Documentary Cinzel", { font:"Cinzel", weight:700, size:5.8, color:"#fff8ec", textCase:"upper", letterSpacing:4, shadow:true, shadowOpacity:.9, shadowBlur:22, shadowY:5, lineHeight:1.3, templateColor:"#c9a86a", wordHighlight:true, wordColor:"#e7c873", wordsPerCaption:5, animation:"fade", motionDuration:650, y:80, maxWidth:84 }),
  preset("Finance B2B", { font:"Geist Mono", background:true, highlight:"#0b1f3a", backgroundOpacity:.92, radius:22, paddingX:52, paddingY:30, weight:700, size:5.5, color:"#ffffff", textCase:"upper", letterSpacing:2, shadow:true, shadowColor:"#0f766e", shadowOpacity:.65, shadowBlur:16, shadowY:3, lineHeight:1.28, templateColor:"#2dd4bf", wordHighlight:true, wordColor:"#2dd4bf", wordBackground:false, wordsPerCaption:5, animation:"snap", motionDuration:300, y:79, maxWidth:84 }),
  preset("Fitness Hype", { font:"Anton", weight:400, size:7.8, color:"#ffffff", textCase:"upper", outline:0, shadow:true, shadowOpacity:.85, shadowBlur:12, shadowY:6, lineHeight:1.05, templateColor:"#a3e635", wordHighlight:true, wordColor:"#a3e635", wordsPerCaption:3, animation:"punch", motionDuration:240, y:76, maxWidth:84 }),
  // Vol. 6.
  preset("Real Estate", { font:"Cormorant Garamond", weight:600, size:6, color:"#f5e9d3", letterSpacing:1, shadow:true, shadowOpacity:.85, shadowBlur:20, shadowY:5, lineHeight:1.22, templateColor:"#c9a86a", wordHighlight:true, wordColor:"#e7c873", wordsPerCaption:5, animation:"fade", motionDuration:600, y:79, maxWidth:84 }),
  preset("E-commerce UGC", { font:"Rubik", weight:800, size:6, color:"#ffffff", shadow:true, shadowOpacity:.8, shadowBlur:16, shadowY:5, lineHeight:1.2, templateColor:"#ffe600", wordHighlight:true, wordColor:"#111111", wordBackground:true, wordBackgroundColor:"#ffe600", wordBackgroundOpacity:1, wordsPerCaption:5, animation:"pop", motionDuration:280, y:79, maxWidth:84 }),
  preset("Gaming", { font:"Rajdhani", weight:700, size:6.4, color:"#ecfeff", textCase:"upper", letterSpacing:2, background:true, highlight:"#082f49", backgroundOpacity:.72, radius:5, paddingX:52, paddingY:28, shadow:true, shadowColor:"#06b6d4", shadowOpacity:.9, shadowBlur:26, shadowY:0, lineHeight:1.15, templateColor:"#22d3ee", wordHighlight:true, wordColor:"#67e8f9", wordsPerCaption:5, animation:"snap", motionDuration:280, y:79, maxWidth:84 }),
  preset("Coaching", { font:"Plus Jakarta Sans", weight:700, size:5.8, color:"#ffffff", background:true, highlight:"#0f2a52", backgroundOpacity:.58, radius:42, paddingX:58, paddingY:34, shadow:true, shadowOpacity:.45, shadowBlur:24, shadowY:7, lineHeight:1.24, templateColor:"#3b82f6", wordHighlight:true, wordColor:"#60a5fa", wordsPerCaption:5, animation:"rise", motionDuration:360, y:79, maxWidth:84 }),
];
export function studioPlacement(
  style: StudioStyle,
  position: StudioStyle["position"],
): StudioStyle {
  if (position === "custom") return { ...style, position };
  return {
    ...style,
    position,
    y: { top: 18, middle: 50, bottom: 84 }[position],
  };
}
export function validateStudioStyle(style: StudioStyle) {
  if (
    !style ||
    typeof style.preset !== "string" ||
    style.preset.length > 40 ||
    (style.basePreset !== undefined &&
      (typeof style.basePreset !== "string" || style.basePreset.length > 40)) ||
    (style.wordsPerCaptionUserSet !== undefined &&
      typeof style.wordsPerCaptionUserSet !== "boolean") ||
    !["top", "middle", "bottom", "custom"].includes(style.position) ||
    [
      style.background,
      style.shadow,
      style.fit,
      style.wordHighlight,
      style.wordBackground,
      style.italic,
      style.underline,
      style.strikethrough,
      style.gradient,
      style.removePunctuation,
      style.removeFillerWords,
      style.closeGaps,
      style.hoverDrift,
      style.emojis,
      style.randomHighlights,
      style.fontFromTemplate ?? true,
      style.sizeAuto ?? true,
    ].some((value) => typeof value !== "boolean")
  )
    throw new Error("This caption style is not valid.");
  if (
    !STUDIO_FONTS.includes(style.font) ||
    (style.templateFont !== undefined && !STUDIO_FONTS.includes(style.templateFont)) ||
    !["left", "center", "right"].includes(style.align) ||
    !STUDIO_ANIMATIONS.some(([value]) => value === style.animation) ||
    !["original", "upper", "lower"].includes(style.textCase)
  )
    throw new Error("Choose supported caption style settings.");
  for (const color of [
    style.color,
    style.highlight,
    style.outlineColor,
    style.shadowColor,
    style.wordColor,
    style.wordBackgroundColor,
    style.templateColor,
    style.gradientColor,
  ])
    if (!/^#[\da-f]{6}$/i.test(color))
      throw new Error("Use a valid caption color.");
  const ranges: [number, number, number][] = [
    [style.size, 1.5, 12],
    [style.weight, 100, 900],
    [style.wordBackgroundOpacity, 0, 1],
    [style.opacity, 0.1, 1],
    [style.backgroundOpacity, 0.05, 1],
    [style.paddingX, 0, 100],
    [style.paddingY, 0, 100],
    [style.radius, 0, 100],
    [style.outline, 0, 20],
    [style.shadowOpacity, 0, 1],
    [style.shadowBlur, 0, 100],
    [style.shadowX, -50, 50],
    [style.shadowY, -50, 50],
    [style.x, 0, 100],
    [style.y, 0, 100],
    [style.rotation, -30, 30],
    [style.maxWidth, 40, 94],
    [style.maxLines, 1, 4],
    [style.lineHeight, 1, 1.8],
    [style.letterSpacing, -2, 12],
    [style.wordSpacing, -2, 20],
    [style.motionDuration, 80, 1000],
    [style.entranceBlur, 0, 100],
  ];
  if (
    ranges.some(
      ([value, min, max]) =>
        !Number.isFinite(value) || value < min || value > max,
    ) ||
    !Number.isInteger(style.maxLines) ||
    ![0, 1, 2, 3, 4, 5, 8].includes(style.wordsPerCaption) ||
    ![0, 1, 2, 3, 4].includes(style.wordsPerLine)
  )
    throw new Error("A caption style value is outside its supported range.");
}
export function parseStudioStyle(text: string): StudioStyle {
  if (text.length > 32_768)
    throw new Error("Choose a style file smaller than 32 KiB.");
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This is not a valid caption style file.");
  }
  if (
    !parsed ||
    parsed.version !== 1 ||
    !parsed.style ||
    typeof parsed.style !== "object"
  )
    throw new Error("Choose an AENural caption style file.");
  const style = Object.fromEntries(
    Object.keys(baseStyle).map((key) => [
      key,
      Object.hasOwn(parsed.style, key)
        ? parsed.style[key]
        : key === "wordHighlight" ||
            key === "wordColor" ||
            key === "wordBackground" ||
            key === "wordBackgroundColor" ||
            key === "wordBackgroundOpacity" ||
            key === "italic" ||
            key === "underline" ||
            key === "strikethrough" ||
            key === "templateColor" ||
            key === "gradient" ||
            key === "gradientColor" ||
            key === "entranceBlur" ||
            key === "wordsPerCaption" ||
            key === "wordsPerCaptionUserSet" ||
            key === "removePunctuation" ||
            key === "removeFillerWords" ||
            key === "closeGaps" ||
            key === "randomHighlights" ||
            key === "emojis" ||
            key === "hoverDrift" ||
            key === "wordsPerLine" ||
            key === "fontFromTemplate" ||
            key === "templateFont" ||
            key === "basePreset" ||
            key === "sizeAuto"
          ? baseStyle[key]
          : undefined,
    ]),
  ) as StudioStyle;
  validateStudioStyle(style);
  return style;
}
export type StudioAudioTrackInfo = {
  index: number;
  label: string;
  language: string;
  channels: number;
  codec: string | null;
  decodable: boolean;
};
export type StudioMedia = {
  width: number;
  height: number;
  duration: number;
  audioTracks: number;
  audioTrackList: StudioAudioTrackInfo[];
  selectedAudioTrack: number;
  videoCodec: string;
  audioCodec: string | null;
};
/** Pure helpers; unit-tested. Primary/main track wins, else first decodable. */
export function chooseDefaultAudioTrack(tracks: readonly { primary?: boolean; decodable: boolean }[]): number {
  const primary = tracks.findIndex((t) => t.primary && t.decodable);
  if (primary >= 0) return primary;
  const first = tracks.findIndex((t) => t.decodable);
  return first >= 0 ? first : 0;
}
export function formatAudioTrackLabel(index: number, name: string | null, language: string, channels: number, codec: string | null): string {
  const lang = language && language !== "und" ? language.toUpperCase() : "";
  const parts = [name?.trim() || `Track ${index + 1}`, lang, channels ? `${channels}ch` : "", codec?.toUpperCase() ?? ""].filter(Boolean);
  return parts.join(" · ");
}
export function validateStudioMedia(media: StudioMedia) {
  if (
    ![media.width, media.height, media.duration].every(Number.isFinite) ||
    media.duration <= 0 ||
    media.width <= 0 ||
    media.height <= 0
  )
    throw new Error("This video has invalid dimensions or duration.");
  if (media.duration > STUDIO_LIMITS.seconds)
    throw new Error("This video is longer than 30 minutes. Choose a video up to 30 minutes.");
  if (
    media.width * media.height > STUDIO_LIMITS.pixels ||
    Math.max(media.width, media.height) > 4096
  )
    throw new Error("Choose a video up to 4K, including portrait video.");
}
export function studioIssues(
  document: EditorDocument,
  duration: number,
  allowEmpty = false,
): string[] {
  const issues: string[] = [];
  if (!allowEmpty && !document.cues.length)
    issues.push("Import captions or add your first caption.");
  if (document.cues.length > STUDIO_LIMITS.cues)
    issues.push("Use 5000 captions or fewer.");
  const errors = editorExportErrors(document, "vtt");
  if (errors.length)
    issues.push(
      `Check text and timing in caption ${errors.slice(0, 5).join(", ")}.`,
    );
  if (
    document.cues.some(
      (cue) => cue.end !== null && cue.end > duration * 1000 + 1,
    )
  )
    issues.push(
      "Some captions end after your video. Adjust their timing before video export.",
    );
  if (document.cues.some((cue) => cue.text.length > 2000))
    issues.push("A caption is too long. Split it before video export.");
  return issues;
}
export function activeStudioCues(document: EditorDocument, time: number) {
  // Seconds-to-milliseconds conversion can put an exact seek a fraction of a
  // nanosecond before its integer cue boundary (e.g. 1.003 * 1000).
  const at = time + 1e-6;
  return document.cues.filter(
    (cue) =>
      cue.start !== null && cue.end !== null && cue.start <= at && at < cue.end,
  );
}
export function studioFilename(name: string, extension: string) {
  const base = name.replace(/\.[^.]+$/, "").replace(/^[. ]+|[. ]+$/g, "") || "video";
  return `${base}-captioned.${extension.replace(/[^a-z0-9]/gi, "") || "srt"}`;
}
// Explicit editor operations only. No words are assigned guessed timestamps:
// the user chooses both the cursor boundary and video playhead for a split.
export function splitStudioCue(
  document: EditorDocument,
  id: string,
  at: number,
  cursor: number,
  newId: string,
): EditorDocument {
  const index = document.cues.findIndex((cue) => cue.id === id),
    cue = document.cues[index];
  if (
    !cue ||
    cue.start === null ||
    cue.end === null ||
    !Number.isFinite(at) ||
    at <= cue.start ||
    at >= cue.end
  )
    throw new Error("Place the playhead inside this caption before splitting.");
  const boundaries = new Set(
    [
      ...new Intl.Segmenter(undefined, { granularity: "word" }).segment(
        cue.text,
      ),
    ].map((part) => part.index),
  );
  const left = cue.text.slice(0, cursor).trimEnd(),
    right = cue.text.slice(cursor).trimStart();
  if (!Number.isInteger(cursor) || !boundaries.has(cursor) || !left || !right)
    throw new Error(
      "Place the text cursor between words where you want the caption to split.",
    );
  const cues = [...document.cues];
  cues.splice(
    index,
    1,
    { ...cue, text: left, end: at, endDraft: undefined },
    {
      ...cue,
      id: newId,
      text: right,
      start: at,
      startDraft: undefined,
      endDraft: undefined,
      identifier: "",
    },
  );
  return { ...document, cues };
}
export function mergeStudioCue(
  document: EditorDocument,
  id: string,
): EditorDocument {
  const index = document.cues.findIndex((cue) => cue.id === id),
    cue = document.cues[index],
    next = document.cues[index + 1];
  if (
    !cue ||
    !next ||
    cue.start === null ||
    cue.end === null ||
    next.start === null ||
    next.end === null
  )
    throw new Error("Select a caption with a valid next caption to merge.");
  const cues = [...document.cues];
  cues.splice(index, 2, {
    ...cue,
    start: Math.min(cue.start, next.start),
    end: Math.max(cue.end, next.end),
    text: [cue.text, next.text].filter((part) => part.trim()).join("\n") || cue.text,
    startDraft: undefined,
    endDraft: undefined,
  });
  return { ...document, cues };
}
export const PORTABLE_STUDIO_FONTS = [
  "Inter",
  "Sora",
  "DM Sans",
  "Playfair Display",
  "Oswald",
  "Anton",
  "Bebas Neue",
  "Barlow Condensed",
  "Bangers",
  "Luckiest Guy",
  "Shrikhand",
  "Montserrat",
  "Poppins",
  "Rubik",
  "Cinzel",
  "Cormorant Garamond",
  "Rajdhani",
  "Plus Jakarta Sans",
  "Caveat",
  "Geist Mono",
] as const;
const SERIF_FONTS: readonly string[] = [
  "Georgia",
  "Times New Roman",
  "Palatino Linotype",
  "Cambria",
  "Playfair Display",
  "Cinzel",
  "Cormorant Garamond",
];
const MONO_FONTS: readonly string[] = ["Courier New", "Consolas", "Geist Mono"];
export function studioFontStack(
  family: StudioStyle["font"],
  resolveCssVariable?: (key: string) => string,
) {
  const base =
    family === "Inter" || family === "Sora"
      ? resolveCssVariable?.(
          family === "Sora" ? "--font-heading" : "--font-platform",
        ) || `"${family}"`
      : `"${family}"`;
  const fallback = MONO_FONTS.includes(family)
    ? '"Courier New", monospace'
    : SERIF_FONTS.includes(family)
      ? "Georgia, serif"
      : "Arial, sans-serif";
  return `${base}, "Noto Sans Arabic", ${fallback}`;
}
export function studioFont(style: StudioStyle): string {
  return studioFontStack(style.font, (key) =>
    typeof window === "undefined"
      ? ""
      : getComputedStyle(window.document.documentElement)
          .getPropertyValue(key)
          .trim(),
  );
}

/** Wait for the selected face and any script fallback before capturing frames. */
export async function loadStudioFonts(
  style: StudioStyle,
  cues: readonly Pick<EditorDocument["cues"][number], "text">[],
) {
  if (typeof window === "undefined" || !window.document.fonts) return;
  const fonts = window.document.fonts;
  const signature = `${style.italic ? "italic " : ""}${style.weight} 48px ${studioFont(style)}`;
  const requested = [
    fonts.load(signature, "Make every word count."),
    // Display faces such as Bangers/Luckiest Guy/Shrikhand ship one weight;
    // load it explicitly so preview and export use the real face.
    fonts.load(`400 48px "${style.font}"`, "Make every word count."),
    fonts.load(`700 48px "${style.font}"`, "Make every word count."),
  ];
  for (const cue of cues) {
    const arabic = cue.text.match(/\p{Script=Arabic}/u);
    if (!arabic) continue;
    requested.push(
      fonts.load(`${style.weight} 48px "Noto Sans Arabic"`, arabic[0]),
    );
    break;
  }
  await Promise.allSettled(requested);
}

/**
 * Words shown at once. Complete sentences are only for long-form
 * full-width landscape video; reels/shorts (vertical or short) keep the
 * preset's short word groups. A user's own Words-per-caption choice
 * always wins over this automatic rule.
 */
export function effectiveWordsPerCaption(
  style: StudioStyle,
  width: number,
  height: number,
  durationSeconds = 0,
): StudioStyle["wordsPerCaption"] {
  if (style.wordsPerCaptionUserSet) return style.wordsPerCaption;
  const longLandscape = width >= height * 1.2 && durationSeconds >= 60;
  return longLandscape ? 0 : style.wordsPerCaption;
}

/**
 * Clean automatic caption size. Preset sizes are designed for a 9:16 reel
 * (about 60-75px on a 1080x1920 canvas). The same percentage looks huge on
 * landscape/long-form video, so auto mode scales it by aspect ratio:
 * 9:16 full size, 4:5 and 1:1 medium, 16:9 about half. Long videos get a
 * slightly smaller, calmer size; sentence presets a touch smaller
 * than hook presets. Moving the size slider turns auto off (manual size).
 */
export function autoCaptionSize(
  style: StudioStyle,
  width: number,
  height: number,
  durationSeconds = 0,
): number {
  if (style.sizeAuto === false || !(width > 0 && height > 0)) return style.size;
  const aspect = width / height;
  const anchors: [number, number][] = [
    [9 / 16, 1],
    [4 / 5, 0.88],
    [1, 0.8],
    [4 / 3, 0.66],
    [16 / 9, 0.52],
    [2.39, 0.46],
  ];
  let factor = anchors[anchors.length - 1][1];
  if (aspect <= anchors[0][0]) factor = anchors[0][1];
  else
    for (let i = 1; i < anchors.length; i++) {
      if (aspect <= anchors[i][0]) {
        const [a0, f0] = anchors[i - 1], [a1, f1] = anchors[i];
        const t = (Math.log(aspect) - Math.log(a0)) / (Math.log(a1) - Math.log(a0));
        factor = f0 + (f1 - f0) * t;
        break;
      }
    }
  const effectiveWords = effectiveWordsPerCaption(style, width, height, durationSeconds);
  if (effectiveWords >= 8 || (effectiveWords === 0 && style.size <= 5.8)) factor *= 0.94;
  if (durationSeconds > 180) factor *= 0.94;
  else if (durationSeconds > 60) factor *= 0.97;
  return Math.round(style.size * factor * 10) / 10;
}

export type AutoStyleInput = {
  width: number;
  height: number;
  durationSeconds: number;
  language?: string;
  text: string;
  wordsPerMinute: number;
  /** 0 dark .. 1 bright, sampled from one frame; null when unknown. */
  brightness: number | null;
  /** Luminance spread 0..1; high means a busy/high-contrast picture. */
  contrast: number | null;
};

/**
 * Instant clean preset choice from facts already known when captions finish
 * (no extra request, no waiting): aspect, duration, resolution, one-frame
 * brightness/contrast, language/script and speech pace. The user can change
 * the preset any time in Styles; auto only runs until they pick one.
 */
export function chooseAutoCaptionStyle(input: AutoStyleInput): {
  style: StudioStyle;
  reason: string;
} {
  const aspect = input.width / Math.max(1, input.height);
  const portrait = aspect < 0.85;
  const landscape = aspect > 1.2;
  const bright = (input.brightness ?? 0.45) > 0.62;
  const busy = (input.contrast ?? 0.25) > 0.34;
  const lowRes = Math.min(input.width, input.height) < 540;
  const fast = input.wordsPerMinute > 175;
  const lang = (input.language ?? "").toLowerCase();
  const nonLatin =
    /^(ur|ar|fa|ps|sd|hi|mr|ne|bn|pa|gu|or|ta|te|kn|ml|si|zh|ja|ko|ru|uk|bg|sr|mk|kk|th|lo|my|km|he|yi|el|ka|hy|am|bo)/.test(lang) ||
    /[\u0590-\u08FF\u0900-\u097F\u0980-\u0D7F\u0E00-\u0E7F\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF\u0400-\u04FF]/.test(input.text);
  let name: string, reason: string;
  if (landscape && input.durationSeconds > 180) {
    name = "YouTube Long-form";
    reason = "long landscape video, classic clean subtitles";
  } else if (bright || busy) {
    // A box behind the text stays readable on bright/busy footage.
    name = portrait ? "TikTok" : "Modern SaaS Glass";
    reason = "bright or busy picture, boxed captions stay readable";
  } else if (nonLatin) {
    name = "Modern SaaS Glass";
    reason = "clean font and box for this language/script";
  } else if (portrait && input.durationSeconds <= 60 && fast && !lowRes) {
    name = "Kinetic Hook";
    reason = "short vertical video with fast speech";
  } else if (portrait && input.durationSeconds > 60) {
    name = "Podcast Clip";
    reason = "vertical talking video";
  } else if (portrait) {
    name = "Podcast Pill";
    reason = "vertical reel/short, word-by-word pill";
  } else if (landscape) {
    name = "Modern SaaS Glass";
    reason = "landscape video, clean glass captions";
  } else {
    name = "Instagram Reels";
    reason = "square/feed video";
  }
  const base = STUDIO_PRESETS.find((item) => item.preset === name) ?? STUDIO_PRESETS[0];
  const style: StudioStyle = { ...base, sizeAuto: true };
  if (nonLatin) {
    // Serif/handwritten/caps presets break many scripts; keep a clean sans.
    style.font = "Inter";
    style.templateFont = "Inter";
    style.fontFromTemplate = false;
    style.textCase = "original";
    style.letterSpacing = 0;
    style.italic = false;
  }
  if (lowRes) style.weight = Math.max(style.weight, 700);
  return { style, reason };
}

// The preview and exporter call this same painter at original video dimensions.
// Captions are drawn as text, never interpreted as HTML. Time is in milliseconds.
export function paintStudioCaptions(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  document: EditorDocument,
  time: number,
  style: StudioStyle,
  font: string,
  reducedMotion: boolean,
  alignment: StudioAlignment = [],
  measureRange: StudioRangeMeasurer = measureStudioTextRange,
  durationSeconds = 0,
) {
  let active = activeStudioCues(document, time);
  if (!active.length && style.closeGaps) {
    // Close gaps: hold the previous caption until the next one starts.
    const previous = [...document.cues].filter((cue) => cue.start !== null && cue.end !== null && cue.end <= time).pop();
    const next = document.cues.find((cue) => cue.start !== null && cue.start > time);
    if (previous && next && next.start! - previous.end! <= 1500) active = [previous];
  }
  if (!active.length) return;
  const wordsPerCaption = effectiveWordsPerCaption(style, width, height, durationSeconds);
  // Complete dialogue display is only for long-form full-width
  // landscape. Existing/imported/translated captions may already be
  // split into fragments, so merge neighbouring fragments of the same
  // dialogue for display (the document itself is not changed). Reels
  // keep the preset's short word groups below.
  const fullWidthDialogue =
    wordsPerCaption === 0 && width >= height * 1.2 && durationSeconds >= 60;
  if (fullWidthDialogue) {
    const sentenceEnd = /[.!?…。！？؟۔।॥][”’"')\]]*$/u;
    const plain = (cue: (typeof document.cues)[number]) =>
      plainCaption(cue.text).replace(/\n/g, " ").replace(/\s+/gu, " ").trim();
    let first = document.cues.indexOf(active[0]);
    let last = document.cues.indexOf(active[active.length - 1]);
    if (first >= 0 && last >= first) {
      const combined = () =>
        document.cues.slice(first, last + 1).map(plain).filter(Boolean).join(" ");
      while (first > 0) {
        const prev = document.cues[first - 1];
        const current = document.cues[first];
        if (prev.start === null || prev.end === null || current.start === null) break;
        if (sentenceEnd.test(plain(prev))) break;
        if (current.start - prev.end > 400) break;
        if ((plain(prev) + " " + combined()).length > 144) break;
        if ((document.cues[last].end ?? 0) - prev.start > 9000) break;
        first--;
      }
      while (last < document.cues.length - 1) {
        const current = document.cues[last];
        const next = document.cues[last + 1];
        if (current.end === null || next.start === null || next.end === null) break;
        if (sentenceEnd.test(combined())) break;
        if (next.start - current.end > 400) break;
        if ((combined() + " " + plain(next)).length > 144) break;
        if (next.end - (document.cues[first].start ?? next.start) > 9000) break;
        last++;
      }
      active = document.cues.slice(first, last + 1);
    }
  }
  // Orphan punctuation cue (e.g. a lone ؟): show it with the previous
  // dialogue instead of alone on screen, in every format.
  if (
    active.length === 1 &&
    /^[.!?…。！？؟۔।॥]+$/u.test(plainCaption(active[0].text).trim())
  ) {
    const index = document.cues.indexOf(active[0]);
    if (index > 0) active = [document.cues[index - 1], active[0]];
  }
  let original = active
    .map((cue) => plainCaption(cue.text).replace(/\n/g, " "))
    .join(" ")
    .replace(/\s+/gu, " ")
    .trim();
  // RTL visual-order leak: a terminator stored at the start belongs at
  // the logical end of the dialogue.
  {
    const leading = original.match(/^[.!?…。！？؟۔।॥]+/u)?.[0] ?? "";
    if (leading && original.length > leading.length) {
      const rest = original.slice(leading.length).trim();
      original = /[.!?…。！？؟۔।॥][”’"')\]]*$/u.test(rest) ? rest : rest + leading[0];
    }
  }
  // Punctuation in both modes: restore the terminator when this
  // dialogue finishes (real pause after it, or no next cue). A
  // mid-dialogue fragment keeps no fake full stop; on reels the final
  // short group carries the restored punctuation.
  {
    const lastActive = active[active.length - 1];
    const nextCue = document.cues[document.cues.indexOf(lastActive) + 1];
    const gapAfter =
      nextCue && lastActive.end !== null && nextCue.start !== null
        ? nextCue.start - lastActive.end
        : Infinity;
    if (gapAfter > 350) original = restoreDialoguePunctuation(original);
  }
  // Cleaning rewrites the text, so keep an old->new index map: word
  // highlight spans are in pre-cleaning coordinates and must be remapped,
  // otherwise removing "um" shifts the highlight onto the wrong letters.
  let cleanMap: number[] | null = null;
  if (style.removeFillerWords || style.removePunctuation) {
    const removed = new Array<boolean>(original.length).fill(false);
    if (style.removeFillerWords)
      for (const m of original.matchAll(/\b(um+|uh+|erm+|hmm+|like|you know)\b[,.]?\s*/gi))
        for (let i = m.index; i < m.index + m[0].length; i++) removed[i] = true;
    if (style.removePunctuation)
      for (const m of original.matchAll(/[.,!?;:\u2026\u061F\u06D4\u0964]+(?=\s|$)/g))
        for (let i = m.index; i < m.index + m[0].length; i++) removed[i] = true;
    let cleaned = "";
    cleanMap = new Array<number>(original.length + 1);
    for (let i = 0; i < original.length; i++) {
      cleanMap[i] = cleaned.length;
      if (!removed[i]) cleaned += original[i];
    }
    cleanMap[original.length] = cleaned.length;
    const lead = cleaned.length - cleaned.trimStart().length;
    original = cleaned.trim().replace(/\s{2,}/g, " ");
    if (lead || /\s{2,}/.test(cleaned)) {
      // Rebuild the map against the trimmed/collapsed text.
      const map = cleanMap;
      cleanMap = map.map((pos) => {
        let out = 0, seen = 0;
        for (const ch of cleaned) {
          if (seen >= pos) break;
          seen++;
          if (seen <= lead) continue;
          if (ch === " " && cleaned[seen - 2] === " ") continue;
          out++;
        }
        return Math.max(0, Math.min(original.length, out));
      });
    }
  }
  let displayOffset = 0;
  // Existing cues can already contain two finished dialogues. Show one
  // complete dialogue at a time, chosen by cue progress, instead of
  // painting both sentences as one wall.
  if (wordsPerCaption === 0) {
    const sentencePieces = [...original.matchAll(/[^.!?…。！？؟۔।॥]+[.!?…。！？؟۔।॥][”’"')\]]*|[^.!?…。！？؟۔।॥]+$/gu)]
      .map((match) => ({ from: match.index, text: match[0].trim() }))
      .filter((piece) => piece.text);
    if (sentencePieces.length > 1) {
      const start = Math.min(...active.map((c) => c.start!));
      const end = Math.max(...active.map((c) => c.end!));
      const progress = end > start ? Math.min(0.999, Math.max(0, (time - start) / (end - start))) : 0;
      const total = sentencePieces.reduce((sum, piece) => sum + piece.text.length, 0) || 1;
      let acc = 0, chosen = sentencePieces[sentencePieces.length - 1];
      for (const piece of sentencePieces) {
        acc += piece.text.length / total;
        if (progress < acc) { chosen = piece; break; }
      }
      displayOffset = chosen.from;
      original = chosen.text;
    }
  }
  const pieceLimit = fullWidthDialogue ? 144 : 84;
  if (wordsPerCaption === 0 && original.length > pieceLimit) {
    // Complete-sentence display: a long cue shows one sentence/clause
    // piece at a time (2 full lines; wider on a full-width landscape
    // player so one dialogue completes before the next), never a
    // crowded wall and never an arbitrary word-count slice. Piece
    // timing follows the cue progress weighted by piece length,
    // keeping speaker sync.
    const pieces: { from: number; text: string }[] = [];
    let rest = original, offset = 0;
    while (rest.length > pieceLimit) {
      const window = rest.slice(0, pieceLimit + 1);
      let cut = -1;
      for (const m of window.matchAll(/[.!?\u2026\u061F\u06D4\u0964]["'\u201D\u2019)]?\s+/gu)) cut = m.index + m[0].length;
      if (cut < 24) {
        cut = -1;
        for (const m of window.matchAll(/[,;:\u060C\u061B\u2014\u2013-]\s+/gu)) cut = m.index + m[0].length;
      }
      if (cut < 24) cut = window.lastIndexOf(" ") + 1;
      if (cut <= 0) break;
      pieces.push({ from: offset, text: rest.slice(0, cut).trim() });
      offset += cut; rest = rest.slice(cut);
    }
    pieces.push({ from: offset, text: rest.trim() });
    const start = Math.min(...active.map((c) => c.start!));
    const end = Math.max(...active.map((c) => c.end!));
    const progress = end > start ? Math.min(0.999, Math.max(0, (time - start) / (end - start))) : 0;
    const total = pieces.reduce((sum, piece) => sum + piece.text.length, 0) || 1;
    let acc = 0, chosen = pieces[pieces.length - 1];
    for (const piece of pieces) {
      acc += piece.text.length / total;
      if (progress < acc) { chosen = piece; break; }
    }
    displayOffset = chosen.from;
    original = chosen.text;
  }
  if (wordsPerCaption > 0) {
    const wordMatches = [...original.matchAll(/\S+/g)];
    if (wordMatches.length > wordsPerCaption) {
      const start = Math.min(...active.map((c) => c.start!));
      const end = Math.max(...active.map((c) => c.end!));
      const progress = end > start ? Math.min(0.999, Math.max(0, (time - start) / (end - start))) : 0;
      const groups = Math.ceil(wordMatches.length / wordsPerCaption);
      const group = Math.min(groups - 1, Math.floor(progress * groups));
      const slice = wordMatches.slice(group * wordsPerCaption, (group + 1) * wordsPerCaption);
      displayOffset = slice[0].index;
      original = slice.map((m) => m[0]).join(" ");
    }
  }
  const transform = (value: string) =>
    style.textCase === "upper"
      ? value.toLocaleUpperCase()
      : style.textCase === "lower"
        ? value.toLocaleLowerCase()
        : value;
  let text = transform(original);
  if (style.emojis && !/\p{Extended_Pictographic}/u.test(text)) {
    const lower = original.toLocaleLowerCase();
    const emoji = /\b(fire|hot|amazing|wow|incredible|best)\b/.test(lower)
      ? "\u{1F525}"
      : /\b(love|heart|beautiful|pretty)\b/.test(lower)
        ? "\u2764\uFE0F"
        : /\b(laugh|funny|haha|lol)\b/.test(lower)
          ? "\u{1F602}"
          : /\b(money|rich|price|cost|pay)\b/.test(lower)
            ? "\u{1F4B0}"
            : /\b(music|song|sing|dance)\b/.test(lower)
              ? "\u{1F3B5}"
              : original.includes("?")
                ? "\u{1F914}"
                : original.includes("!")
                  ? "\u26A1"
                  : "\u2728";
    text = `${text} ${emoji}`;
  }
  // Direction from the first strong letter in any script, so a leading
  // Latin name/number inside Urdu/Arabic/Hebrew dialogue (or the reverse)
  // never flips the whole caption; logical order is kept for wrapping.
  const strongLetters = [...text.matchAll(/\p{L}/gu)].map((m) => m[0]);
  const rtlCount = strongLetters.filter((ch) => /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(ch)).length;
  const rtl = strongLetters.length > 0 && rtlCount / strongLetters.length > 0.4;
  let highlights = style.wordHighlight
    ? studioWordSpans(active, alignment, time)
        .map((span) => ({
          from: (cleanMap ? cleanMap[Math.max(0, Math.min(cleanMap.length - 1, span.from))] : span.from) - displayOffset,
          to: (cleanMap ? cleanMap[Math.max(0, Math.min(cleanMap.length - 1, span.to))] : span.to) - displayOffset,
        }))
        .filter((span) => span.to > 0 && span.from < original.length)
        .map((span) => ({
          from: transform(original.slice(0, Math.max(0, span.from))).length,
          to: transform(original.slice(0, Math.min(original.length, span.to))).length,
        }))
    : [];
  if (style.wordHighlight && !highlights.length) {
    // No word timing (imported/translated captions): estimate the spoken
    // word from cue progress so the preset highlight still shows on video,
    // exactly as the gallery card promises.
    const words = [...text.matchAll(/\S+/g)];
    const cueStart = Math.min(...active.map((c) => c.start!));
    const cueEnd = Math.max(...active.map((c) => c.end!));
    if (words.length && cueEnd > cueStart) {
      const progress = Math.min(0.999, Math.max(0, (time - cueStart) / (cueEnd - cueStart)));
      const word = words[Math.floor(progress * words.length)];
      highlights = [{ from: word.index, to: word.index + word[0].length }];
    }
  }
  const base = Math.min(width, height * 1.6),
    minimum = Math.max(10, base * 0.025);
  // Only complete-dialogue full-width landscape uses the wider width.
  // Reels keep the preset width; short landscape keeps the old cap.
  const effectiveMaxWidth = fullWidthDialogue
    ? 92
    : width > height
      ? Math.min(style.maxWidth, 68)
      : style.maxWidth;
  let size = Math.max(
      minimum,
      (base * autoCaptionSize(style, width, height, durationSeconds)) / 100,
    ),
    lines: string[] = [];
  ctx.save();
  try {
    const fitFloor = Math.max(8, minimum * 0.55);
    for (; size >= fitFloor; size -= 1) {
      ctx.font = `${style.italic ? "italic " : ""}${style.weight} ${size}px ${font}`;
      if ("letterSpacing" in ctx)
        ctx.letterSpacing = `${(size * style.letterSpacing) / 100}px`;
      else if (style.letterSpacing)
        throw new Error(
          "Letter spacing is not supported by this browser's video canvas.",
        );
      if ("wordSpacing" in ctx)
        ctx.wordSpacing = `${(size * style.wordSpacing) / 100}px`;
      else if (style.wordSpacing)
        throw new Error(
          "Word spacing is not supported by this browser's video canvas.",
        );
      const maxTextWidth =
        (width * effectiveMaxWidth) / 100 - (size * style.paddingX) / 50;
      lines = wrapCaption(
        text,
        maxTextWidth,
        (value) => ctx.measureText(value).width,
      );
      if (style.wordsPerLine > 0) {
        const words = text.split(/\s+/u).filter(Boolean);
        if (words.length > 1) {
          lines = [];
          for (let i = 0; i < words.length; i += style.wordsPerLine)
            lines.push(words.slice(i, i + style.wordsPerLine).join(" "));
        }
      }
      const widthOk = lines.every(
        (line) => ctx.measureText(line).width <= maxTextWidth,
      );
      const lineCap =
        style.wordsPerLine > 0
          ? Math.max(style.maxLines, lines.length)
          : wordsPerCaption === 0
            ? Math.min(style.maxLines, 2)
            : style.maxLines;
      const lineCharLimit = fullWidthDialogue ? 72 : 42;
      const charsOk = wordsPerCaption !== 0 || lines.every((line) => line.length <= lineCharLimit || !line.includes(" "));
      if ((lines.length <= lineCap && charsOk && widthOk) || !style.fit) break;
    }
    // Normal dialogue never errors or truncates: the fit loop above
    // shrinks the text until it fits 2 lines; at the floor we paint
    // what wrapped rather than warning the user about a normal line.
    const cueStart = Math.min(...active.map((c) => c.start!));
    const cueEnd = Math.min(...active.map((c) => c.end!));
    const elapsedMs = Math.max(0, time - cueStart);
    // Short cues must still spend plenty of time at their final readable size.
    const durationMs = Math.min(
      style.motionDuration,
      Math.max(1, (cueEnd - cueStart) * 0.55),
    );
    const motion = studioMotionFrame(
      style.animation,
      elapsedMs,
      durationMs,
      reducedMotion,
    );
    if (style.hoverDrift && !reducedMotion) {
      motion.y += Math.sin(time / 650) * 0.09;
      motion.x += Math.cos(time / 900) * 0.03;
    }
    ctx.globalAlpha = style.opacity * motion.opacity;
    const lineHeight =
        size * (rtl ? Math.max(1.38, style.lineHeight) : style.lineHeight);
    // Measure the real glyph ink, not just the em box: Devanagari matras,
    // Arabic marks, Thai vowels and Latin diacritics rise well above the
    // cap height, so a background added manually to a preset that shipped
    // without one (small default paddingY, tight lineHeight) let the text
    // poke out of the top of its own box. textBaseline "middle" makes
    // actualBoundingBoxAscent/Descent relative to each line's centre.
    ctx.textBaseline = "middle";
    const lineMetrics = lines.map((line) => ctx.measureText(line));
    const widest = Math.max(...lineMetrics.map((metric) => metric.width));
    // Scripts whose marks stack above/below the baseline get a floor in
    // case a browser reports conservative ink metrics for them.
    const stackedMarks = /[\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0D80-\u0DFF\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0E00-\u0E7F\u0E80-\u0EFF\u1000-\u109F\u1780-\u17FF\u0F00-\u0FFF]/u.test(text);
    const glyphAscent = Math.max(
      size * (stackedMarks ? 0.92 : 0.72),
      ...lineMetrics.map((metric) => metric.actualBoundingBoxAscent || 0),
    );
    const glyphDescent = Math.max(
      size * (stackedMarks ? 0.42 : 0.28),
      ...lineMetrics.map((metric) => metric.actualBoundingBoxDescent || 0),
    );
    const outlineHalf = (size * style.outline) / 200;
    // textBaseline "middle" centres the em box, but glyph ink is not
    // symmetric inside it (Devanagari/Arabic/Thai marks rise far above
    // the baseline, descenders are short), so ink sat high in its
    // background box with a big empty pad underneath. Shift the text
    // down by half the ink asymmetry so the visible glyphs are exactly
    // centred in the box, whatever the script. Actual metrics only --
    // the floors above are for containment, not centring.
    const inkAscent = Math.max(...lineMetrics.map((metric) => metric.actualBoundingBoxAscent || 0));
    const inkDescent = Math.max(...lineMetrics.map((metric) => metric.actualBoundingBoxDescent || 0));
    const inkCenterShift = style.background && inkAscent > 0
      ? Math.max(-size * 0.3, Math.min(size * 0.3, (inkAscent - inkDescent) / 2))
      : 0;
    const boxWidth = widest + (size * style.paddingX) / 50;
    let boxHeight = lineHeight * lines.length + (size * style.paddingY) / 50;
    if (style.background) {
      // The box must contain the first line's ink top and the last line's
      // ink bottom, plus a real pad on both sides, whatever paddingY and
      // lineHeight the preset (or the user) chose.
      const padY = Math.max((size * style.paddingY) / 100, size * 0.16);
      boxHeight = Math.max(
        boxHeight,
        (lines.length - 1) * lineHeight +
          glyphAscent +
          glyphDescent +
          2 * (padY + outlineHalf),
      );
    }
    const angle = (style.rotation * Math.PI) / 180,
      boundWidth =
        Math.abs(boxWidth * Math.cos(angle)) +
        Math.abs(boxHeight * Math.sin(angle)),
      boundHeight =
        Math.abs(boxWidth * Math.sin(angle)) +
        Math.abs(boxHeight * Math.cos(angle));
    const margin = base * 0.03;
    // Oversize layouts scale down via `scale` below instead of erroring.
    const x =
      margin +
      boundWidth / 2 +
      ((width - margin * 2 - boundWidth) * style.x) / 100;
    const movingAngle = angle + motion.rotation;
    const movingWidth =
      Math.abs(boxWidth * Math.cos(movingAngle)) +
      Math.abs(boxHeight * Math.sin(movingAngle));
    const movingHeight =
      Math.abs(boxWidth * Math.sin(movingAngle)) +
      Math.abs(boxHeight * Math.cos(movingAngle));
    const scale = Math.min(
      motion.scale,
      (width - margin * 2) / movingWidth,
      (height - margin * 2) / movingHeight,
    );
    const halfWidth = (movingWidth * scale) / 2,
      halfHeight = (movingHeight * scale) / 2;
    // Default bottom captions on landscape video sit like normal
    // subtitles: the caption box bottom is anchored just above the
    // player timeline with a small gap, whether the dialogue wraps to
    // one line or two. Dragging or the vertical slider switches the
    // style to custom position, so manual placement is untouched.
    const desiredY =
      style.position === "bottom" && width > height
        ? height * 0.915 - halfHeight
        : (height * style.y) / 100;
    // Manual (custom) placement is free: the user can drag the caption
    // right down to the bottom edge, just above the player timeline,
    // with no margin clamp holding it up. Only the frame edge itself
    // bounds the centre, so preview and export paint the same spot.
    const freeY = style.position === "custom";
    const y = freeY
      ? Math.min(height, Math.max(0, desiredY))
      : Math.min(
          height - margin - halfHeight,
          Math.max(margin + halfHeight, desiredY),
        );
    const safeX = Math.min(
      width - margin - halfWidth,
      Math.max(margin + halfWidth, x + motion.x * size),
    );
    const safeY = freeY
      ? Math.min(height, Math.max(0, y + motion.y * size))
      : Math.min(
          height - margin - halfHeight,
          Math.max(margin + halfHeight, y + motion.y * size),
        );
    if (
      typeof HTMLCanvasElement !== "undefined" &&
      ctx.canvas instanceof HTMLCanvasElement &&
      ctx.canvas.parentElement?.hasAttribute("data-stage")
    ) {
      const css = ctx.canvas.parentElement.style,
        mat = ctx.getTransform();
      css.setProperty("--cx", ((mat.e + safeX) * 100) / ctx.canvas.width + "%");
      css.setProperty(
        "--cy",
        ((mat.f + safeY) * 100) / ctx.canvas.height + "%",
      );
      css.setProperty("--cw", (2 * halfWidth * 100) / ctx.canvas.width + "%");
      css.setProperty("--ch", (2 * halfHeight * 100) / ctx.canvas.height + "%");
      css.setProperty(
        "--travel",
        String(Math.max(1, width - margin * 2 - boundWidth) / ctx.canvas.width),
      );
      css.setProperty("--area", String(height / ctx.canvas.height));
    }
    ctx.translate(safeX, safeY);
    ctx.rotate(movingAngle);
    ctx.scale(scale, scale);
    const entranceBlur = reducedMotion ? 0 : (style.entranceBlur / 100) * 0.12 * Math.max(0, 1 - elapsedMs / durationMs);
    if (motion.blur || entranceBlur) ctx.filter = `blur(${((motion.blur + entranceBlur) * size).toFixed(2)}px)`;
    ctx.direction = rtl ? "rtl" : "ltr";
    const effectProgress = reducedMotion
      ? 1
      : Math.min(1, elapsedMs / durationMs);
    // True progressive reveal of the entire composed caption (including
    // background), using a clip rather than shortening source text or timing.
    if (style.animation === "typewriter" && effectProgress < 1) {
      ctx.beginPath();
      const revealed =
        boxWidth * (1 - (1 - Math.max(0, effectProgress)) ** 1.5);
      ctx.rect(
        ctx.direction === "rtl" ? boxWidth / 2 - revealed : -boxWidth / 2,
        -boxHeight / 2,
        revealed,
        boxHeight,
      );
      ctx.clip();
    }
    ctx.textAlign = style.align;
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    if (style.background) {
      if (style.gradient) {
        const grad = ctx.createLinearGradient(-boxWidth / 2, 0, boxWidth / 2, 0);
        grad.addColorStop(0, style.templateColor);
        grad.addColorStop(1, style.gradientColor);
        ctx.globalAlpha = style.opacity * motion.opacity * style.backgroundOpacity;
        ctx.fillStyle = grad;
      } else
        ctx.fillStyle =
          style.highlight +
          Math.round(style.backgroundOpacity * 255)
            .toString(16)
            .padStart(2, "0");
      ctx.beginPath();
      ctx.roundRect(
        -boxWidth / 2,
        -boxHeight / 2,
        boxWidth,
        boxHeight,
        Math.min((size * style.radius) / 100, boxHeight / 2),
      );
      ctx.fill();
      ctx.globalAlpha = style.opacity * motion.opacity;
    }
    // Board decorations that the gallery card shows must also paint on video.
    {
      const deco = style.basePreset ?? style.preset;
      ctx.save();
      ctx.shadowColor = "transparent"; ctx.shadowBlur = 0;
      const bar = Math.max(3, size * 0.09);
      if (deco === "Facebook Reels" || deco === "WhatsApp Status") {
        ctx.fillStyle = deco === "Facebook Reels" ? "#ffd60a" : "#25d366";
        ctx.fillRect(-boxWidth / 2, -boxHeight / 2 - bar, boxWidth, bar);
      } else if (deco === "LinkedIn") {
        ctx.fillStyle = "#0a66c2";
        ctx.fillRect(-boxWidth / 2, boxHeight / 2, boxWidth, bar);
      } else if (deco === "Facebook Jakarta") {
        ctx.fillStyle = "#1877f2";
        ctx.fillRect(-boxWidth / 2 - bar, -boxHeight / 2, bar, boxHeight);
      } else if (deco === "Apple Notes") {
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.roundRect(-boxWidth / 2, -boxHeight / 2, boxWidth, size * 0.34, [Math.min((size * style.radius) / 100, boxHeight / 2), Math.min((size * style.radius) / 100, boxHeight / 2), 0, 0]);
        ctx.fill();
      } else if (deco === "Gaming") {
        ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = Math.max(2, size * 0.06);
        ctx.shadowColor = "#06b6d4"; ctx.shadowBlur = size * 0.35;
        ctx.strokeRect(-boxWidth / 2 - size * 0.18, -boxHeight / 2 - size * 0.18, boxWidth + size * 0.36, boxHeight + size * 0.36);
      } else if (deco === "Retro VHS" || deco === "Breaking News") {
        const label = deco === "Retro VHS" ? "PLAY \u25b6" : "LIVE UPDATE";
        ctx.font = `700 ${size * 0.42}px ${font}`;
        const chipW = ctx.measureText(label).width + size * 0.5, chipH = size * 0.72;
        const chipX = deco === "Retro VHS" ? -chipW / 2 : -boxWidth / 2;
        const chipY = -boxHeight / 2 - chipH - size * 0.22;
        ctx.fillStyle = deco === "Retro VHS" ? "#052e16" : "#dc2626";
        ctx.beginPath(); ctx.roundRect(chipX, chipY, chipW, chipH, size * 0.12); ctx.fill();
        if (deco === "Retro VHS") { ctx.strokeStyle = "#00e676"; ctx.lineWidth = Math.max(1.5, size * 0.045); ctx.stroke(); }
        ctx.fillStyle = deco === "Retro VHS" ? "#00e676" : "#ffffff";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(label, chipX + chipW / 2, chipY + chipH / 2);
        ctx.font = `${style.italic ? "italic " : ""}${style.weight} ${size}px ${font}`;
      } else if (deco === "Spotify Podcast") {
        ctx.fillStyle = "#1db954";
        ctx.beginPath();
        ctx.arc(-widest / 2 - size * 0.42, -lineHeight / 2, size * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.shadowColor = style.shadow
      ? style.shadowColor +
        Math.round(style.shadowOpacity * 255)
          .toString(16)
          .padStart(2, "0")
      : "transparent";
    ctx.shadowBlur = (size * style.shadowBlur) / 100;
    ctx.shadowOffsetX = (size * style.shadowX) / 100;
    ctx.shadowOffsetY = (size * style.shadowY) / 100;
    const textX =
      style.align === "left"
        ? -widest / 2
        : style.align === "right"
          ? widest / 2
          : 0;
    let scan = 0;
    lines.forEach((line, index) => {
      const y = (index - (lines.length - 1) / 2) * lineHeight + inkCenterShift;
      const begin = text.indexOf(line, scan),
        end = begin + line.length;
      scan = begin < 0 ? text.length : end;
      const ranges =
        begin < 0
          ? []
          : highlights
              .filter((span) => span.from < end && span.to > begin)
              .flatMap((span) =>
                measureRange(
                  ctx,
                  line,
                  Math.max(0, span.from - begin),
                  Math.min(line.length, span.to - begin),
                ),
              );
      // Draw only the measured active glyph ranges, before the outline and
      // the fully-shaped text. Preview and encoded frames share this painter.
      if (style.wordHighlight && style.wordBackground && ranges.length) {
        const lineWidth = ctx.measureText(line).width;
        const left =
          textX -
          (style.align === "center"
            ? lineWidth / 2
            : style.align === "right"
              ? lineWidth
              : 0);
        drawStudioWordBackground(
          ctx,
          left,
          y,
          size,
          lineHeight,
          style.wordBackgroundColor,
          ranges,
          style.wordBackgroundOpacity,
          { ascent: glyphAscent + outlineHalf, descent: glyphDescent + outlineHalf },
        );
      }
      // Chromatic ghosting draws shaped full lines; no word-width guesses,
      // strobing, or edits to cue text. It settles before the caption ends.
      if (
        !reducedMotion &&
        (style.animation === "glitch" || style.animation === "rgb-split") &&
        effectProgress < 0.65
      ) {
        const displacement =
          (1 - effectProgress / 0.65) *
          size *
          (style.animation === "glitch" ? 0.14 : 0.075);
        const side =
          style.animation === "glitch" &&
          effectProgress > 0.22 &&
          effectProgress < 0.43
            ? -1
            : 1;
        ctx.save();
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.globalAlpha =
          style.opacity * motion.opacity * Math.min(0.55, 1 - effectProgress);
        ctx.fillStyle = "#ff4a89";
        ctx.fillText(line, textX + displacement * side, y);
        ctx.fillStyle = "#42edff";
        ctx.fillText(line, textX - displacement * side, y);
        ctx.restore();
      }
      if (style.outline) {
        ctx.strokeStyle = style.outlineColor;
        ctx.lineWidth = (size * style.outline) / 100;
        ctx.strokeText(line, textX, y);
      }
      if (begin < 0 || !ranges.length) {
        const lineColor = ((style.basePreset ?? style.preset) === "Subtle Lyric" || (style.basePreset ?? style.preset) === "Spotify Podcast") && index > 0 ? "#cbd5e1" : style.color;
        if (style.gradient && !style.background && !((style.basePreset ?? style.preset) === "Karaoke Gradient" && index > 0)) {
          const grad = ctx.createLinearGradient(-widest / 2, 0, widest / 2, 0);
          grad.addColorStop(0, style.templateColor);
          grad.addColorStop(1, style.gradientColor);
          ctx.fillStyle = grad;
        } else ctx.fillStyle = lineColor;
        ctx.fillText(line, textX, y);
      } else {
        const lineWidth = ctx.measureText(line).width,
          left =
            textX -
            (style.align === "center"
              ? lineWidth / 2
              : style.align === "right"
                ? lineWidth
                : 0);
        // Gradient text must paint even when a word highlight exists:
        // draw the gradient line first, then only the highlighted word
        // on top (transparent base), instead of dropping the gradient.
        const gradientText = style.gradient && !style.background && !((style.basePreset ?? style.preset) === "Karaoke Gradient" && index > 0);
        if (gradientText) {
          const grad = ctx.createLinearGradient(-widest / 2, 0, widest / 2, 0);
          grad.addColorStop(0, style.templateColor);
          grad.addColorStop(1, style.gradientColor);
          ctx.fillStyle = grad;
          ctx.fillText(line, textX, y);
        }
        drawStudioHighlightedLine(
          ctx,
          line,
          left,
          y,
          size,
          lineHeight,
          gradientText ? "rgba(0,0,0,0)" : ((style.basePreset ?? style.preset) === "Subtle Lyric" || (style.basePreset ?? style.preset) === "Spotify Podcast") && index > 0 ? "#cbd5e1" : style.color,
          style.randomHighlights
            ? ["#00e5ff", "#ff2e88", "#ffe600", "#4ade80", "#a78bfa", "#fb923c"][
                Math.abs(
                  [...`${cueStart}:${begin}:${line}`].reduce(
                    (hash, ch) => (hash * 31 + ch.charCodeAt(0)) | 0,
                    7,
                  ),
                ) % 6
              ]
            : style.wordColor,
          ranges,
        );
      }
      if (style.underline || style.strikethrough) {
        const lineWidth = ctx.measureText(line).width;
        const left =
          textX -
          (style.align === "center"
            ? lineWidth / 2
            : style.align === "right"
              ? lineWidth
              : 0);
        ctx.save();
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.fillStyle = style.color;
        const thickness = Math.max(1, size * 0.045);
        if (style.underline)
          ctx.fillRect(left, y + size * 0.38, lineWidth, thickness);
        if (style.strikethrough)
          ctx.fillRect(left, y - size * 0.08, lineWidth, thickness);
        ctx.restore();
      }
    });
  } finally {
    ctx.restore();
  }
}
