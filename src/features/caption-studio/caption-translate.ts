import type { EditorDocument } from "@/lib/subtitle-editor";
import { applyCueTranslations } from "../local-asr/translation-core";
import { resegmentCues, normalizeNames } from "../local-asr/caption-segmentation";

// 100-cue batches: large enough to stay quota-aware, small enough that a
// 23-minute video (~600 cues) never sends one huge slow request that times
// out or truncates. Failed batches split in half instead of retry-looping.
const BATCH = 100;
const BATCH_CHARS = 12000;
const BATCH_TIMEOUT_MS = 100_000;

export type CaptionTranslationEngine = "gemini" | "device";

export class CaptionTranslationError extends Error {
  code?: string;
  constructor(message: string, code?: string) { super(message); this.code = code; }
}

// Completed Gemini batches kept when translation pauses, so whichever
// engine the user picks next only finishes the missing cues and overall
// progress continues from the completed % instead of restarting at 0.
export type PartialCaptionTranslation = {
  translated: Array<{ id: string; text: string } | undefined>;
  done: number;
  percent: number;
};

// Gemini stopped (quota/timeout/wrong script): NOT an automatic switch.
// The caller pauses and asks the user first — switch to on-device, retry
// Gemini, or keep the original captions. Partial work rides along.
export class CaptionTranslationPausedError extends CaptionTranslationError {
  partial: PartialCaptionTranslation;
  constructor(message: string, code: string | undefined, partial: PartialCaptionTranslation) {
    super(message, code);
    this.partial = partial;
  }
}

// On-device M2M100 needs a concrete source language. When the user left
// "Auto-detect", guess from the script of the captions (Latin defaults to
// English); the user can always pick the exact source in the From select.
export function detectCaptionSource(text: string): string {
  const sample = text.slice(0, 4000);
  const scripts: Array<[RegExp, string]> = [
    [/[\u0900-\u097F]/u, "hi"], [/[\u0600-\u06FF]/u, "ur"],
    [/[\u0980-\u09FF]/u, "bn"], [/[\u0A00-\u0A7F]/u, "pa"],
    [/[\u0A80-\u0AFF]/u, "gu"], [/[\u0B80-\u0BFF]/u, "ta"],
    [/[\u0C00-\u0C7F]/u, "te"], [/[\u0C80-\u0CFF]/u, "kn"],
    [/[\u0D00-\u0D7F]/u, "ml"], [/[\u0400-\u04FF]/u, "ru"],
    [/[\u0370-\u03FF]/u, "el"], [/[\u0590-\u05FF]/u, "he"],
    [/[\u3040-\u30FF]/u, "ja"], [/[\uAC00-\uD7AF]/u, "ko"],
    [/[\u4E00-\u9FFF]/u, "zh"], [/[\u0E00-\u0E7F]/u, "th"],
  ];
  let best = "en"; let bestCount = 0;
  for (const [pattern, code] of scripts) {
    const count = (sample.match(new RegExp(pattern.source, "gu")) ?? []).length;
    if (count > bestCount) { bestCount = count; best = code; }
  }
  return best;
}


