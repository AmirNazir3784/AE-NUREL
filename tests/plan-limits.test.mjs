// Free vs Premium plan limits (approved 2026-11-22).
import { it } from "node:test";
import assert from "node:assert/strict";

const limits = await import("../src/lib/plan-limits.ts");

function memoryStore() {
  const map = new Map();
  return {
    get: (key) => (map.has(key) ? map.get(key) : null),
    set: (key, value) => {
      map.set(key, value);
    },
    raw: (key) => map.get(key),
  };
}

it("classifies 12 major and 17 small tools with no overlap", () => {
  assert.equal(limits.MAJOR_TOOL_ROUTES.length, 12);
  assert.equal(limits.SMALL_TOOL_ROUTES.length, 17);
  assert.equal(new Set(limits.MAJOR_TOOL_ROUTES).size, 12);
  assert.equal(new Set(limits.SMALL_TOOL_ROUTES).size, 17);
  const overlap = limits.MAJOR_TOOL_ROUTES.filter((route) => limits.SMALL_TOOL_ROUTES.includes(route));
  assert.deepEqual(overlap, []);
  assert.equal(limits.toolPlan("/tools/video-compressor"), "major");
  assert.equal(limits.toolPlan("/tools/auto-caption-generator"), "major");
  assert.equal(limits.toolPlan("/tools/srt-merger"), "small");
  assert.equal(limits.toolPlan("/tools/free-green-screen-remover"), "small");
  assert.equal(limits.toolPlan("/tools/unknown"), null);
});

it("caps shared video use at 3 a day, 100 MB and 1080p for Free", () => {
  const free = limits.videoLimits("free");
  assert.equal(free.dailyLimit, 3);
  assert.equal(free.maxBytes, 100 * 1024 * 1024);
  assert.equal(free.maxHeight, 1080);
  assert.equal(free.quality, "standard");
  const premium = limits.videoLimits("premium");
  assert.equal(premium.dailyLimit, null);
  assert.equal(premium.maxBytes, 500 * 1024 * 1024);
  assert.equal(premium.maxHeight, 2160);
  assert.equal(premium.quality, "best");
});

it("caps Eye Contact at 30 seconds for Free even on a GPU", () => {
  assert.deepEqual(limits.eyeContactLimits("free", 120), { maxSeconds: 30, fineTuning: false });
  assert.deepEqual(limits.eyeContactLimits("free", 30), { maxSeconds: 30, fineTuning: false });
  assert.deepEqual(limits.eyeContactLimits("premium", 120), { maxSeconds: 120, fineTuning: true });
  assert.deepEqual(limits.eyeContactLimits("premium", 30), { maxSeconds: 30, fineTuning: true });
});

it("splits Audio to Text, Lyrics and SRT to MP4 between Free and Premium", () => {
  assert.deepEqual(limits.audioToTextLimits("free"), {
    quality: "fast",
    translation: false,
    minutesPerDay: 30,
    maxHoursPerRecording: 5,
  });
  assert.deepEqual(limits.audioToTextLimits("premium"), {
    quality: "accurate",
    translation: true,
    minutesPerDay: null,
    maxHoursPerRecording: 5,
  });
  assert.deepEqual(limits.lyricsLimits("free"), { perDay: 1, captionLength: "phrases" });
  assert.deepEqual(limits.lyricsLimits("premium"), { perDay: null, captionLength: "words" });
  assert.deepEqual(limits.srtToMp4Limits("free"), { perDay: 1, backdrops: ["black"], maxSeconds: 120 });
  assert.equal(limits.SRT_FREE_DAILY_LIMIT, 1);
  assert.deepEqual(limits.srtToMp4Limits("premium"), {
    perDay: null,
    backdrops: ["black", "white"],
    // 300 s (5 min) is a chosen value, not a format limit — verify end to end.
    maxSeconds: 300,
  });
});

