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

// Gemini stopped (quota/timeout/wrong script) and automatic wait/retry
// recovery (plus the on-device finish where that engine can do the
// language) still could not complete it: only then does the caller
// pause and ask the user — switch engine, retry, or keep the original
// captions. Partial work rides along so completed captions are kept.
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
  const sample = text.slice(0, 8000);
  const count = (re: RegExp) => (sample.match(re) ?? []).length;
  // Shared scripts are split by their distinctive letters/common words:
  // Arabic script alone cannot tell Urdu from Arabic/Persian/Pashto/
  // Sindhi, Cyrillic cannot tell Russian from Ukrainian/Belarusian, and
  // Devanagari cannot tell Hindi from Marathi/Nepali. Guessing the wrong
  // one fed the on-device translator the wrong source language.
  const arabic = count(/\p{Script=Arabic}/gu);
  const latin = count(/\p{Script=Latin}/gu);
  if (arabic > 0 && arabic >= latin * 0.5) {
    if (/[ټډړڼېۍګ]/u.test(sample) || /(^|\s)(دی|په|کې|او|نه|چې)(\s|$)/u.test(sample)) return "ps";
    if (/[ٽڊڙڻڀٺ۾]/u.test(sample)) return "sd";
    if (/[ےھٹڈڑںۓ]/u.test(sample) || /(^|\s)(ہے|ہیں|میں|نہیں|اور|کیا|یہ|وہ)(\s|$)/u.test(sample)) return "ur";
    if (/[گچپژ]/u.test(sample) || /(^|\s)(است|می‌شود|نمی|اگر|برای|این|که)(\s|$)/u.test(sample)) return "fa";
    if (/(^|\s)(في|من|إلى|على|الذي|هذا|لا|ما)(\s|$)/u.test(sample)) return "ar";
    return "ur";
  }
  const cyrillic = count(/\p{Script=Cyrillic}/gu);
  if (cyrillic > 0 && cyrillic >= latin * 0.5) {
    if (/[їєґЇЄҐ]/u.test(sample)) return "uk"; // і alone is shared with Belarusian
    if (/[ўЎ]/u.test(sample)) return "be";
    if (/[ѓќѕЃЌЅ]/u.test(sample)) return "mk";
    if (/[ђћџљњЂЋЏЉЊ]/u.test(sample)) return "sr";
    if (/[әғқңөұүһӘҒҚҢӨҰҮҺ]/u.test(sample)) return "kk";
    if (/[өүӨҮ]/u.test(sample) && !/[ыэёщЫЭЁЩ]/u.test(sample)) return "mn";
    return "ru";
  }
  if (count(/\p{Script=Devanagari}/gu) > 0 && count(/\p{Script=Devanagari}/gu) >= latin * 0.5) {
    if (/ळ/u.test(sample) || /(^|\s)(आहे|आहेत|नाही|आणि|मी|तुम्ही)(\s|$)/u.test(sample)) return "mr";
    if (/(^|\s)(छ|छन्|हो|होइन|म|तिमी|र)(\s|$)/u.test(sample) && !/(^|\s)(है|हैं|नहीं|और|मैं|तुम)(\s|$)/u.test(sample)) return "ne";
    return "hi";
  }
  const scripts: Array<[RegExp, string]> = [
    [/\p{Script=Bengali}/gu, "bn"], [/\p{Script=Gurmukhi}/gu, "pa"],
    [/\p{Script=Gujarati}/gu, "gu"], [/\p{Script=Tamil}/gu, "ta"],
    [/\p{Script=Telugu}/gu, "te"], [/\p{Script=Kannada}/gu, "kn"],
    [/\p{Script=Malayalam}/gu, "ml"], [/\p{Script=Oriya}/gu, "or"],
    [/\p{Script=Sinhala}/gu, "si"], [/\p{Script=Greek}/gu, "el"],
    [/\p{Script=Hebrew}/gu, "he"], [/\p{Script=Armenian}/gu, "hy"],
    [/\p{Script=Georgian}/gu, "ka"], [/\p{Script=Ethiopic}/gu, "am"],
    [/\p{Script=Khmer}/gu, "km"], [/\p{Script=Myanmar}/gu, "my"],
    [/\p{Script=Lao}/gu, "lo"], [/\p{Script=Tibetan}/gu, "bo"],
    [/\p{Script=Thai}/gu, "th"], [/\p{Script=Hangul}/gu, "ko"],
    [/\p{Script=Hiragana}/gu, "ja"], [/\p{Script=Katakana}/gu, "ja"],
    [/\p{Script=Han}/gu, "zh"], [/\p{Script=Adlam}/gu, "ff"],
  ];
  let best = "en"; let bestCount = 0;
  for (const [pattern, code] of scripts) {
    const n = count(pattern);
    if (n > bestCount) { bestCount = n; best = code; }
  }
  return bestCount >= latin * 0.5 ? best : "en";
}