// Script families for spoken-language enforcement. When the user explicitly
// selects a spoken language (e.g. Urdu) the captions must come out in that
// language's script — Gemini can return Hindi/Devanagari for Hindi audio
// even with languageCodes set, so the output script is checked and, on a
// mismatch, cues are converted to the selected spoken language.
const SCRIPT_FAMILIES: Array<{ key: string; languages: string[]; pattern: RegExp }> = [
  { key: "arabic", languages: ["ur", "ar", "fa", "ps", "sd"], pattern: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/gu },
  { key: "devanagari", languages: ["hi", "mr", "ne", "sa"], pattern: /[\u0900-\u097F]/gu },
  { key: "bengali", languages: ["bn", "as"], pattern: /[\u0980-\u09FF]/gu },
  { key: "gurmukhi", languages: ["pa"], pattern: /[\u0A00-\u0A7F]/gu },
  { key: "gujarati", languages: ["gu"], pattern: /[\u0A80-\u0AFF]/gu },
  { key: "tamil", languages: ["ta"], pattern: /[\u0B80-\u0BFF]/gu },
  { key: "telugu", languages: ["te"], pattern: /[\u0C00-\u0C7F]/gu },
  { key: "kannada", languages: ["kn"], pattern: /[\u0C80-\u0CFF]/gu },
  { key: "malayalam", languages: ["ml"], pattern: /[\u0D00-\u0D7F]/gu },
  { key: "cyrillic", languages: ["ru", "uk", "bg", "be", "mk", "sr", "kk", "mn", "tg", "tt", "ba"], pattern: /[\u0400-\u04FF]/gu },
  { key: "greek", languages: ["el"], pattern: /[\u0370-\u03FF]/gu },
  { key: "hebrew", languages: ["he", "yi"], pattern: /[\u0590-\u05FF]/gu },
  { key: "japanese", languages: ["ja"], pattern: /[\u3040-\u30FF]/gu },
  { key: "hangul", languages: ["ko"], pattern: /[\uAC00-\uD7AF\u1100-\u11FF]/gu },
  { key: "han", languages: ["zh"], pattern: /[\u4E00-\u9FFF]/gu },
  { key: "thai", languages: ["th"], pattern: /[\u0E00-\u0E7F]/gu },
  { key: "oriya", languages: ["or"], pattern: /[\u0B00-\u0B7F]/gu },
  { key: "sinhala", languages: ["si"], pattern: /[\u0D80-\u0DFF]/gu },
  { key: "myanmar", languages: ["my"], pattern: /[\u1000-\u109F]/gu },
  { key: "khmer", languages: ["km"], pattern: /[\u1780-\u17FF]/gu },
  { key: "lao", languages: ["lo"], pattern: /[\u0E80-\u0EFF]/gu },
  { key: "ethiopic", languages: ["am"], pattern: /[\u1200-\u137F]/gu },
  { key: "georgian", languages: ["ka"], pattern: /[\u10A0-\u10FF]/gu },
  { key: "armenian", languages: ["hy"], pattern: /[\u0530-\u058F]/gu },
  { key: "tibetan", languages: ["bo"], pattern: /[\u0F00-\u0FFF]/gu },
];
// Zero-tolerance per-cue script validation, shared by BOTH engines.
// A cue is bad when any single word carries 2+ letters from a foreign
// script family (e.g. Devanagari words inside an Urdu cue, Urdu words
// inside a Hindi/English cue). Majority-script aggregate checks let
// exactly that mixed cue through, so every cue is checked on its own
// and a bad cue is retried/corrected — never applied mixed.
const FAMILY_DEFAULT_LANGUAGE: Record<string, string> = {
  latin: "en",
  arabic: "ur", devanagari: "hi", bengali: "bn", gurmukhi: "pa",
  gujarati: "gu", tamil: "ta", telugu: "te", kannada: "kn",
  malayalam: "ml", cyrillic: "ru", greek: "el", hebrew: "he",
  japanese: "ja", hangul: "ko", han: "zh", thai: "th", oriya: "or",
  sinhala: "si", myanmar: "my", khmer: "km", lao: "lo",
  ethiopic: "am", georgian: "ka", armenian: "hy", tibetan: "bo",
};
function familyOfLetter(ch: string): string | null {
  for (const f of SCRIPT_FAMILIES) {
    f.pattern.lastIndex = 0;
    if (f.pattern.test(ch)) return f.key;
  }
  return null;
}
export function cueScriptIssue(text: string, target: string): { foreignFamily: string } | null {
  if (!target || target === "same" || target === "auto") return null;
  const family = SCRIPT_FAMILIES.find((f) => f.languages.includes(target));
  const clean = text.replace(/<[^>]*>/g, " ");
  if (family && target !== "sr") {
    // Latin is a script too: an Urdu/Hindi/etc. cue that came back mostly
    // in English letters is the wrong script, even though no listed
    // foreign family appears in it. A Latin proper name inside a cue
    // that is otherwise in the target script stays allowed (Latin must
    // outnumber the target-script letters). Serbian Latin is standard,
    // so "sr" is exempt. Japanese kanji count as target letters.
    let familyLetters = (clean.match(new RegExp(family.pattern.source, "gu")) ?? []).length;
    if (family.key === "japanese")
      familyLetters += (clean.match(/[\u4E00-\u9FFF]/gu) ?? []).length;
    const latinLetters = (clean.match(/[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]/gu) ?? []).length;
    if (latinLetters >= 4 && latinLetters > familyLetters)
      return { foreignFamily: "latin" };
  }
  // Words = letter/mark runs, so combining vowel signs stay with their word.
  for (const word of clean.split(/[^\p{L}\p{M}]+/u)) {
    if (!word) continue;
    const foreignByFamily = new Map<string, number>();
    for (const ch of word) {
      if (!/\p{L}/u.test(ch)) continue;
      const fam = familyOfLetter(ch);
      if (family) {
        // Japanese legitimately mixes kanji (han) with kana.
        if (fam && fam !== family.key && !(family.key === "japanese" && fam === "han"))
          foreignByFamily.set(fam, (foreignByFamily.get(fam) ?? 0) + 1);
      } else if (fam) {
        // Latin-script target: any non-Latin script word is foreign.
        foreignByFamily.set(fam, (foreignByFamily.get(fam) ?? 0) + 1);
      }
    }
    for (const [fam, count] of foreignByFamily)
      // One han/kana/hangul character is already a whole word/syllable,
      // so a single one in a foreign-script cue is a mixed cue.
      if (count >= 2 || ((fam === "han" || fam === "japanese" || fam === "hangul") && count >= 1))
        return { foreignFamily: fam };
  }
  return null;
}
export function spokenScriptMismatch(text: string, spokenLanguage: string): { mismatch: boolean; detectedSource: string } {
  const detectedSource = detectCaptionSource(text);
  // Zero tolerance: even one foreign-script word in otherwise matching
  // captions is a mismatch (majority Urdu + Hindi words must convert).
  const issue = cueScriptIssue(text, spokenLanguage);
  if (issue) {
    const foreignLanguage = FAMILY_DEFAULT_LANGUAGE[issue.foreignFamily] ?? detectedSource;
    return { mismatch: true, detectedSource: foreignLanguage === spokenLanguage ? detectedSource : foreignLanguage };
  }
  const family = SCRIPT_FAMILIES.find((f) => f.languages.includes(spokenLanguage));
  if (!family) {
    const sample = text.slice(0, 20000);
    let foreign = 0;
    for (const f of SCRIPT_FAMILIES) foreign += (sample.match(f.pattern) ?? []).length;
    const latin = (sample.match(/[A-Za-z\u00C0-\u024F]/gu) ?? []).length;
    return { mismatch: foreign > 20 && foreign > latin, detectedSource };
  }
  const sample = text.slice(0, 20000);
  let expected = 0, foreign = 0;
  for (const f of SCRIPT_FAMILIES) {
    const count = (sample.match(f.pattern) ?? []).length;
    if (f.key === family.key) expected += count; else foreign += count;
  }
  if (family.key === "japanese") {
    const han = (sample.match(/[\u4E00-\u9FFF]/gu) ?? []).length;
    if (expected > 0) { expected += han; foreign -= han; }
  }
  return { mismatch: foreign > 20 && foreign > expected, detectedSource };
}

