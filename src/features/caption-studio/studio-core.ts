import {
  editorExportErrors,
  type EditorDocument,
} from "../../lib/subtitle-editor.ts";
import { plainCaption } from "../../lib/subtitle-conversion.ts";
import { wrapCaption } from "../../lib/subtitle-video.ts";
import { studioWordSpans, type StudioAlignment } from "./studio-alignment.ts";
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
  "Oswald",
  "Playfair Display",
  "DM Sans",
  "Montserrat",
  "Poppins",
  "Rubik",
] as const;
export type StudioStyle = {
  preset: string;
  font: (typeof STUDIO_FONTS)[number];
  size: number;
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
  wordsPerCaption: 0 | 1 | 3 | 5 | 8;
  removePunctuation: boolean;
  removeFillerWords: boolean;
  closeGaps: boolean;
};
const baseStyle: StudioStyle = {
  preset: "Clean",
  font: "Inter",
  size: 4.8,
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
  removePunctuation: false,
  removeFillerWords: false,
  closeGaps: false,
};
function preset(name: string, changes: Partial<StudioStyle> = {}): StudioStyle {
  return { ...baseStyle, preset: name, ...changes };
}
export const STUDIO_PRESETS: readonly StudioStyle[] = [
  // Viral social presets (YouTube / Instagram / TikTok), generic names.
  preset("Creator Punch", { font:"Montserrat", weight:900, size:7.2, color:"#ffffff", textCase:"upper", outline:12, outlineColor:"#000000", shadow:true, shadowColor:"#000000", shadowOpacity:.9, shadowBlur:6, shadowY:5, letterSpacing:0, lineHeight:1.08, templateColor:"#ffd60a", wordHighlight:true, wordColor:"#ffd60a", wordsPerCaption:5, animation:"punch", motionDuration:240, y:78, maxWidth:86 }),
  preset("Beast Punch", { font:"Bebas Neue", weight:400, size:9.4, color:"#ffffff", textCase:"upper", outline:12, outlineColor:"#000000", shadow:true, shadowOpacity:.9, shadowBlur:8, shadowY:6, letterSpacing:1, lineHeight:1.02, templateColor:"#ff8a00", wordHighlight:true, wordColor:"#ffb703", wordsPerCaption:3, animation:"bounce", motionDuration:380, y:72, maxWidth:82 }),
  preset("Word Pop", { font:"Sora", weight:900, size:6.8, color:"#ffffff", textCase:"upper", outline:8, outlineColor:"#1f1235", shadow:true, shadowOpacity:.8, shadowBlur:12, shadowY:5, templateColor:"#fb7185", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#e11d48", wordBackgroundOpacity:1, wordsPerCaption:3, animation:"elastic", motionDuration:340, y:80 }),
  preset("Karaoke Fill", { font:"Poppins", weight:800, size:6, color:"#ffffff", background:true, highlight:"#2e1065", backgroundOpacity:.92, radius:999, paddingX:52, paddingY:28, outline:4, outlineColor:"#1e1b4b", shadow:true, shadowOpacity:.7, shadowBlur:16, shadowY:5, templateColor:"#8b5cf6", wordHighlight:true, wordColor:"#111827", wordBackground:true, wordBackgroundColor:"#facc15", wordBackgroundOpacity:1, wordsPerCaption:7, animation:"pop", motionDuration:280, y:80, maxWidth:88 }),
  preset("Pop Box", { font:"Rubik", weight:850, size:6, color:"#ffffff", background:true, highlight:"#7c3aed", gradient:true, gradientColor:"#db2777", backgroundOpacity:1, radius:999, paddingX:52, paddingY:28, shadow:true, shadowColor:"#000000", shadowOpacity:.45, shadowBlur:18, shadowY:6, templateColor:"#db2777", wordHighlight:true, wordColor:"#fde68a", wordsPerCaption:5, animation:"pop", motionDuration:280, y:80, maxWidth:86 }),
  preset("Neon Glow", { font:"Sora", weight:900, size:6.4, color:"#ecfeff", textCase:"upper", outline:3, outlineColor:"#082f49", shadow:true, shadowColor:"#06b6d4", shadowOpacity:1, shadowBlur:42, shadowY:0, letterSpacing:2, templateColor:"#22d3ee", gradient:true, gradientColor:"#e879f9", wordHighlight:true, wordColor:"#f0abfc", animation:"blur", entranceBlur:50, motionDuration:420, y:81 }),
  preset("Clean Minimal", { font:"Inter", weight:600, size:5.4, color:"#ffffff", outline:2, outlineColor:"#111827", shadow:true, shadowOpacity:.65, shadowBlur:18, shadowY:4, templateColor:"#38bdf8", wordHighlight:true, wordColor:"#7dd3fc", wordsPerCaption:7, animation:"fade", motionDuration:350, y:82, maxWidth:86 }),
  preset("Highlighter", { font:"DM Sans", weight:900, size:6, color:"#111827", background:true, highlight:"#fde047", backgroundOpacity:1, radius:4, paddingX:48, paddingY:24, shadow:true, shadowOpacity:.4, shadowBlur:8, shadowY:4, rotation:-1, templateColor:"#facc15", wordHighlight:true, wordColor:"#b91c1c", animation:"settle", motionDuration:320, y:81 }),
  preset("Bounce Play", { font:"Sora", weight:900, size:6.6, color:"#ffffff", textCase:"upper", outline:8, outlineColor:"#14532d", shadow:true, shadowOpacity:.8, shadowBlur:10, shadowY:5, templateColor:"#a3e635", wordHighlight:true, wordColor:"#a3e635", wordsPerCaption:3, animation:"bounce", motionDuration:420, y:79 }),
  preset("Social Box", { font:"Rubik", weight:800, size:6, color:"#ffffff", background:true, highlight:"#000000", backgroundOpacity:.94, radius:14, paddingX:48, paddingY:26, shadow:true, shadowOpacity:.45, shadowBlur:14, shadowY:5, templateColor:"#25f4ee", wordHighlight:true, wordColor:"#25f4ee", wordsPerCaption:5, animation:"rise", motionDuration:300, y:80, maxWidth:86 }),
  preset("Podcast Viral", { font:"Inter", weight:800, size:5.8, color:"#ffffff", background:true, highlight:"#000000", backgroundOpacity:.72, radius:8, paddingX:46, paddingY:24, shadow:true, shadowOpacity:.5, shadowBlur:14, shadowY:5, templateColor:"#ff0033", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#ff0033", wordBackgroundOpacity:1, wordsPerCaption:7, animation:"rise", motionDuration:320, y:82, maxWidth:88 }),
  preset("Crimson Pop", { font:"Anton", weight:400, size:7, color:"#ffffff", textCase:"upper", background:true, highlight:"#b91c1c", backgroundOpacity:1, radius:12, paddingX:48, paddingY:26, shadow:true, shadowColor:"#450a0a", shadowOpacity:.7, shadowBlur:14, shadowY:6, letterSpacing:1, templateColor:"#ef4444", wordHighlight:true, wordColor:"#fde68a", animation:"snap", motionDuration:260, y:80 }),
  preset("Cinematic", { font:"Playfair Display", weight:600, size:5.6, color:"#fff7ed", letterSpacing:3, outline:2, outlineColor:"#000000", shadow:true, shadowOpacity:.9, shadowBlur:18, shadowY:4, templateColor:"#d6b25e", wordHighlight:true, wordColor:"#e7c873", animation:"fade", motionDuration:550, y:84, lineHeight:1.25 }),
  preset("Street Bold", { font:"Oswald", weight:700, size:7, color:"#ffffff", textCase:"upper", outline:9, outlineColor:"#111111", shadow:true, shadowColor:"#ea580c", shadowOpacity:.85, shadowBlur:0, shadowX:4, shadowY:4, letterSpacing:1, templateColor:"#f97316", wordHighlight:true, wordColor:"#fb923c", animation:"whip-left", motionDuration:300, y:80 }),
  preset("Shorts Classic", { font:"Anton", weight:400, size:7.8, color:"#ffffff", textCase:"upper", outline:11, outlineColor:"#000000", shadow:true, shadowOpacity:.9, shadowBlur:8, shadowY:5, templateColor:"#facc15", wordHighlight:true, wordColor:"#facc15", wordsPerCaption:3, position:"middle", y:62, maxWidth:80, lineHeight:1.08, animation:"pop", motionDuration:280 }),
  preset("Warm Editorial", { font:"Playfair Display", weight:600, italic:true, size:5.8, color:"#fff3e2", background:true, highlight:"#2b1a10", backgroundOpacity:.94, templateColor:"#e8a15c", radius:12, paddingX:56, paddingY:30, shadow:true, shadowOpacity:.5, shadowBlur:20, shadowY:6, wordHighlight:true, wordColor:"#fbbf24", animation:"fade", motionDuration:450 }),
  preset("Bold Focus", { font:"Sora", weight:900, size:6.6, color:"#ffffff", outline:7, outlineColor:"#0b1020", shadow:true, shadowOpacity:.8, shadowBlur:12, shadowY:5, templateColor:"#38bdf8", wordHighlight:true, wordColor:"#ffffff", wordBackground:true, wordBackgroundColor:"#0284c7", wordBackgroundOpacity:1, animation:"pop", motionDuration:300, y:81 }),
  preset("Marker Notes", { font:"DM Sans", weight:900, size:5.9, color:"#17221f", background:true, highlight:"#ffd166", radius:4, paddingX:48, paddingY:24, shadow:true, shadowOpacity:.4, shadowBlur:8, shadowY:4, rotation:-1, templateColor:"#ffd166", wordHighlight:true, wordColor:"#9a3412", animation:"settle", motionDuration:320 }),
  preset("Typewriter", { font:"Courier New", weight:700, size:5.4, color:"#f5f0df", background:true, highlight:"#111111", backgroundOpacity:.96, radius:5, paddingX:46, paddingY:26, shadow:true, shadowOpacity:.6, shadowBlur:14, shadowY:5, letterSpacing:1, templateColor:"#f5f0df", wordHighlight:true, wordColor:"#facc15", animation:"typewriter", motionDuration:700 }),
  preset("Future Words", { font:"Sora", weight:900, size:6.1, color:"#e0f2fe", gradient:true, templateColor:"#22d3ee", gradientColor:"#a855f7", outline:4, outlineColor:"#0f172a", shadow:true, shadowColor:"#7c3aed", shadowOpacity:.8, shadowBlur:28, shadowY:0, wordHighlight:true, wordColor:"#f0abfc", animation:"blur", entranceBlur:60, motionDuration:420, y:81 }),
  preset("Bold Pop", { font:"Arial Black", weight:900, size:6.4, color:"#252039", background:true, highlight:"#f9d982", templateColor:"#f59e0b", gradient:true, gradientColor:"#fb7185", radius:28, paddingX:48, paddingY:27, shadow:true, shadowOpacity:.45, shadowBlur:16, shadowY:6, wordHighlight:true, wordColor:"#7c2d12", animation:"pop", motionDuration:280, y:81 }),
  preset("Clean", {
    weight: 650,
    size: 5,
    color: "#f8fbff",
    outline: 2,
    outlineColor: "#131b2c",
    shadowOpacity: 0.64,
    shadowBlur: 14,
    shadowY: 3,
    y: 83,
    maxWidth: 84,
  }),
  preset("Bold", {
    font: "Sora",
    weight: 800,
    size: 6.1,
    color: "#fff8e8",
    textCase: "upper",
    lineHeight: 1.18,
    outline: 5,
    outlineColor: "#1c1726",
    shadowOpacity: 0.78,
    shadowY: 5,
    y: 80,
    maxWidth: 83,
  }),
  preset("Outline", {
    weight: 800,
    size: 5.4,
    color: "#ffffff",
    outline: 10,
    outlineColor: "#0b1020",
    shadow: false,
    y: 83,
    maxWidth: 86,
    lineHeight: 1.23,
  }),
  preset("Highlight", {
    weight: 650,
    size: 5,
    color: "#f4f8ff",
    background: true,
    highlight: "#15315a",
    backgroundOpacity: 0.96,
    paddingX: 43,
    paddingY: 24,
    radius: 19,
    shadow: false,
    y: 83,
  }),
  preset("Pop", {
    font: "Sora",
    weight: 800,
    size: 5.8,
    color: "#252039",
    background: true,
    highlight: "#f9d982",
    backgroundOpacity: 1,
    paddingX: 44,
    paddingY: 24,
    radius: 29,
    shadow: false,
    y: 81,
    animation: "pop",
    motionDuration: 260,
    lineHeight: 1.2,
  }),
  preset("Editorial", {
    font: "Georgia",
    weight: 400,
    size: 5.4,
    color: "#fff7e9",
    background: true,
    highlight: "#232831",
    backgroundOpacity: 0.94,
    radius: 2,
    paddingX: 48,
    paddingY: 22,
    shadow: false,
    maxWidth: 82,
  }),
  preset("Minimal", {
    weight: 400,
    size: 4,
    shadow: false,
    color: "#f4f8f7",
    maxWidth: 75,
  }),
  preset("Cinema", {
    font: "Georgia",
    weight: 600,
    size: 4.8,
    outline: 4,
    textCase: "upper",
    letterSpacing: 2,
  }),
  preset("Glass", {
    background: true,
    highlight: "#14201f",
    backgroundOpacity: 0.6,
    paddingX: 65,
    paddingY: 35,
    radius: 40,
  }),
  preset("Neon", {
    color: "#a4f4dc",
    shadowColor: "#28ad91",
    shadowOpacity: 1,
    shadowBlur: 60,
    shadowY: 0,
    outline: 2,
    outlineColor: "#187e70",
  }),
  preset("Marker", {
    color: "#17221f",
    background: true,
    highlight: "#ffbf72",
    shadow: false,
    radius: 0,
    weight: 800,
    textCase: "upper",
  }),
  preset("Mono", {
    font: "Courier New",
    weight: 700,
    background: true,
    highlight: "#111b1a",
    paddingX: 35,
    radius: 6,
  }),
  preset("Paper", {
    font: "Georgia",
    weight: 400,
    color: "#17221f",
    highlight: "#f7f4eb",
    background: true,
    shadow: false,
    radius: 10,
    paddingX: 60,
    paddingY: 30,
  }),
  preset("Broadcast", {
    font: "Arial",
    weight: 700,
    background: true,
    highlight: "#154a68",
    radius: 0,
    align: "left",
    x: 50,
    maxWidth: 78,
  }),
  preset("Lift", {
    font: "Sora",
    weight: 700,
    size: 5.4,
    animation: "rise",
    motionDuration: 300,
    outline: 3,
  }),
  preset("Creator", {
    font: "Sora",
    weight: 800,
    size: 5.7,
    color: "#f9f6ff",
    background: true,
    highlight: "#2a2243",
    backgroundOpacity: 0.93,
    radius: 24,
    paddingX: 40,
    paddingY: 23,
    y: 80,
    maxWidth: 82,
    wordHighlight: true,
    wordColor: "#ffe19b",
    wordBackground: true,
    wordBackgroundColor: "#5d420e",
    wordBackgroundOpacity: 0.98,
    animation: "rise",
    motionDuration: 280,
  }),
  preset("Studio", {
    font: "Inter",
    weight: 700,
    size: 5.2,
    color: "#f3f9ff",
    background: true,
    highlight: "#162b41",
    backgroundOpacity: 0.96,
    radius: 16,
    paddingX: 45,
    paddingY: 24,
    shadow: false,
    y: 83,
  }),
  preset("Headline", {
    font: "Arial Black",
    weight: 900,
    size: 5.7,
    outline: 3,
    outlineColor: "#1b2020",
    textCase: "upper",
    lineHeight: 1.12,
  }),
  preset("Documentary", {
    font: "Georgia",
    weight: 500,
    size: 4.8,
    color: "#fff5dc",
    background: true,
    highlight: "#26251e",
    backgroundOpacity: 0.92,
    radius: 8,
    paddingX: 42,
    paddingY: 22,
    shadow: false,
    y: 84,
  }),
  preset("Podcast", {
    font: "Inter",
    weight: 650,
    size: 4.9,
    color: "#fbf7ff",
    background: true,
    highlight: "#36254e",
    backgroundOpacity: 0.97,
    radius: 15,
    paddingX: 38,
    paddingY: 24,
    shadow: false,
    maxWidth: 80,
    y: 80,
  }),
  preset("Signal", {
    font: "Sora",
    weight: 800,
    size: 5.4,
    color: "#fff9e8",
    background: true,
    highlight: "#95500f",
    radius: 12,
    shadow: false,
    textCase: "upper",
  }),
  preset("Slate", {
    font: "Segoe UI",
    weight: 700,
    size: 5.2,
    color: "#f4f7ff",
    background: true,
    highlight: "#263c51",
    radius: 22,
    paddingX: 50,
    paddingY: 24,
  }),
  preset("Pulse", {
    font: "Sora",
    weight: 800,
    size: 5.6,
    color: "#f1fff9",
    outline: 5,
    outlineColor: "#102c26",
    shadowColor: "#0a211c",
    shadowBlur: 18,
    shadowY: 4,
    wordHighlight: true,
    wordColor: "#9dfbd8",
    y: 81,
    maxWidth: 82,
    lineHeight: 1.22,
  }),
  preset("Atlas", {
    font: "Impact",
    weight: 800,
    size: 6.3,
    textCase: "upper",
    letterSpacing: 1.5,
    outline: 6,
    outlineColor: "#15201f",
    lineHeight: 1.15,
  }),
  preset("Gold Serif", {
    font: "Palatino Linotype",
    weight: 700,
    size: 5.2,
    color: "#fbe7b3",
    background: true,
    highlight: "#2b2520",
    backgroundOpacity: 0.84,
    radius: 8,
    paddingX: 55,
    paddingY: 30,
    shadow: false,
  }),
  preset("Viral Bold", {
    font: "Anton",
    weight: 400,
    size: 6.6,
    color: "#fffaf2",
    textCase: "upper",
    outline: 7,
    outlineColor: "#191226",
    shadow: true,
    shadowY: 5,
    lineHeight: 1.15,
    y: 78,
    maxWidth: 81,
    animation: "pop",
    motionDuration: 280,
  }),
  preset("Modern Clean", {
    font: "DM Sans",
    weight: 700,
    size: 5.2,
    color: "#f6fbff",
    background: true,
    highlight: "#1a3040",
    backgroundOpacity: 0.92,
    radius: 17,
    paddingX: 43,
    paddingY: 24,
    shadow: false,
    y: 83,
  }),
  preset("Film Title", {
    font: "Bebas Neue",
    weight: 400,
    size: 7.0,
    color: "#fff2cd",
    textCase: "upper",
    letterSpacing: 7,
    outline: 3,
    outlineColor: "#251d39",
    shadow: true,
    lineHeight: 1.13,
    position: "middle",
    y: 50,
    animation: "fade",
    motionDuration: 420,
  }),
  preset("Luxe Serif", {
    font: "Playfair Display",
    weight: 600,
    italic: true,
    size: 5.1,
    background: true,
    highlight: "#322326",
    color: "#fff0e8",
    radius: 9,
    paddingX: 58,
    paddingY: 30,
    shadow: false,
    animation: "fade",
    motionDuration: 600,
  }),
  preset("News Condensed", {
    font: "Oswald",
    weight: 650,
    size: 5.5,
    background: true,
    highlight: "#17415d",
    color: "#ffffff",
    radius: 6,
    textCase: "upper",
    paddingX: 48,
    paddingY: 18,
    animation: "slide-left",
    motionDuration: 360,
  }),
];
export function studioPlacement(
  style: StudioStyle,
  position: StudioStyle["position"],
): StudioStyle {
  if (position === "custom") return { ...style, position };
  return {
    ...style,
    position,
    x: 50,
    y: { top: 18, middle: 50, bottom: 84 }[position],
  };
}
export function validateStudioStyle(style: StudioStyle) {
  if (
    !style ||
    typeof style.preset !== "string" ||
    style.preset.length > 40 ||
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
    ].some((value) => typeof value !== "boolean")
  )
    throw new Error("This caption style is not valid.");
  if (
    !STUDIO_FONTS.includes(style.font) ||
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
    [style.size, 2.5, 12],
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
    [style.rotation, -20, 20],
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
    ![0, 1, 3, 5, 8].includes(style.wordsPerCaption)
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
            key === "removePunctuation" ||
            key === "removeFillerWords" ||
            key === "closeGaps"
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
    throw new Error("This studio currently supports videos up to 60 minutes.");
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
  "Montserrat",
  "Poppins",
  "Rubik",
] as const;
const SERIF_FONTS: readonly string[] = [
  "Georgia",
  "Times New Roman",
  "Palatino Linotype",
  "Cambria",
  "Playfair Display",
];
const MONO_FONTS: readonly string[] = ["Courier New", "Consolas"];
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
  const requested = [fonts.load(signature, "Make every word count.")];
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
) {
  let active = activeStudioCues(document, time);
  if (!active.length && style.closeGaps) {
    // Close gaps: hold the previous caption until the next one starts.
    const previous = [...document.cues].filter((cue) => cue.start !== null && cue.end !== null && cue.end <= time).pop();
    const next = document.cues.find((cue) => cue.start !== null && cue.start > time);
    if (previous && next && next.start! - previous.end! <= 1500) active = [previous];
  }
  if (!active.length) return;
  let original = active.map((cue) => plainCaption(cue.text)).join("\n");
  if (style.removeFillerWords)
    original = original.replace(/\b(um+|uh+|erm+|hmm+|like|you know)\b[,.]?\s*/gi, "").replace(/\s{2,}/g, " ").trim();
  if (style.removePunctuation)
    original = original.replace(/[.,!?;:\u2026\u061F\u06D4\u0964]+(?=\s|$)/g, "");
  if (style.wordsPerCaption > 0) {
    const words = original.split(/\s+/).filter(Boolean);
    if (words.length > style.wordsPerCaption) {
      const start = Math.min(...active.map((c) => c.start!));
      const end = Math.max(...active.map((c) => c.end!));
      const progress = end > start ? Math.min(0.999, Math.max(0, (time - start) / (end - start))) : 0;
      const groups = Math.ceil(words.length / style.wordsPerCaption);
      const group = Math.min(groups - 1, Math.floor(progress * groups));
      original = words.slice(group * style.wordsPerCaption, (group + 1) * style.wordsPerCaption).join(" ");
    }
  }
  const transform = (value: string) =>
    style.textCase === "upper"
      ? value.toLocaleUpperCase()
      : style.textCase === "lower"
        ? value.toLocaleLowerCase()
        : value;
  const text = transform(original);
  const rtl = /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(
    text.match(/\p{L}/u)?.[0] ?? "",
  );
  const highlights = style.wordHighlight
    ? studioWordSpans(active, alignment, time).map((span) => ({
        from: transform(original.slice(0, span.from)).length,
        to: transform(original.slice(0, span.to)).length,
      }))
    : [];
  const base = Math.min(width, height),
    minimum = Math.max(10, base * 0.025);
  let size = Math.max(minimum, (base * style.size) / 100),
    lines: string[] = [];
  ctx.save();
  try {
    for (; size >= minimum; size -= 1) {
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
      lines = wrapCaption(
        text,
        (width * style.maxWidth) / 100 - (size * style.paddingX) / 50,
        (value) => ctx.measureText(value).width,
      );
      if (lines.length <= style.maxLines || !style.fit) break;
    }
    if (size < minimum || lines.length > style.maxLines)
      throw new Error(
        `This caption cannot fit in ${style.maxLines} readable lines. Shorten or split it, or adjust text size and layout.`,
      );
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
    ctx.globalAlpha = style.opacity * motion.opacity;
    const lineHeight =
        size * (rtl ? Math.max(1.38, style.lineHeight) : style.lineHeight),
      widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const boxWidth = widest + (size * style.paddingX) / 50,
      boxHeight = lineHeight * lines.length + (size * style.paddingY) / 50;
    const angle = (style.rotation * Math.PI) / 180,
      boundWidth =
        Math.abs(boxWidth * Math.cos(angle)) +
        Math.abs(boxHeight * Math.sin(angle)),
      boundHeight =
        Math.abs(boxWidth * Math.sin(angle)) +
        Math.abs(boxHeight * Math.cos(angle));
    const margin = base * 0.03;
    if (boundWidth > width - margin * 2 || boundHeight > height - margin * 2)
      throw new Error(
        "This layout extends beyond the video. Reduce size, padding or rotation.",
      );
    const x =
      margin +
      boundWidth / 2 +
      ((width - margin * 2 - boundWidth) * style.x) / 100;
    const y = Math.min(
      height - margin - boundHeight / 2,
      Math.max(margin + boundHeight / 2, (height * style.y) / 100),
    );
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
    const safeX = Math.min(
      width - margin - halfWidth,
      Math.max(margin + halfWidth, x + motion.x * size),
    );
    const safeY = Math.min(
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
      const y = (index - (lines.length - 1) / 2) * lineHeight;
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
        if (style.gradient && !style.background) {
          const grad = ctx.createLinearGradient(-widest / 2, 0, widest / 2, 0);
          grad.addColorStop(0, style.templateColor);
          grad.addColorStop(1, style.gradientColor);
          ctx.fillStyle = grad;
        } else ctx.fillStyle = style.color;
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
        drawStudioHighlightedLine(
          ctx,
          line,
          left,
          y,
          size,
          lineHeight,
          style.color,
          style.wordColor,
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
