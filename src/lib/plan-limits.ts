// Free vs Premium plan limits for AENural tools.
//
// Single source of truth for the plan approved 2026-11-22:
// Free ($0): 12 major tools with limits, 17 small tools unlimited.
// Premium ($20 one-time in code): 12 major tools unlimited, advanced
// features on small tools.
//
// Enforcement honesty: most tools process locally in the browser, so these
// limits are UI-level (upload caps, feature locks, daily counters in
// browser storage). They are NOT server-enforced and can be bypassed by
// clearing browser storage. Only Auto Caption Generator is server-enforced
// (see caption-policy.ts and server/membership/service.mjs).
//
// Limits bind ONLY when membership is enabled. When membership is off the
// tools stay open exactly as today (see resolvePlanTier): no free user is
// ever capped while there is no way to buy Premium.

export type PlanTier = "free" | "premium";

// The 12 major tools (4 AI-model + 8 video), by route.
export const MAJOR_TOOL_ROUTES = [
  "/tools/auto-caption-generator",
  "/tools/ai-eye-contact",
  "/tools/free-audio-to-text-converter-online",
  "/tools/lyrics-to-captions",
  "/tools/video-compressor",
  "/tools/video-cropper",
  "/tools/compress-video-to-10mb",
  "/tools/compress-mp4",
  "/tools/reduce-video-file-size",
  "/tools/compress-video-for-whatsapp",
  "/tools/mov-compressor",
  "/tools/srt-to-mp4",
] as const;

// The 17 small tools (Green Screen + Compress Image + 15 subtitle tools).
export const SMALL_TOOL_ROUTES = [
  "/tools/free-green-screen-remover",
  "/tools/compress-image-to-20kb",
  "/tools/srt-timing-adjuster",
  "/tools/srt-merger",
  "/tools/srt-splitter",
  "/tools/srt-editor",
  "/tools/subtitle-sync-fixer",
  "/tools/subtitle-overlap-fixer",
  "/tools/srt-to-vtt",
  "/tools/vtt-to-srt",
  "/tools/srt-to-txt",
  "/tools/ass-to-srt",
  "/tools/srt-to-ass",
  "/tools/srt-to-json",
  "/tools/vtt-to-txt",
  "/tools/sbv-to-srt",
  "/tools/srt-to-sbv",
] as const;

export type ToolPlan = "major" | "small";
export function toolPlan(route: string): ToolPlan | null {
  if ((MAJOR_TOOL_ROUTES as readonly string[]).includes(route)) return "major";
  if ((SMALL_TOOL_ROUTES as readonly string[]).includes(route)) return "small";
  return null;
}

// --- Shared video-tool limits (the 8 video tools share one daily quota) ---

export const VIDEO_FREE_DAILY_LIMIT = 3;
export const VIDEO_FREE_MAX_BYTES = 100 * 1024 * 1024;
export const VIDEO_PREMIUM_MAX_BYTES = 500 * 1024 * 1024;
export const VIDEO_FREE_MAX_HEIGHT = 1080;
export const VIDEO_PREMIUM_MAX_HEIGHT = 2160;

export type VideoLimits = {
  dailyLimit: number | null;
  maxBytes: number;
  maxHeight: number;
  quality: "standard" | "best";
};
export function videoLimits(tier: PlanTier): VideoLimits {
  return tier === "premium"
    ? { dailyLimit: null, maxBytes: VIDEO_PREMIUM_MAX_BYTES, maxHeight: VIDEO_PREMIUM_MAX_HEIGHT, quality: "best" }
    : { dailyLimit: VIDEO_FREE_DAILY_LIMIT, maxBytes: VIDEO_FREE_MAX_BYTES, maxHeight: VIDEO_FREE_MAX_HEIGHT, quality: "standard" };
}

// --- AI Eye Contact ---
// The device capability (30 s CPU / 120 s GPU) still caps everyone: Free is
// capped at 30 s even on a GPU, Premium gets the full capability up to 2 min.

export type EyeContactLimits = { maxSeconds: number; fineTuning: boolean };
export function eyeContactLimits(tier: PlanTier, capabilitySeconds: number): EyeContactLimits {
  return tier === "premium"
    ? { maxSeconds: Math.min(120, capabilitySeconds), fineTuning: true }
    : { maxSeconds: 30, fineTuning: false };
}

// --- Audio to Text (Whisper) ---

export type AudioToTextLimits = {
  quality: "fast" | "accurate";
  translation: boolean;
  minutesPerDay: number | null;
  maxHoursPerRecording: number;
};
export function audioToTextLimits(tier: PlanTier): AudioToTextLimits {
  return tier === "premium"
    ? { quality: "accurate", translation: true, minutesPerDay: null, maxHoursPerRecording: 5 }
    : { quality: "fast", translation: false, minutesPerDay: 30, maxHoursPerRecording: 5 };
}