export type TranslationProgress = (percent: number, label?: string) => void;

// Translated text re-segmented for readability inside the original
// speech span — no timing drift. Complete dialogue is only for long
// full-width landscape; reels keep short cues. Supplied names keep
// their exact spelling when the script matches.
function finishTranslated(document: EditorDocument, translated: Array<{ id: string; text: string }>, target: string, names: string[], completeDialogue = false): EditorDocument {
  const applied = applyCueTranslations(document, translated, target);
  const fixed = names.length
    ? { ...applied, cues: applied.cues.map((cue) => ({ ...cue, text: normalizeNames(cue.text.split(/\s+/).map((text) => ({ text, startMs: 0, endMs: 1 })), names).map((w) => w.text).join(" ") })) }
    : applied;
  // Hinglish is the same dialogue in Roman letters: keep every cue id and
  // start/end exactly, so timings and word-by-word styles keep working.
  if (target === "hi-Latn") return fixed;
  return { ...fixed, cues: resegmentCues(fixed.cues, { completeDialogue }) };
}

// A resumed partial is only trusted cue-by-cue: an entry whose id no
// longer matches the cue at that index (captions changed after the
// pause), that is empty, or that mixes scripts is dropped and
// retranslated instead of being applied by position.
function sanitizePartial(
  document: EditorDocument, target: string, partial?: PartialCaptionTranslation,
): Array<{ id: string; text: string } | undefined> {
  const translated: Array<{ id: string; text: string } | undefined> =
    new Array(document.cues.length);
  if (!partial) return translated;
  document.cues.forEach((cue, i) => {
    const entry = partial.translated[i];
    if (entry && entry.id === cue.id && typeof entry.text === "string" &&
        entry.text.trim() && !cueScriptIssue(entry.text, target))
      translated[i] = { id: cue.id, text: entry.text };
  });
  return translated;
}

