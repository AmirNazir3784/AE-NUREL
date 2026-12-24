"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ComponentType } from "react";
import { Icon } from "@/components/ui/icon";
import { FocusedToolContent } from "./inspector-ui";
import { LongVideoClipMaker } from "./long-video-clip-maker";
import { STUDIO_ACCEPT, validateStudioFile } from "./studio-limits";
import type { VideoFraming } from "./studio-framing";
import css from "./caption-entry.module.css";
import gallery from "./style-presets.module.css";
import "./style-fonts.module.css";

type Workflow = "captions" | "burn";
type EditorProps = { autoSpeech?: boolean; transcriptionAvailable?: boolean; embedded?: boolean; initialFile?: File; accessEnabled?: boolean; freeFeatures?: boolean; initialProjectId?: string; initialFraming?: VideoFraming; workflow?: Workflow };
type StyleCard = {
  name: string; note: string; badge: string; label: string; deco: string;
  font: string; weight: number; italic: boolean; color: string;
  background: boolean; highlight: string; backgroundOpacity: number; radius: number;
  outline: number; outlineColor: string; textCase: string; letterSpacing: number;
  wordColor: string; wordBackground: boolean; wordBackgroundColor: string;
  gradient: boolean; templateColor: string; gradientColor: string;
  size: number; lineHeight: number;
  lines: readonly (readonly (readonly [string, string?])[])[];
};
// Entry showcase (Faisal, 2026-12-24): same video-sized box/frame as the
// old demo video, with one caption style showing inside it at a time,
// rotating fast through the 40 original presets. The rendered order is
// Podcast Pill (1st), Luxury Editorial (2nd), Modern SaaS Glass (3rd),
// Kinetic Hook (4th), then the remaining 36. Podcast Pill and Kinetic
// Hook hold a little longer so Faisal can actually see those two named
// positions; every other preset moves fast. No card
// name/description/counter outside the box. Values mirror
// STUDIO_PRESETS / PRESET_SAMPLES in the editor.
const STYLE_CARDS: readonly StyleCard[] = [
  { name: "Podcast Pill", note: "Yellow pill spoken word", badge: "", label: "03. PODCAST PILL", deco: "", font: "Inter", weight: 800, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#111111", wordBackground: true, wordBackgroundColor: "#ffe600", gradient: false, templateColor: "#ffe600", gradientColor: "#ec4899", size: 6.1, lineHeight: 1.2, lines: [[["Never miss a"]], [["single", "hl"], [" detail"]]] },
  { name: "Luxury Editorial", note: "Quiet luxury, italic accent", badge: "", label: "01. LUXURY EDITORIAL", deco: "", font: "Inter", weight: 400, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#f3e5c3", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#e8dcc3", gradientColor: "#ec4899", size: 5.6, lineHeight: 1.22, lines: [[["we build "], ["systems", "serif-i"]], [["that scale"]]] },
  { name: "Modern SaaS Glass", note: "Dark glass, blue keyword", badge: "", label: "02. MODERN SAAS GLASS", deco: "", font: "Inter", weight: 700, italic: false, color: "#ffffff", background: true, highlight: "#111827", backgroundOpacity: 0.58, radius: 42.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#3b82f6", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#2f7bff", gradientColor: "#ec4899", size: 5.7, lineHeight: 1.22, lines: [[["Design your"]], [["workflow", "hl"], [" faster"]]] },
  { name: "Kinetic Hook", note: "Huge caps, orange keyword", badge: "", label: "04. KINETIC HOOK", deco: "", font: "Montserrat", weight: 900, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0.0, outlineColor: "#000000", textCase: "upper", letterSpacing: 0, wordColor: "#ff4d00", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ff4d00", gradientColor: "#ec4899", size: 7.8, lineHeight: 1.04, lines: [[["STOP"]], [["SCROLLING", "hl"]], [["NOW"]]] },
  { name: "Hormozi Neon", note: "Bold caps, neon green word", badge: "", label: "05. HORMOZI NEON", deco: "", font: "Montserrat", weight: 900, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0.0, outlineColor: "#000000", textCase: "upper", letterSpacing: 0, wordColor: "#00ff66", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#00ff66", gradientColor: "#ec4899", size: 7.1, lineHeight: 1.08, lines: [[["MAKE EVERY"]], [["SECOND", "hl"], [" COUNT"]]] },
  { name: "Documentary Cinema", note: "Serif cinema title", badge: "", label: "06. DOCUMENTARY CINEMA", deco: "", font: "Playfair Display", weight: 600, italic: false, color: "#fff8ec", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 3.0, wordColor: "#e7c873", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#d6b25e", gradientColor: "#ec4899", size: 5.7, lineHeight: 1.28, lines: [[["THE UNTOLD"]], [["STORY BEGINS"]]] },
  { name: "Creator Handwritten", note: "Purple marker keyword", badge: "", label: "07. CREATOR HANDWRITTEN", deco: "", font: "Caveat", weight: 700, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: true, wordBackgroundColor: "#7c3aed", gradient: false, templateColor: "#8b5cf6", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.18, lines: [[["Here is the ", "", ], ["\u21aa", "arrow"]], [["secret", "hl"], [" trick"]]] },
  { name: "Minimal Cyber", note: "Mono, cyan tech highlight", badge: "", label: "08. MINIMAL CYBER", deco: "", font: "Geist Mono", weight: 700, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 2.0, wordColor: "#67e8f9", wordBackground: true, wordBackgroundColor: "#164e63", gradient: false, templateColor: "#22d3ee", gradientColor: "#ec4899", size: 5.6, lineHeight: 1.25, lines: [[["[01] "], ["AUTOMATE", "hl"]], [["YOUR GROWTH"]]] },
  { name: "Retro VHS", note: "Yellow VHS caps", badge: "", label: "09. RETRO VHS", deco: "play", font: "Montserrat", weight: 900, italic: false, color: "#ffe600", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0.0, outlineColor: "#000000", textCase: "upper", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#00e676", gradientColor: "#ec4899", size: 6.8, lineHeight: 1.1, lines: [[["THIS CHANGED"]], [["EVERYTHING"]]] },
  { name: "Breaking News", note: "White news strip, red word", badge: "", label: "10. BREAKING NEWS", deco: "live", font: "Oswald", weight: 700, italic: false, color: "#111827", background: true, highlight: "#ffffff", backgroundOpacity: 1.0, radius: 5.0, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 0, wordColor: "#dc2626", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#dc2626", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.15, lines: [[["MARKET SHIFT EXPLAINED"]]] },
  { name: "3D Comic Pop", note: "Comic pink 3D shadow", badge: "", label: "11. 3D COMIC POP", deco: "", font: "Anton", weight: 400, italic: true, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 5.0, outlineColor: "#111111", textCase: "upper", letterSpacing: 0, wordColor: "#f9a8d4", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ec4899", gradientColor: "#ec4899", size: 7.4, lineHeight: 1.05, lines: [[["WAIT FOR"]], [["THE ENDING!"]]] },
  { name: "Karaoke Gradient", note: "Orange to pink gradient", badge: "", label: "12. KARAOKE GRADIENT", deco: "", font: "Poppins", weight: 800, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: true, templateColor: "#ff7a00", gradientColor: "#ec4899", size: 6.2, lineHeight: 1.18, lines: [[["Watch how", "grad"]], [["this works"]]] },
  { name: "Apple Notes", note: "Clean white notes card", badge: "", label: "13. APPLE NOTES", deco: "notes", font: "Inter", weight: 500, italic: false, color: "#111827", background: true, highlight: "#ffffff", backgroundOpacity: 1.0, radius: 36.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#d97706", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#fbbf24", gradientColor: "#ec4899", size: 5.6, lineHeight: 1.25, lines: [[["3 rules I wish I"]], [["knew sooner"]]] },
  { name: "Luxury Gold Serif", note: "Gold serif caps", badge: "", label: "14. LUXURY GOLD SERIF", deco: "", font: "Playfair Display", weight: 700, italic: false, color: "#e8c877", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 2.0, wordColor: "#fff0b3", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#d4af37", gradientColor: "#ec4899", size: 6.2, lineHeight: 1.2, lines: [[["ELEVATE"]], [["YOUR BRAND"]]] },
  { name: "Sticker Cutout", note: "White sticker outline", badge: "", label: "15. STICKER CUTOUT", deco: "", font: "Montserrat", weight: 900, italic: false, color: "#111827", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 13.0, outlineColor: "#ffffff", textCase: "upper", letterSpacing: 0, wordColor: "#2563eb", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#2563eb", gradientColor: "#ec4899", size: 7.0, lineHeight: 1.08, lines: [[["THIS IS"]], [["CRAZY!", "hl"]]] },
  { name: "Subtle Lyric", note: "Soft lyric captions", badge: "", label: "16. SUBTLE LYRIC", deco: "", font: "Inter", weight: 600, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#cbd5e1", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#cbd5e1", gradientColor: "#ec4899", size: 5.4, lineHeight: 1.3, lines: [[["Keep moving forward"]], [["every single day", "muted"]]] },
  { name: "TikTok", note: "White box, pink keyword", badge: "", label: "TIKTOK \\u2022 TIKTOK SANS", deco: "", font: "Rubik", weight: 800, italic: false, color: "#111827", background: true, highlight: "#ffffff", backgroundOpacity: 1.0, radius: 28.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#111827", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#111827", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.2, lines: [[["How to grow fast"]], [["in 2026"]]] },
  { name: "Instagram Reels", note: "Purple pill keyword", badge: "", label: "INSTAGRAM REELS \\u2022 INTER", deco: "", font: "Inter", weight: 700, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: true, wordBackgroundColor: "#7c3aed", gradient: false, templateColor: "#8b5cf6", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.22, lines: [[["build a "], ["brand", "hl"]], [["people trust"]]] },
  { name: "YouTube Shorts", note: "Bold caps, yellow keyword", badge: "", label: "YOUTUBE SHORTS \\u2022 ROBOTO", deco: "", font: "Montserrat", weight: 900, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0.0, outlineColor: "#000000", textCase: "upper", letterSpacing: 0, wordColor: "#ffe600", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ffe600", gradientColor: "#ec4899", size: 6.8, lineHeight: 1.1, lines: [[["THIS ONE "], ["MISTAKE", "hl"]], [["COSTS YOU"]]] },
  { name: "Facebook Reels", note: "Navy bar, yellow word", badge: "", label: "FACEBOOK REELS \\u2022 HELVETICA", deco: "top-yellow", font: "Inter", weight: 700, italic: false, color: "#ffffff", background: true, highlight: "#0b1f3a", backgroundOpacity: 0.96, radius: 6.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ffd60a", gradientColor: "#ec4899", size: 5.8, lineHeight: 1.22, lines: [[["Watch this before"]], [["you post"]]] },
  { name: "LinkedIn", note: "Professional navy card", badge: "", label: "LINKEDIN \\u2022 SEGOE UI / INTER", deco: "bottom-blue", font: "Inter", weight: 700, italic: false, color: "#ffffff", background: true, highlight: "#0a2540", backgroundOpacity: 0.98, radius: 8.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#0a66c2", gradientColor: "#ec4899", size: 5.7, lineHeight: 1.25, lines: [[["3 lessons from"]], [["scaling a team"]]] },
  { name: "X", note: "Clean bold, blue keyword", badge: "", label: "X (TWITTER) \\u2022 CHIRP / SF PRO", deco: "", font: "Inter", weight: 800, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#1d9bf0", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#1d9bf0", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.22, lines: [[["Nobody is talking"]], [["about this "], ["shift", "hl"]]] },
  { name: "Snapchat", note: "Black translucent bar", badge: "", label: "SNAPCHAT SPOTLIGHT \\u2022 AVENIR NEXT", deco: "", font: "Inter", weight: 600, italic: false, color: "#ffffff", background: true, highlight: "#000000", backgroundOpacity: 0.72, radius: 5.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ffffff", gradientColor: "#ec4899", size: 5.5, lineHeight: 1.25, lines: [[["Wait until you see"]], [["what happens next"]]] },
  { name: "Pinterest", note: "Aesthetic serif italic", badge: "", label: "PINTEREST IDEA PIN \\u2022 PLAYFAIR + DM SANS", deco: "", font: "Playfair Display", weight: 600, italic: true, color: "#fff8ec", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#f3d27a", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#e60023", gradientColor: "#ec4899", size: 6.2, lineHeight: 1.2, lines: [[["aesthetic", "serif-i"]], [["WORKSPACE SETUP", "small"]]] },
  { name: "YouTube Long-form", note: "Classic subtitle box", badge: "", label: "YOUTUBE LONG-FORM \\u2022 16:9", deco: "", font: "Inter", weight: 600, italic: false, color: "#ffffff", background: true, highlight: "#000000", backgroundOpacity: 0.78, radius: 8.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffe600", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ff0033", gradientColor: "#ec4899", size: 4.9, lineHeight: 1.3, lines: [[["The exact framework behind viral growth", "small"]]] },
  { name: "Spotify Podcast", note: "Podcast green accent", badge: "", label: "SPOTIFY VIDEO PODCAST \\u2022 16:9", deco: "dot", font: "Inter", weight: 700, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#1db954", gradientColor: "#ec4899", size: 5.5, lineHeight: 1.28, lines: [[["Building something people love"]], [["takes years of patience", "muted"]]] },
  { name: "Threads", note: "Dark glass pill", badge: "", label: "THREADS \\u2022 4:5 FEED", deco: "", font: "Inter", weight: 600, italic: false, color: "#ffffff", background: true, highlight: "#111111", backgroundOpacity: 0.68, radius: 42.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#d6d6d6", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#ffffff", gradientColor: "#ec4899", size: 5.5, lineHeight: 1.28, lines: [[["honestly, most creators"]], [["overthink this part"]]] },
  { name: "WhatsApp Status", note: "Dark teal status bar", badge: "", label: "WHATSAPP STATUS \\u2022 9:16 FULL", deco: "top-green", font: "Inter", weight: 600, italic: false, color: "#ffffff", background: true, highlight: "#0b2e2a", backgroundOpacity: 0.96, radius: 5.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#25d366", gradientColor: "#ec4899", size: 5.5, lineHeight: 1.28, lines: [[["Quick update before"]], [["tomorrow's launch \u{1F680}"]]] },
  { name: "TikTok Proxima", note: "Bold white, cyan keyword", badge: "", label: "TIKTOK \\u2022 PROXIMA NOVA", deco: "", font: "Rubik", weight: 800, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#22d3ee", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#22d3ee", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.2, lines: [[["Stop scrolling"]], [["if you "], ["edit", "hl"]]] },
  { name: "Instagram Serif", note: "Cream serif italic", badge: "", label: "INSTAGRAM \\u2022 SF PRO + SERIF", deco: "", font: "Playfair Display", weight: 600, italic: true, color: "#fff6e5", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#f3d27a", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#f3d27a", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.22, lines: [[["the secret to"]], [["effortless growth", "serif-i"]]] },
  { name: "YouTube Poppins", note: "Poppins, red pill keyword", badge: "", label: "YOUTUBE SHORTS \\u2022 POPPINS", deco: "", font: "Poppins", weight: 800, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: true, wordBackgroundColor: "#ff0033", gradient: false, templateColor: "#ff0033", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.2, lines: [[["3 Tricks To"]], [["Double", "hl"], [" Views"]]] },
  { name: "Facebook Jakarta", note: "Navy glass, blue accent", badge: "", label: "FACEBOOK \\u2022 PLUS JAKARTA SANS", deco: "left-blue", font: "Plus Jakarta Sans", weight: 700, italic: false, color: "#ffffff", background: true, highlight: "#0f2748", backgroundOpacity: 0.92, radius: 22.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#1877f2", gradientColor: "#ec4899", size: 5.8, lineHeight: 1.24, lines: [[["Here is what"]], [["nobody tells you"]]] },
  { name: "Podcast Clip", note: "Poppins, purple pill word", badge: "", label: "PODCAST CLIP \\u2022 POPPINS PILL", deco: "", font: "Poppins", weight: 700, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#ffffff", wordBackground: true, wordBackgroundColor: "#7c3aed", gradient: false, templateColor: "#8b5cf6", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.22, lines: [[["Here is what"]], [["nobody", "hl"], [" tells you"]]] },
  { name: "Documentary Cinzel", note: "Cinzel-style serif caps", badge: "", label: "DOCUMENTARY \\u2022 CINZEL SERIF", deco: "", font: "Cinzel", weight: 700, italic: false, color: "#fff8ec", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 4.0, wordColor: "#e7c873", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#c9a86a", gradientColor: "#ec4899", size: 5.8, lineHeight: 1.3, lines: [[["THE HIDDEN"]], [["TRUTH REVEALED"]]] },
  { name: "Finance B2B", note: "Mono, teal finance highlight", badge: "", label: "FINANCE & B2B \\u2022 GEIST MONO", deco: "", font: "Geist Mono", weight: 700, italic: false, color: "#ffffff", background: true, highlight: "#0b1f3a", backgroundOpacity: 0.92, radius: 22.0, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 2.0, wordColor: "#2dd4bf", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#2dd4bf", gradientColor: "#ec4899", size: 5.5, lineHeight: 1.28, lines: [[["[01] "], ["COMPOUNDING", "hl"]], [["BEATS TIMING"]]] },
  { name: "Fitness Hype", note: "Anton caps, lime keyword", badge: "", label: "FITNESS & HYPE \\u2022 ANTON CAPS", deco: "", font: "Anton", weight: 400, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0.0, outlineColor: "#000000", textCase: "upper", letterSpacing: 0, wordColor: "#a3e635", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#a3e635", gradientColor: "#ec4899", size: 7.8, lineHeight: 1.05, lines: [[["NO "], ["EXCUSES", "hl"]], [["TODAY"]]] },
  { name: "Real Estate", note: "Cormorant-style gold serif", badge: "", label: "REAL ESTATE \\u2022 CORMORANT + SANS", deco: "", font: "Cormorant Garamond", weight: 600, italic: false, color: "#f5e9d3", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 1.0, wordColor: "#e7c873", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#c9a86a", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.22, lines: [[["$4.5M Modern Villa"]], [["BEVERLY HILLS \u2022 TOUR", "small"]]] },
  { name: "E-commerce UGC", note: "Rubik, yellow pill word", badge: "", label: "E-COMMERCE UGC \\u2022 RUBIK BOLD", deco: "", font: "Rubik", weight: 800, italic: false, color: "#ffffff", background: false, highlight: "#111827", backgroundOpacity: 1, radius: 20, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#111111", wordBackground: true, wordBackgroundColor: "#ffe600", gradient: false, templateColor: "#ffe600", gradientColor: "#ec4899", size: 6.0, lineHeight: 1.2, lines: [[["Stop "], ["wasting money", "hl"]], [["on cheap gear"]]] },
  { name: "Gaming", note: "Cyber cyan frame glow", badge: "", label: "GAMING & STREAM \\u2022 RAJDHANI CYBER", deco: "frame", font: "Rajdhani", weight: 700, italic: false, color: "#ecfeff", background: true, highlight: "#082f49", backgroundOpacity: 0.72, radius: 5.0, outline: 0, outlineColor: "#000000", textCase: "upper", letterSpacing: 2.0, wordColor: "#67e8f9", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#22d3ee", gradientColor: "#ec4899", size: 6.4, lineHeight: 1.15, lines: [[["CLUTCHING THE"]], [["FINAL ROUND!"]]] },
  { name: "Coaching", note: "Glass card, blue keyword", badge: "", label: "COACHING & COURSES \\u2022 PLUS JAKARTA", deco: "", font: "Plus Jakarta Sans", weight: 700, italic: false, color: "#ffffff", background: true, highlight: "#0f2a52", backgroundOpacity: 0.58, radius: 42.0, outline: 0, outlineColor: "#000000", textCase: "original", letterSpacing: 0, wordColor: "#60a5fa", wordBackground: false, wordBackgroundColor: "#000000", gradient: false, templateColor: "#3b82f6", gradientColor: "#ec4899", size: 5.8, lineHeight: 1.24, lines: [[["Step 1: "], ["Master", "hl"]], [["your offer first"]]] },
];

// Bigger entry specimen text that still fits every preset layout.
// The size is in cqi (percent of the entry box width, see .stylesDemo
// container-type in caption-entry.module.css), so it grows with the box
// on desktop and shrinks safely on mobile. Long specimen lines are
// allowed to wrap (entry CSS overrides the gallery nowrap rule), and
// the height cap accounts for those wrapped lines, so no preset is
// clipped or truncated at the sides, top or bottom.
function entrySpecimenFontCqi(card: StyleCard): number {
  const lineLengths = card.lines.map(line => line.reduce(
    (sum, [text, kind]) => sum + text.length * (kind === "small" ? 0.62 : 1), 0));
  const longest = Math.max(...lineLengths, 1);
  const caseFactor = card.textCase === "upper" ? 1.08 : 1;
  const spacingFactor = 1 + Math.max(0, card.letterSpacing) / 100;
  // Desired big size from the preset's own editor size.
  const desired = card.size * 1.55;
  // Width cap: fit the longest line, letting very long lines wrap at
  // roughly 18 characters instead of shrinking the whole specimen.
  const widthPercent = card.deco === "frame" ? 74 : card.background ? 78 : 86;
  const widthCap = widthPercent / (Math.min(longest, 18) * 0.6 * caseFactor * spacingFactor);
  const byWidth = Math.min(desired, widthCap);
  // Height cap: 16/9 box is 56.25cqi tall; stage padding plus the
  // specimen's own background/frame padding come out of that.
  const charsPerLine = Math.max(8, widthPercent / (byWidth * 0.6 * caseFactor * spacingFactor));
  const wrappedLines = lineLengths.reduce(
    (sum, length) => sum + Math.max(1, Math.ceil(length / charsPerLine)), 0)
    + (card.deco === "play" || card.deco === "live" ? 0.45 : 0);
  const heightBudget = 42 - (card.background ? 4 : 0) - (card.deco === "frame" ? 3 : 0);
  const heightCap = heightBudget / (wrappedLines * card.lineHeight * 1.06);
  return Math.max(5.4, Math.min(byWidth, heightCap, 12.4));
}

const features = [
  ["AI Captions", "Fast, editable, word timing"],
  ["Silence + Filler Removal", "Cut pauses, um, uh, you know"],
  ["Translation", "Captions in another language"],
  ["Speakers + Chapters", "Labels and YouTube chapters"],
] as const;

export function CaptionEntry({ transcriptionAvailable, projectId, accessEnabled = true, freeFeatures = false, workflow = "captions" }: {
  transcriptionAvailable: boolean; projectId?: string; accessEnabled?: boolean; freeFeatures?: boolean; workflow?: Workflow;
}) {
  const [editor, setEditor] = useState<{ View: ComponentType<EditorProps>; file: File; framing?: VideoFraming }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [clipOpen, setClipOpen] = useState(false);
  const [autoSpeech, setAutoSpeech] = useState(true);
  const [styleIndex, setStyleIndex] = useState(0);

  // Rotate the caption styles inside the video box one at a time, fast
  // through all 40. Podcast Pill (1st) and Kinetic Hook (4th) hold
  // longer so those named positions are actually seen; the rest move
  // every 750ms. Hover/focus must NOT pause the rotation: that froze
  // whatever later preset was showing (Faisal saw Minimal Cyber stuck)
  // and made the order look wrong. Returning to the tab restarts at
  // Podcast Pill so the sequence always starts from the first preset.
  useEffect(() => {
    const holdMs = styleIndex === 0 || styleIndex === 3 ? 1800 : 750;
    const timer = window.setTimeout(
      () => setStyleIndex(index => (index + 1) % STYLE_CARDS.length), holdMs);
    return () => window.clearTimeout(timer);
  }, [styleIndex]);
  useEffect(() => {
    const restart = () => { if (!document.hidden) setStyleIndex(0); };
    document.addEventListener("visibilitychange", restart);
    return () => document.removeEventListener("visibilitychange", restart);
  }, []);
  const opening = useRef(false);
  const depth = useRef(0);
  const uid = useId();

  async function openVideo(file: File, framing?: VideoFraming) {
    if (opening.current) return;
    opening.current = true;
    setLoading(true);
    setError("");
    try {
      const { CaptionStudio } = await import("./caption-studio");
      setEditor({ View: CaptionStudio, file, framing });
    } catch {
      setError("Couldn’t open the editor. Choose your video to try again.");
    } finally {
      opening.current = false;
      setLoading(false);
    }
  }

  function select(files: FileList | null) {
    if (opening.current) return;
    if (!files?.length) return;
    if (files.length !== 1) { setError("Choose one video at a time."); return; }
    try {
      validateStudioFile(files[0]);
      void openVideo(files[0]);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Choose a supported video.");
    }
  }

  if (editor) {
    const { View, file, framing } = editor;
    return <View autoSpeech={autoSpeech} embedded transcriptionAvailable={transcriptionAvailable} initialFile={file} initialFraming={framing}
      accessEnabled={accessEnabled} freeFeatures={freeFeatures} initialProjectId={accessEnabled ? projectId : undefined} workflow={workflow} />;
  }

  const captions = workflow === "captions";
  const showClipMaker = captions && !projectId;
  return (
    <section className={css.front} aria-label={captions ? "Caption Studio" : "Burn subtitles"}>
      <div className={css.card}>
        <figure className={`${css.demo} ${css.stylesDemo}`} data-nosnippet aria-label="Caption Styles">
          {(() => {
            const card = STYLE_CARDS[styleIndex];
            const specimenStyle: CSSProperties = {
              fontFamily: `"${card.font}", Inter, system-ui, sans-serif`,
              fontSize: `clamp(20px, ${entrySpecimenFontCqi(card).toFixed(2)}cqi, 54px)`,
              fontWeight: card.weight, fontStyle: card.italic ? "italic" : undefined,
              color: card.color, lineHeight: card.lineHeight,
              letterSpacing: card.letterSpacing ? `${card.letterSpacing / 100}em` : undefined,
              textTransform: card.textCase === "upper" ? "uppercase" : card.textCase === "lower" ? "lowercase" : undefined,
              WebkitTextStroke: card.outline ? `${card.outline / 6}px ${card.outlineColor}` : undefined,
              paintOrder: "stroke fill",
              textShadow: "0 3px 10px rgba(0,0,0,.55)",
              backgroundColor: card.background && !card.gradient
                ? `${card.highlight}${Math.round(card.backgroundOpacity * 255).toString(16).padStart(2, "0")}` : undefined,
              backgroundImage: card.gradient && card.background
                ? `linear-gradient(90deg, ${card.templateColor}, ${card.gradientColor})` : undefined,
              borderRadius: card.radius / 5,
              padding: card.background ? "10px 20px" : undefined,
            };
            return <>
              <span className={css.fontPill} aria-hidden="true">{card.font}</span>
              <div key={card.name} className={`${gallery.card} ${css.styleCard}`} aria-live="off">
                <span className={`${gallery.stage} ${css.styleStage}`} data-preset={card.name} data-entry-position={styleIndex + 1} aria-hidden="true">
                  <span className={`${gallery.specimen} ${css.styleSpecimen}`} data-deco={card.deco || undefined} style={specimenStyle}>
                    {card.deco === "play" && <span className={gallery.decoPlay}>PLAY ▶</span>}
                    {card.deco === "live" && <span className={gallery.decoLive}>LIVE UPDATE</span>}
                    {card.deco === "notes" && <span className={gallery.decoNotesBar} />}
                    {card.lines.map((line, i) => (
                      <span key={i} className={`${gallery.specLine} ${css.styleLine}`}>{line.map(([text, kind], j) => (
                        <span key={j} className={kind === "hl" ? gallery.spoken : kind ? gallery["seg-" + kind] : undefined}
                          style={kind === "hl" ? { color: card.wordColor, backgroundColor: card.wordBackground ? card.wordBackgroundColor : undefined } : undefined}>{text}</span>
                      ))}</span>
                    ))}
                  </span>
                </span>
              </div>
            </>;
          })()}
        </figure>

        <div className={css.drop}
          data-dragging={dragging || undefined}
          aria-busy={loading}
          onDragEnter={event => {
            event.preventDefault();
            if (!loading && event.dataTransfer.types.includes("Files")) {
              depth.current += 1;
              setDragging(true);
            }
          }}
          onDragOver={event => {
            event.preventDefault();
            event.dataTransfer.dropEffect = !loading && event.dataTransfer.types.includes("Files") ? "copy" : "none";
          }}
          onDragLeave={() => {
            depth.current = Math.max(0, depth.current - 1);
            if (!depth.current) setDragging(false);
          }}
          onDrop={event => {
            event.preventDefault();
            depth.current = 0;
            setDragging(false);
            select(event.dataTransfer.files);
          }}>
          {/* Native label activation opens the Windows file picker reliably
              (programmatic click on a hidden input did not). The input is
              visually hidden, never display:none. */}
          <input id={`${uid}-file`} className={css.fileInput} type="file" accept={STUDIO_ACCEPT} disabled={loading}
            onChange={event => { select(event.currentTarget.files); event.currentTarget.value = ""; }} />
          <span className={css.uploadIcon}><Icon name="upload" size={21} /></span>
          <div className={css.dropText}>
            <h2>{captions ? "Upload a video or audio" : "Upload a video to add subtitles"}</h2>
            <p id={`${uid}-hint`}>Drop a clip here, or choose a file from your device.</p>
          </div>
          <ul className={css.formats} aria-label="Accepted formats">
            {["MP4", "MKV", "MOV", "WEBM", "AVI", "WMV", "FLV", "MPEG", "TS", "MP3"].map(format => <li key={format}>{format}</li>)}
          </ul>
          <label className={`${css.choose} ${css.chooseLabel}`} htmlFor={`${uid}-file`}
            aria-describedby={`${uid}-hint`} aria-disabled={loading || undefined}>
            Choose file <Icon name="upload" size={16} />
          </label>
          {loading && <p className={css.feedback} role="status">Opening your video editor…</p>}
          {error && <p className={css.error} role="alert">{error}</p>}
        </div>

        {captions && !projectId && (freeFeatures || !accessEnabled) && <label className={css.scan}><input type="checkbox" checked={autoSpeech} onChange={e=>setAutoSpeech(e.target.checked)} /> Scan speech on this device for the Guide (first use downloads a model). Turn off to skip the scan.</label>}
        <ul className={css.features} aria-label={captions ? "Caption Studio features" : "Subtitle tools"}>
          {(captions ? features : [["Burn Subtitles", "Export a video with subtitles visible"], ["Editable subtitles", "Import an SRT or VTT file"]]).map(([label, detail]) =>
            <li key={label}><strong>{label}</strong><span>{detail}</span></li>)}
        </ul>

        <div className={css.actions}>
          <ul className={css.trust} aria-label="Upload details">
            {(freeFeatures || !accessEnabled ? ["Free", "No sign-up", "No watermark"] : ["Free to start", "Runs in your browser"]).map(label =>
              <li key={label}><Icon name="check" size={15} />{label}</li>)}
          </ul>
          {showClipMaker && <div className={css.ready}>
            <span className={css.clipIcon}><Icon name="check" size={17} /></span>
            <span><strong>Get Your Video Ready For Posting</strong><small>Captions, cuts and exports in one place</small></span>
          </div>}
          {showClipMaker && <div className={css.clip}>
            <button className={css.clipToggle} type="button" aria-expanded={clipOpen} aria-controls={`${uid}-clip`}
              onClick={() => setClipOpen(value => !value)}>
              <span className={css.clipIcon}><Icon name="scissors" size={17} /></span>
              <span><strong>Clip Maker</strong><small>Extract a clip from video</small></span>
              <Icon name="chevron" size={15} className={css.chevron} />
            </button>
            <div className={css.clipBody} id={`${uid}-clip`} hidden={!clipOpen}>
              {clipOpen && <FocusedToolContent><LongVideoClipMaker disabled={loading} onClip={openVideo} /></FocusedToolContent>}
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}