it("keeps small tools unlimited and only gates advanced features", () => {
  assert.deepEqual(limits.greenScreenLimits("free"), {
    colors: ["green"],
    edgeRefinement: false,
    transparentPng: false,
  });
  assert.deepEqual(limits.greenScreenLimits("premium"), {
    colors: ["green", "blue"],
    edgeRefinement: true,
    transparentPng: true,
  });
  assert.deepEqual(limits.compressImageLimits("free"), { batch: false, formats: ["jpeg"] });
  assert.deepEqual(limits.compressImageLimits("premium"), { batch: true, formats: ["jpeg", "webp"] });
  assert.deepEqual(limits.mergerLimits("free"), { maxFiles: 3 });
  assert.deepEqual(limits.mergerLimits("premium"), { maxFiles: 10 });
  assert.deepEqual(limits.converterLimits("free"), { batch: false });
  assert.deepEqual(limits.converterLimits("premium"), { batch: true });
});

it("binds limits only when membership is enabled", () => {
  assert.deepEqual(limits.resolvePlanTier({ membershipEnabled: false, premium: true }), {
    tier: "free",
    limitsApply: false,
  });
  assert.deepEqual(limits.resolvePlanTier({ membershipEnabled: false, premium: false }), {
    tier: "free",
    limitsApply: false,
  });
  assert.deepEqual(limits.resolvePlanTier({ membershipEnabled: true, premium: true }), {
    tier: "premium",
    limitsApply: true,
  });
  assert.deepEqual(limits.resolvePlanTier({ membershipEnabled: true, premium: false }), {
    tier: "free",
    limitsApply: true,
  });
  assert.deepEqual(limits.resolvePlanTier({ membershipEnabled: true, premium: null }), {
    tier: "free",
    limitsApply: true,
  });
});

it("counts daily use per UTC day and resets the next day", () => {
  const store = memoryStore();
  const today = new Date("2026-11-22T10:00:00Z");
  const tomorrow = new Date("2026-11-23T00:00:01Z");
  assert.equal(limits.dailyUsed(store, "video", today), 0);
  assert.equal(limits.recordDailyUse(store, "video", 1, today), 1);
  assert.equal(limits.recordDailyUse(store, "video", 1, today), 2);
  assert.equal(limits.dailyUsed(store, "video", today), 2);
  assert.equal(limits.dailyUsed(store, "lyrics", today), 0);
  assert.equal(limits.dailyUsed(store, "video", tomorrow), 0);
  assert.equal(limits.dailyRemaining(3, 2), 1);
  assert.equal(limits.dailyRemaining(3, 3), 0);
  assert.equal(limits.dailyRemaining(3, 9), 0);
  assert.equal(limits.dailyRemaining(null, 99), null);
});

it("treats a corrupt counter and a missing store as zero use", () => {
  const store = memoryStore();
  const today = new Date("2026-11-22T10:00:00Z");
  store.set("aenural-quota:2026-11-22:video", "not-a-number");
  assert.equal(limits.dailyUsed(store, "video", today), 0);
  assert.equal(limits.dailyUsed(null, "video", today), 0);
  assert.equal(limits.recordDailyUse(null, "video", 1, today), 1);
  assert.equal(limits.localStorageQuotaStore(), null);
});

it("counts Audio to Text use in minutes per UTC day", () => {
  const store = memoryStore();
  const today = new Date("2026-11-22T10:00:00Z");
  const tomorrow = new Date("2026-11-23T00:00:01Z");
  assert.equal(limits.audioMinutesUsed(store, today), 0);
  assert.equal(limits.recordAudioMinutes(store, 5, today), 5);
  assert.equal(limits.recordAudioMinutes(store, 2.5, today), 7.5);
  assert.equal(limits.audioMinutesUsed(store, today), 7.5);
  assert.equal(limits.dailyRemaining(30, 7.5), 22.5);
  assert.equal(limits.audioMinutesUsed(store, tomorrow), 0);
  assert.equal(limits.audioMinutesUsed(null, today), 0);
  assert.equal(limits.recordAudioMinutes(null, 5, today), 5);
  store.set("aenural-quota:2026-11-22:audio-minutes", "not-a-number");
  assert.equal(limits.audioMinutesUsed(store, today), 0);
});