function requireComplete(
  document: EditorDocument,
  translated: Array<{ id: string; text: string } | undefined>,
): Array<{ id: string; text: string }> {
  const missing = document.cues.map((_, i) => i).filter((i) => !translated[i]);
  if (missing.length) {
    const done = translated.filter(Boolean).length;
    throw new CaptionTranslationPausedError(
      "Translation did not finish every caption. Completed captions are kept — choose how to finish the rest.",
      "incomplete",
      { translated: [...translated], done, percent: Math.floor(done / Math.max(1, document.cues.length) * 100) },
    );
  }
  return translated as Array<{ id: string; text: string }>;
}

// On-device translation for a subset of cues (all cues, or only the ones
// Gemini could not finish). Progress is reported inside the caller's
// overall slice [basePercent, 100] so switching engines never resets the
// bar to 0: model download takes the first 30% of the remaining slice,
// cue translation the rest, with a creep ticker so it never sits frozen.
async function translateCuesOnDevice(
  document: EditorDocument, indexes: number[], source: string, target: string,
  signal: AbortSignal, onPercent?: TranslationProgress, basePercent = 0,
  route?: "direct" | "pivot", ceiling = 100,
): Promise<{ texts: Map<number, string>; pivoted: boolean }> {
  const [{ TranslationClient }, { translateStudioDocument }, { selectTranslationModel }] = await Promise.all([
    import("../local-asr/translation-client"),
    import("./translation-tools-core"),
    import("../local-asr/translation-core"),
  ]);
  const from = source === "auto"
    ? detectCaptionSource(document.cues.map((cue) => cue.text).join(" "))
    : source;
  if (from === target) throw new Error("These captions already look like the target language. Choose the exact source language in From, or a different target.");
  // hi->ur has no compact OPUS model, so it fell back to the 632 MB
  // M2M100 download (the long silent 0%). Pivot through English with the
  // compact hi-en + en-ur models (~250 MB total) whenever both legs exist.
  const canPivot = from !== "en" && target !== "en"
    && selectTranslationModel(from, "en").compact && selectTranslationModel("en", target).compact;
  if (route === "pivot" && !canPivot)
    throw new Error("No compact English-pivot model exists for this language pair.");
  const legs: Array<[string, string]> =
    route === "pivot" && canPivot ? [[from, "en"], ["en", target]]
    : route === "direct" ? [[from, target]]
    : !selectTranslationModel(from, target).compact && canPivot
      ? [[from, "en"], ["en", target]]
      : [[from, target]];
  const subset: EditorDocument = { ...document, cues: indexes.map((i) => document.cues[i]) };
  const totalWork = Math.max(1, indexes.length * legs.length);
  let workDone = 0;
  let downloadFraction = 0;
  let shown = Math.floor(basePercent);
  const startedAt = Date.now();
  let lastActivity = Date.now();
  const report = (label?: string) => {
    const slice = 100 - basePercent;
    const real = basePercent + slice * (0.3 * downloadFraction + 0.7 * (workDone / totalWork));
    // Creep while a model downloads/compiles or a cue infers, capped so
    // it never claims completion early.
    const creep = basePercent + slice * 0.95 * (1 - Math.exp(-(Date.now() - startedAt) / 180000));
    // Never claim 100% here when the caller still has script validation
    // (and possibly a correction pass) to run: ceiling caps this pass.
    const cap = workDone >= totalWork ? ceiling : Math.min(97, ceiling);
    shown = Math.max(shown, Math.min(cap, Math.floor(Math.max(real, Math.min(creep, real + slice * 0.25)))));
    onPercent?.(shown, label ?? (downloadFraction < 1 && workDone === 0
      ? `Downloading translation model… ${shown}%`
      : `Translating on-device… ${shown}%`));
  };
  report();
  const ticker = setInterval(() => report(), 500);
  const client = new TranslationClient();
  // Watchdog: no download bytes and no finished cue for 5 minutes means
  // the worker is stuck (memory/compile), fail clearly instead of 0%.
  let watchdog: ReturnType<typeof setInterval> | undefined;
  const stuck = new Promise<never>((_, reject) => {
    watchdog = setInterval(() => {
      if (Date.now() - lastActivity > 5 * 60 * 1000) {
        client.cancel();
        reject(new Error("On-device translation stopped responding (the model download or your device memory may be the cause). Completed Gemini captions are kept; retry, or choose Gemini when its quota resets."));
      }
    }, 10000);
  });
  try {
    let current = subset;
    for (let legIndex = 0; legIndex < legs.length; legIndex++) { const [legFrom, legTarget] = legs[legIndex];
      const cache = new Map<string, string>();
      const fileLoaded = new Map<string, number>();
      const fileTotal = new Map<string, number>();
      const translated = await Promise.race([translateStudioDocument(
        current, legFrom, signal,
        (text) => client.translate(text, legFrom, legTarget, signal, (progress) => {
          lastActivity = Date.now();
          if (progress.stage === "download" && progress.file) {
            if (progress.loaded) fileLoaded.set(progress.file, Math.max(fileLoaded.get(progress.file) ?? 0, progress.loaded));
            if (progress.total) fileTotal.set(progress.file, progress.total);
            const loaded = [...fileLoaded.values()].reduce((a, b) => a + b, 0);
            const total = [...fileTotal.values()].reduce((a, b) => a + b, 0);
            if (total > 0) downloadFraction = Math.max(downloadFraction, Math.min(1, loaded / total / legs.length + legIndex / legs.length));
            report();
          } else if (progress.stage === "translating" || progress.stage === "loading") {
            if (progress.stage === "translating") downloadFraction = Math.max(downloadFraction, (legIndex + 1) / legs.length);
            report();
          }
        }),
        cache,
        (completed) => { lastActivity = Date.now(); workDone = Math.max(workDone, legIndex * indexes.length + completed); report(); },
      ), stuck]);
      current = { ...current, cues: current.cues.map((cue, i) => ({ ...cue, text: translated[i].text })) };
    }
    const result = new Map<number, string>();
    indexes.forEach((cueIndex, i) => result.set(cueIndex, current.cues[i].text));
    onPercent?.(ceiling, `Translating on-device… ${ceiling}%`);
    return { texts: result, pivoted: legs.length > 1 };
  } finally {
    clearInterval(ticker);
    if (watchdog) clearInterval(watchdog);
    client.cancel();
  }
}