// Script enforcement for spoken-language captions and BOTH translation
// engines. Unicode Script properties (not fixed code-point ranges) so
// extension blocks, presentation forms and less-common scripts (Adlam
// for Fula, Syriac, Thaana, Nko, Cherokee...) are all recognised: a
// foreign-script word can no longer slip through because its block was
// missing from a hand-written range list.
const TARGET_SCRIPTS: Record<string, string[]> = {
  ur: ["Arabic"], ar: ["Arabic"], fa: ["Arabic"], ps: ["Arabic"], sd: ["Arabic"],
  hi: ["Devanagari"], mr: ["Devanagari"], ne: ["Devanagari"], sa: ["Devanagari"],
  bn: ["Bengali"], as: ["Bengali"], pa: ["Gurmukhi"], gu: ["Gujarati"],
  or: ["Oriya"], ta: ["Tamil"], te: ["Telugu"], kn: ["Kannada"], ml: ["Malayalam"],
  si: ["Sinhala"], th: ["Thai"], lo: ["Lao"], bo: ["Tibetan"], km: ["Khmer"],
  my: ["Myanmar"], am: ["Ethiopic"], he: ["Hebrew"], yi: ["Hebrew"],
  el: ["Greek"], hy: ["Armenian"], ka: ["Georgian"],
  ru: ["Cyrillic"], uk: ["Cyrillic"], bg: ["Cyrillic"], be: ["Cyrillic"],
  mk: ["Cyrillic"], kk: ["Cyrillic"], mn: ["Cyrillic"], tg: ["Cyrillic"],
  tt: ["Cyrillic"], ba: ["Cyrillic"],
  // Serbian is legitimately written in both Cyrillic and Latin.
  sr: ["Cyrillic", "Latin"],
  ko: ["Hangul", "Han"], zh: ["Han"], ja: ["Hiragana", "Katakana", "Han"],
};
const ALL_SCRIPTS = [
  "Latin", "Arabic", "Devanagari", "Bengali", "Gurmukhi", "Gujarati", "Oriya",
  "Tamil", "Telugu", "Kannada", "Malayalam", "Sinhala", "Thai", "Lao",
  "Tibetan", "Khmer", "Myanmar", "Ethiopic", "Hebrew", "Greek", "Cyrillic",
  "Armenian", "Georgian", "Hangul", "Han", "Hiragana", "Katakana", "Adlam",
  "Syriac", "Thaana", "Nko", "Cherokee", "Mongolian", "Tifinagh", "Vai",
  "Bopomofo", "Yi", "Runic", "Ogham", "Glagolitic", "Coptic", "Gothic",
];
const scriptTests = new Map<string, RegExp>();
const charScriptCache = new Map<string, string | null>();
function scriptOfLetter(ch: string): string | null {
  const cached = charScriptCache.get(ch);
  if (cached !== undefined) return cached;
  let found: string | null = null;
  for (const name of ALL_SCRIPTS) {
    let test = scriptTests.get(name);
    if (!test) { test = new RegExp(`\\p{Script=${name}}`, "u"); scriptTests.set(name, test); }
    if (test.test(ch)) { found = name; break; }
  }
  charScriptCache.set(ch, found);
  return found;
}
// Same-script neighbour languages: Russian letters inside Belarusian or
// Ukrainian (and vice versa) mean the wrong language, not just a wrong
// script, so they are rejected for correction too.
const NEIGHBOUR_LETTERS: Record<string, RegExp> = {
  be: /[ищъИЩЪ]/u, uk: /[ыэъёўЫЭЪЁЎ]/u, ru: /[іїєґўІЇЄҐЎ]/u,
  bg: /[іїєґўђћџљњІЇЄҐЎЂЋЏЉЊ]/u, mk: /[ыэъёіїєґўЫЭЪЁІЇЄҐЎ]/u,
};
// Zero-tolerance per-cue script validation, shared by BOTH engines.
// A purely foreign-script word rejects at ANY length: Hindi "है" is one
// letter plus a vowel sign, and the old "2+ foreign letters" rule let
// exactly those short Hindi words through inside Urdu captions (and
// short Urdu words inside Hindi). Latin names/brands/URLs may stay in
// Latin inside a non-Latin cue, but a cue that is mostly Latin when the
// target is not Latin is transliteration, not the target script.
export function cueScriptIssue(text: string, target: string): { foreignFamily: string } | null {
  if (!target || target === "same" || target === "auto") return null;
  const clean = text.replace(/<[^>]*>/g, " ").normalize("NFC");
  const neighbour = NEIGHBOUR_LETTERS[target];
  if (neighbour?.test(clean)) return { foreignFamily: "cyrillic-neighbour" };
  const expectedScripts = TARGET_SCRIPTS[target] ?? ["Latin"];
  const latinTarget = expectedScripts.includes("Latin") && expectedScripts.length === 1;
  let expected = 0, latin = 0;
  for (const word of clean.split(/[^\p{L}\p{M}\u200C\u200D]+/u)) {
    if (!word) continue;
    let wordExpected = 0, wordForeign = 0, wordLatin = 0, wordLetters = 0;
    let foreignScript = "";
    for (const ch of word) {
      if (!/\p{L}/u.test(ch)) continue;
      wordLetters++;
      const script = scriptOfLetter(ch);
      if (!script || script === "Common" || script === "Inherited") continue;
      if (expectedScripts.includes(script)) { wordExpected++; expected++; }
      else if (script === "Latin" && !latinTarget) { wordLatin++; latin++; }
      else { wordForeign++; foreignScript = script; }
    }
    if (wordForeign >= 1 && (wordForeign === wordLetters || wordForeign >= 2 || wordExpected >= 1))
      return { foreignFamily: foreignScript.toLowerCase() };
  }
  if (!latinTarget && expectedScripts[0] !== "Latin") {
    // Mostly-Latin cue for a non-Latin target = Roman transliteration.
    // A short cue that is only a proper name/brand stays allowed.
    const words = clean.trim().split(/\s+/u).filter(Boolean);
    const nameOnly = words.length <= 2 && words.every((w) => /^[\p{Lu}\p{N}][\p{L}\p{N}'’.-]*$/u.test(w));
    if (latin >= 4 && latin > expected && !nameOnly)
      return { foreignFamily: "latin" };
  }
  return null;
}
const SCRIPT_DEFAULT_LANGUAGE: Record<string, string> = {
  latin: "en", arabic: "ur", devanagari: "hi", bengali: "bn", gurmukhi: "pa",
  gujarati: "gu", oriya: "or", tamil: "ta", telugu: "te", kannada: "kn",
  malayalam: "ml", sinhala: "si", thai: "th", lao: "lo", tibetan: "bo",
  khmer: "km", myanmar: "my", ethiopic: "am", hebrew: "he", greek: "el",
  cyrillic: "ru", armenian: "hy", georgian: "ka", hangul: "ko", han: "zh",
  hiragana: "ja", katakana: "ja", adlam: "ff",
};
export function spokenScriptMismatch(text: string, spokenLanguage: string): { mismatch: boolean; detectedSource: string } {
  const detectedSource = detectCaptionSource(text);
  // Zero tolerance: even one foreign-script word in otherwise matching
  // captions is a mismatch (majority Urdu + Hindi words must convert).
  const issue = cueScriptIssue(text, spokenLanguage);
  if (issue) {
    const foreignLanguage = SCRIPT_DEFAULT_LANGUAGE[issue.foreignFamily] ?? detectedSource;
    return { mismatch: true, detectedSource: foreignLanguage === spokenLanguage ? detectedSource : foreignLanguage };
  }
  return { mismatch: false, detectedSource };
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


// Cues already written in the target script need no translation. Without
// this, ONE Hindi-mixed cue inside otherwise-Urdu captions sent the whole
// document back through Gemini as hi->ur; a quota stop then showed
// "Gemini stopped at 0%" under finished Urdu captions. Keep those cues,
// translate only the foreign/mixed ones, and progress/percent stay true.
function keepAlreadyTargetScript(
  document: EditorDocument, target: string,
  translated: Array<{ id: string; text: string } | undefined>,
): void {
  const expectedScripts = TARGET_SCRIPTS[target] ?? ["Latin"];
  // Script alone cannot prove a Latin cue is already the target
  // language (English, French, Spanish, Hinglish all share Latin):
  // keeping those cues silently skipped translation entirely. Only
  // a distinctive non-Latin script proves "already target" here;
  // Latin targets always go through translation/recovery.
  if (expectedScripts.includes("Latin")) return;
  document.cues.forEach((cue, i) => {
    if (translated[i] || cueScriptIssue(cue.text, target)) return;
    let expected = 0, letters = 0;
    for (const ch of cue.text.normalize("NFC")) {
      if (!/\p{L}/u.test(ch)) continue;
      letters++;
      const script = scriptOfLetter(ch);
      if (script && expectedScripts.includes(script)) expected++;
    }
    if (expected > 0 && expected >= letters * 0.6)
      translated[i] = { id: cue.id, text: cue.text.trim() };
  });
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
  keepAlreadyTargetScript(document, target, translated);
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
  // Internal only: false on the automatic cross-engine recovery call so
  // Gemini -> on-device -> Gemini can never loop forever.
  autoRecovery = true,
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
  if (engine === "device") {
    try {
      return await translateOnDevice(document, source, target, signal, onPercent, partial, names, completeDialogue);
    } catch (failure) {
      if (signal.aborted || !autoRecovery ||
          (failure instanceof CaptionTranslationError && failure.code === "language"))
        throw failure;
      // Every language, every percent (not only a >=90% remainder):
      // on-device stopped, so finish automatically with Gemini
      // wait/retry recovery instead of interrupting with the
      // banner/buttons. Completed cues ride along in the partial and
      // are never retranslated. Only if Gemini recovery also fails
      // does the paused banner reach the caller. Hinglish never gets
      // here as a device job (guarded above), and autoRecovery=false
      // on this call prevents an engine ping-pong loop.
      const resume = failure instanceof CaptionTranslationPausedError ? failure.partial : partial;
      onPercent?.(resume?.percent ?? 0, "On-device translation stopped — finishing automatically with Gemini…");
      return translateCaptionDocument(
        document, source, target, signal, onPercent,
        "gemini", resume, names, completeDialogue, false,
      );
    }
  }
  const cues = document.cues;
  const translated = sanitizePartial(document, target, partial);
  keepAlreadyTargetScript(document, target, translated);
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
      // Quota/key: fail fast into automatic wait/retry recovery below.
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
    done = translated.filter(Boolean).length;
    report();
    if (bad.length) {
      // Per-cue correction retry (single-cue requests are far less likely
      // to mix scripts); after 2 rounds the automatic recovery below
      // keeps retrying the missing cues before any banner.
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
    // Automatic recovery for EVERY language and EVERY percent —
    // including Hinglish stopped at 0% (on-device cannot do Hinglish,
    // so Gemini wait/retry is the only finish) and a 90% Urdu job with
    // a few mixed cues left. The old code only auto-finished a >=90%
    // small remainder and excluded Hinglish, so those jobs fell
    // straight through to the ask-first banner/buttons. Now: wait and
    // retry Gemini for only the missing cues in backoff rounds
    // (completed captions are kept and never retranslated), then —
    // where the language allows it — quietly finish on-device, then
    // one last Gemini round. The paused banner is thrown only when
    // all of that truly cannot finish the job.
    const missingIndexes = () => cues.map((_, i) => i).filter((i) => !translated[i]);
    const partialNow = (): PartialCaptionTranslation => {
      const kept = translated.filter(Boolean).length;
      return {
        translated: [...translated],
        done: kept,
        percent: Math.floor(kept / Math.max(1, cues.length) * 100),
      };
    };
    let lastFailure: unknown = geminiFailure;
    const failureCode = () =>
      lastFailure instanceof CaptionTranslationError ? lastFailure.code : undefined;
    const waitWithLabel = async (ms: number, round: number, rounds: number) => {
      const until = Date.now() + ms;
      while (Date.now() < until) {
        signal.throwIfAborted();
        const seconds = Math.ceil((until - Date.now()) / 1000);
        onPercent?.(
          Math.max(shown, partialNow().percent),
          `Gemini stopped — retrying automatically in ${seconds}s (round ${round}/${rounds})…`,
        );
        await wait(Math.min(1000, until - Date.now()));
      }
    };
    const retryMissingWithGemini = async (delaysMs: number[]) => {
      for (let round = 0; round < delaysMs.length && missingIndexes().length; round++) {
        // A missing/invalid key cannot heal by waiting: that is the
        // truly-impossible case, so do not burn minutes retrying it.
        if (failureCode() === "key" || failureCode() === "key_missing") break;
        await waitWithLabel(delaysMs[round], round + 1, delaysMs.length);
        // Small sequential chunks only: gentler on a recovering quota
        // than the original parallel 100-cue batches, and each chunk
        // that lands is kept even if a later chunk stops again.
        const missing = missingIndexes();
        for (let at = 0; at < missing.length; at += 25) {
          const chunk = missing.slice(at, at + 25).filter((i) => !translated[i]);
          if (!chunk.length) continue;
          try {
            await translateBatch(chunk, 0);
          } catch (failure) {
            if (signal.aborted) throw failure;
            lastFailure = failure;
            // One cue at a time inside a failed chunk: a single bad
            // cue must not block its neighbours from completing.
            if (chunk.length > 1) {
              for (const index of chunk) {
                if (translated[index]) continue;
                try { await translateBatch([index], 0); }
                catch (cueFailure) {
                  if (signal.aborted) throw cueFailure;
                  lastFailure = cueFailure;
                }
              }
            }
          }
          done = translated.filter(Boolean).length;
          report();
        }
      }
    };
    // Quota windows are usually per-minute: 5s catches a burst limit,
    // 15s/30s/60s ride out the rest of the window before any banner.
    await retryMissingWithGemini([5_000, 15_000, 30_000, 60_000]);
    if (missingIndexes().length && autoRecovery &&
        target !== "hi-Latn" && source !== "hi-Latn") {
      // Gemini still cannot finish: quietly complete only the missing
      // cues on-device (no banner/buttons). If that also stops, keep
      // every cue it did finish and give Gemini a final retry round.
      try {
        onPercent?.(Math.max(shown, partialNow().percent), "Finishing the remaining captions on-device…");
        return await translateOnDevice(
          document, source, target, signal, onPercent,
          partialNow(), names, completeDialogue,
        );
      } catch (deviceFailure) {
        if (signal.aborted) throw deviceFailure;
        if (deviceFailure instanceof CaptionTranslationPausedError) {
          deviceFailure.partial.translated.forEach((cue, i) => {
            if (cue && !translated[i]) translated[i] = cue;
          });
          done = translated.filter(Boolean).length;
          report();
        }
        lastFailure = deviceFailure;
        await retryMissingWithGemini([10_000, 30_000]);
      }
    }
    if (missingIndexes().length) {
      // Truly impossible after automatic retries: now — and only now —
      // pause with completed captions preserved for the caller's
      // banner/buttons (retry / switch / keep original).
      const failure = lastFailure instanceof CaptionTranslationError ? lastFailure : null;
      throw new CaptionTranslationPausedError(
        failure?.message || (lastFailure instanceof Error ? lastFailure.message : "Gemini translation stopped."),
        failure?.code,
        partialNow(),
      );
    }
  }
  signal.throwIfAborted();
  const complete = requireComplete(document, translated);
  onPercent?.(100);
  return finishTranslated(document, complete, target, names, completeDialogue);
}