// --- Lyrics to Captions ---

export type LyricsLimits = { perDay: number | null; captionLength: "phrases" | "words" };
export function lyricsLimits(tier: PlanTier): LyricsLimits {
  return tier === "premium"
    ? { perDay: null, captionLength: "words" }
    : { perDay: 1, captionLength: "phrases" };
}

// --- SRT to MP4 ---

export const SRT_FREE_DAILY_LIMIT = 1;

export type SrtToMp4Limits = {
  perDay: number | null;
  backdrops: ReadonlyArray<"black" | "white">;
  maxSeconds: number;
};
export function srtToMp4Limits(tier: PlanTier): SrtToMp4Limits {
  // Premium timeline is 300 s (5 min) — a chosen value, not a format limit.
  // Verify with an end-to-end render, playback and resource check before launch.
  return tier === "premium"
    ? { perDay: null, backdrops: ["black", "white"], maxSeconds: 300 }
    : { perDay: 1, backdrops: ["black"], maxSeconds: 120 };
}

// --- Green Screen Remover (small tool: unlimited use, Premium adds features) ---

export type GreenScreenLimits = {
  colors: ReadonlyArray<"green" | "blue">;
  edgeRefinement: boolean;
  transparentPng: boolean;
};
export function greenScreenLimits(tier: PlanTier): GreenScreenLimits {
  return tier === "premium"
    ? { colors: ["green", "blue"], edgeRefinement: true, transparentPng: true }
    : { colors: ["green"], edgeRefinement: false, transparentPng: false };
}

// --- Compress Image to 20KB (small tool: unlimited use, Premium adds features) ---

export type CompressImageLimits = { batch: boolean; formats: ReadonlyArray<"jpeg" | "webp"> };
export function compressImageLimits(tier: PlanTier): CompressImageLimits {
  return tier === "premium"
    ? { batch: true, formats: ["jpeg", "webp"] }
    : { batch: false, formats: ["jpeg"] };
}

// --- SRT Merger (small tool: unlimited use, Premium raises the file cap) ---

export type MergerLimits = { maxFiles: number };
export function mergerLimits(tier: PlanTier): MergerLimits {
  return tier === "premium" ? { maxFiles: 10 } : { maxFiles: 3 };
}

// --- Subtitle format converters (small tools: unlimited use, Premium adds batch) ---

export type ConverterLimits = { batch: boolean };
export function converterLimits(tier: PlanTier): ConverterLimits {
  return tier === "premium" ? { batch: true } : { batch: false };
}

// --- When limits bind ---

export type PlanEnforcement = { tier: PlanTier; limitsApply: boolean };
export function resolvePlanTier(input: { membershipEnabled: boolean; premium: boolean | null }): PlanEnforcement {
  if (!input.membershipEnabled) return { tier: "free", limitsApply: false };
  return input.premium ? { tier: "premium", limitsApply: true } : { tier: "free", limitsApply: true };
}

// --- Daily counters (UI-level, browser storage; bypassable by clearing it) ---

export type QuotaStore = {
  get(key: string): string | null;
  set(key: string, value: string): void;
};

export function utcDay(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function dailyUsed(store: QuotaStore | null, key: string, now = new Date()): number {
  if (!store) return 0;
  const raw = store.get(`aenural-quota:${utcDay(now)}:${key}`);
  const parsed = raw === null ? 0 : Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function recordDailyUse(store: QuotaStore | null, key: string, amount = 1, now = new Date()): number {
  const used = dailyUsed(store, key, now) + amount;
  store?.set(`aenural-quota:${utcDay(now)}:${key}`, String(used));
  return used;
}

export function dailyRemaining(dailyLimit: number | null, used: number): number | null {
  return dailyLimit === null ? null : Math.max(0, dailyLimit - used);
}

// Audio-to-Text counts MINUTES per day, not jobs: a 5-minute recording uses
// 5 of the 30 free minutes. The stored value is the total minutes used today.
export const AUDIO_MINUTES_KEY = "audio-minutes";
export function audioMinutesUsed(store: QuotaStore | null, now = new Date()): number {
  if (!store) return 0;
  const raw = store.get(`aenural-quota:${utcDay(now)}:${AUDIO_MINUTES_KEY}`);
  const parsed = raw === null ? 0 : Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function recordAudioMinutes(store: QuotaStore | null, minutes: number, now = new Date()): number {
  const used = audioMinutesUsed(store, now) + minutes;
  store?.set(`aenural-quota:${utcDay(now)}:${AUDIO_MINUTES_KEY}`, String(used));
  return used;
}

export function localStorageQuotaStore(): QuotaStore | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const storage = window.localStorage;
    return {
      get: (key) => storage.getItem(key),
      set: (key, value) => {
        storage.setItem(key, value);
      },
    };
  } catch {
    return null;
  }
}