async function translateOnDevice(
  document: EditorDocument, source: string, target: string,
  signal: AbortSignal, onPercent?: TranslationProgress,
  partial?: PartialCaptionTranslation,
  names: string[] = [],
  completeDialogue = false,
): Promise<EditorDocument> {
  // Resuming after a Gemini pause: only the missing cues go on-device,
  // progress continues from the completed % (download fixes preserved).
  const translated = sanitizePartial(document, target, partial);
  const indexes = document.cues.map((_, i) => i).filter((i) => !translated[i]);
  if (indexes.length) {
    const alreadyDone = translated.filter(Boolean).length;
    const base = Math.floor(alreadyDone / Math.max(1, document.cues.length) * 100);
    // First pass stops short of 100%: script validation (and a possible
    // correction pass) still has to run, so the bar must not hit 100%
    // and then fall back when correction starts.
    const firstCeiling = base >= 90 ? 97 : 90;
    const first = await translateCuesOnDevice(document, indexes, source, target, signal, onPercent, base, undefined, firstCeiling);
    for (const i of indexes) translated[i] = { id: document.cues[i].id, text: first.texts.get(i)! };
    // On-device output is validated per cue too — it used to bypass the
    // server zero-tolerance check and apply mixed-script cues as-is.
    // Bad cues are retranslated once via the OTHER route only (direct
    // <-> English pivot): repeating the same deterministic route on the
    // same cue text would just reproduce the same mixed output after
    // another model download. Still mixed = pause with good cues kept,
    // never apply the mixed cue.
    let bad = indexes.filter((i) => cueScriptIssue(translated[i]!.text, target));
    if (bad.length) {
      try {
        const fixed = await translateCuesOnDevice(
          document, bad, source, target, signal, onPercent,
          firstCeiling, first.pivoted ? "direct" : "pivot", 99,
        );
        for (const i of bad) {
          const text = fixed.texts.get(i);
          if (text && !cueScriptIssue(text, target)) translated[i] = { id: document.cues[i].id, text };
        }
      } catch (failure) {
        if (signal.aborted) throw failure;
        /* correction route unavailable/failed; final guard below pauses */
      }
      bad = indexes.filter((i) => cueScriptIssue(translated[i]!.text, target));
    }
    if (bad.length) {
      for (const i of bad) translated[i] = undefined;
      const good = translated.filter(Boolean).length;
      throw new CaptionTranslationPausedError(
        `On-device translation mixed another script into ${bad.length} caption(s) and could not correct them. Mixed captions were not applied — retry with Gemini, or keep the original captions.`,
        "script",
        { translated: [...translated], done: good, percent: Math.floor(good / Math.max(1, document.cues.length) * 100) },
      );
    }
  }
  const complete = requireComplete(document, translated);
  onPercent?.(100);
  return finishTranslated(document, complete, target, names, completeDialogue);
}

// Shared caption translation: same cue count/timings. Gemini batches up to
// 100 cues per request with server-side native-script validation;
// on-device uses the local M2M100/OPUS model, no quota. Used by the
// Translate tab and by Generate captions when a caption language is chosen.
export async function translateCaptionDocument(
  document: EditorDocument,
  source: string,
  target: string,
  signal: AbortSignal,
  onPercent?: TranslationProgress,
  engine: CaptionTranslationEngine = "gemini",
  partial?: PartialCaptionTranslation,
  names: string[] = [],
  completeDialogue = false,
): Promise<EditorDocument> {
  // Hard guard: no explicit target language = no translation, ever.
  if (!target || target === "same" || target === "auto") return document;
  // Hinglish is Hindi in Roman letters: the source is Hindi captions.
  // This guard must run for BOTH engines — the on-device models have no
  // Roman-Hindi target/source at all, so hi-Latn used to be passed to
  // the model picker as an unsupported language code after the user
  // had already been asked to switch engines.
  if (target === "hi-Latn") {
    if (source !== "auto" && source !== "hi" && source !== "hi-Latn")
      throw new CaptionTranslationError("Hinglish is made from Hindi captions — choose Hindi (or Auto-detect) in From, then Hinglish in To.", "language");
    if (engine === "device")
      throw new CaptionTranslationError("Hinglish (Roman Hindi) needs the Gemini engine — on-device models cannot write Roman Hindi. Switch the engine to Gemini, or choose Hindi as the target.", "language");
    source = "hi";
  } else if (engine === "device" && source === "hi-Latn") {
    throw new CaptionTranslationError("On-device models cannot read Hinglish (Roman Hindi) as a source — switch the engine to Gemini, or choose Hindi in From if the captions are in Devanagari.", "language");
  }
  if (source !== "auto" && source === target)
    throw new CaptionTranslationError("These captions are already in the target language. Choose a different target language.", "language");
  if (engine === "device") return translateOnDevice(document, source, target, signal, onPercent, partial, names, completeDialogue);
  const cues = document.cues;
  const translated = sanitizePartial(document, target, partial);
  let done = translated.filter(Boolean).length;
  const batches: number[][] = [];
  let batch: number[] = []; let chars = 0;
  cues.forEach((cue, index) => {
    if (translated[index]) return; // already finished before the pause
    if (batch.length && (batch.length >= BATCH || chars + cue.text.length > BATCH_CHARS)) { batches.push(batch); batch = []; chars = 0; }
    batch.push(index); chars += cue.text.length;
  });
  if (batch.length) batches.push(batch);
  // Progress must keep moving while a batch is in flight: completed batches
  // give the floor, elapsed time creeps toward (never past) 95% until the
  // real responses land, then 100% only on completion.
  const startedAt = Date.now();
  let shown = 0;
  const report = () => {
    const floor = cues.length ? done / cues.length * 100 : 100;
    const creep = floor + (100 - floor) * (1 - Math.exp(-(Date.now() - startedAt) / 60000)) * 0.6;
    shown = Math.max(shown, Math.min(done >= cues.length ? 100 : 95, Math.floor(creep)));
    onPercent?.(shown);
  };
  report();
  const ticker = setInterval(report, 500);
  const wait = (ms: number) => new Promise<void>((resolve, reject) => {
    const onAbort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener("abort", onAbort); resolve(); }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
  const splitBatch = async (indexes: number[]): Promise<void> => {
    const mid = Math.ceil(indexes.length / 2);
    await translateBatch(indexes.slice(0, mid), 0);
    await translateBatch(indexes.slice(mid), 0);
  };
  const translateBatch = async (indexes: number[], attempt = 0): Promise<void> => {
    signal.throwIfAborted();
    let response: Response;
    try {
      response = await fetch("/api/subtitle-translate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Per-batch timeout: one stuck request can never hang the whole job.
        signal: AbortSignal.any([signal, AbortSignal.timeout(BATCH_TIMEOUT_MS)]),
        body: JSON.stringify({
          source, target, totalCues: cues.length, names,
          cues: indexes.map(index => ({ index, text: cues[index].text })),
          contextBefore: cues.slice(Math.max(0, indexes[0] - 5), indexes[0]).map(c => c.text),
          contextAfter: cues.slice(indexes[indexes.length - 1] + 1, indexes[indexes.length - 1] + 6).map(c => c.text),
        }),
      });
    } catch (failure) {
      if (signal.aborted) throw failure;
      // Timeout/network: one retry, then split smaller (faster, easier).
      if (attempt < 1) { await wait(2000); return translateBatch(indexes, attempt + 1); }
      if (indexes.length > 10) return splitBatch(indexes);
      throw new CaptionTranslationError("The translation service took too long. Press RETRY.", "service");
    }
    const data = await response.json().catch(() => null) as { translations?: Array<{ index: number; text: string }>; error?: string; code?: string } | null;
    if (!response.ok || !data?.translations || data.translations.length !== indexes.length) {
      // Quota/key: fail fast so the caller can pause and ask the user.
      if (data?.code === "key" || data?.code === "key_missing" || data?.code === "quota")
        throw new CaptionTranslationError(data.error || "The translation service is unavailable right now.", data.code);
      if (response.status === 413 && indexes.length > 5) return splitBatch(indexes);
      // Wrong script / invalid / transient: split sooner instead of
      // re-sending the same large batch (that looped hi->ur failures).
      if (indexes.length > 20) return splitBatch(indexes);
      if (attempt < 1) { await wait(2500 + Math.random() * 1000); return translateBatch(indexes, attempt + 1); }
      if (indexes.length > 5) return splitBatch(indexes);
      throw new CaptionTranslationError(data?.error || "Translation failed. Please try again.", data?.code || "service");
    }
    // Client-side zero-tolerance validation of EVERY cue, not only the
    // server check: a mixed-script cue is never accepted into the result.
    const bad: number[] = [];
    const seen = new Set<number>();
    for (const item of data.translations) {
      // Same output hygiene the on-device path already enforces: a cue
      // containing "-->" or NUL would corrupt the SRT/VTT export, and an
      // unbounded cue cannot be reviewed or applied sensibly.
      if (!indexes.includes(item.index) || seen.has(item.index) || typeof item.text !== "string" ||
          !item.text.trim() || item.text.length > 8000 || /\u0000|-->/u.test(item.text))
        throw new CaptionTranslationError("Translation returned an invalid cue. Please try again.", "response");
      seen.add(item.index);
      if (cueScriptIssue(item.text, target)) { bad.push(item.index); continue; }
      translated[item.index] = { id: cues[item.index].id, text: item.text.trim() };
    }
    done += indexes.length - bad.length;
    report();
    if (bad.length) {
      // Per-cue correction retry (single-cue requests are far less likely
      // to mix scripts); after 2 rounds pause with good cues preserved so
      // the user chooses on-device / retry / keep original.
      if (attempt >= 2)
        throw new CaptionTranslationError(
          `Gemini kept mixing another script into ${bad.length} caption(s). Mixed captions were not applied.`,
          "script",
        );
      for (const index of bad) await translateBatch([index], attempt + 1);
    }
  };
  let next = 0;
  let stopped = false;
  const worker = async () => {
    while (!stopped && next < batches.length) {
      try { await translateBatch(batches[next++]); }
      catch (failure) { stopped = true; throw failure; }
    }
  };
  let geminiFailure: unknown = null;
  try {
    const settled = await Promise.allSettled([worker(), worker()]);
    geminiFailure = settled.find((r) => r.status === "rejected")?.reason ?? null;
  } finally {
    clearInterval(ticker);
  }
  if (geminiFailure) {
    signal.throwIfAborted();
    // Pause, never auto-switch: preserve every batch Gemini finished and
    // hand the partial work to the caller, which asks the user first —
    // switch to on-device, retry Gemini (missing cues only), or keep the
    // original captions.
    const missing = cues.map((_, i) => i).filter((i) => !translated[i]);
    if (missing.length) {
      const kept = translated.filter(Boolean).length;
      const percent = Math.floor(kept / Math.max(1, cues.length) * 100);
      const failure = geminiFailure instanceof CaptionTranslationError ? geminiFailure : null;
      throw new CaptionTranslationPausedError(
        failure?.message || (geminiFailure instanceof Error ? geminiFailure.message : "Gemini translation stopped."),
        failure?.code,
        { translated: [...translated], done: kept, percent },
      );
    }
  }
  signal.throwIfAborted();
  const complete = requireComplete(document, translated);
  onPercent?.(100);
  return finishTranslated(document, complete, target, names, completeDialogue);
}
