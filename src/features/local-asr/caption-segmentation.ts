// Caption cue segmentation. Complete dialogue per appearance is only
// for long-form full-width landscape video (72 chars/line x 2). Reels,
// shorts and other formats keep short readable cues (42 chars/line x 2);
// the painter then shows the preset's short word groups. Punctuation
// restoration applies in both modes. Cue start/end stay exactly at the
// first/last spoken word (no drift), with balanced RTL-safe breaks.
import { textSeparator } from "./text-boundaries.ts";

export type TimedWord = { text: string; startMs: number; endMs: number; speaker?: string };
export type SegmentedCue = { text: string; start: number; end: number };

export const MAX_LINE_CHARS = 42;
export const MAX_CUE_CHARS = MAX_LINE_CHARS * 2;
export const COMPLETE_DIALOGUE_LINE_CHARS = 72;
export const COMPLETE_DIALOGUE_CUE_CHARS = COMPLETE_DIALOGUE_LINE_CHARS * 2;
const MIN_CUE_MS = 900;
export type CaptionSegmentationOptions = { completeDialogue?: boolean };
function segmentationLimits(completeDialogue: boolean) {
  return completeDialogue
    ? { lineChars: COMPLETE_DIALOGUE_LINE_CHARS, cueChars: COMPLETE_DIALOGUE_CUE_CHARS, cueMs: 9000, cps: 25 }
    : { lineChars: MAX_LINE_CHARS, cueChars: MAX_CUE_CHARS, cueMs: 7000, cps: 21 };
}
const SENTENCE_END = /[.!?…。！？؟۔।॥][”’"')\]]*$/u;
const CLAUSE_END = /[,;:،؛、—–-][”’"')\]]*$/u;
const bareWord = (value: string) => value.toLocaleLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
// Words that cannot finish a dialogue/line: articles, prepositions,
// conjunctions and Urdu/Hindi/Arabic postpositions. A boundary or line
// break after/before one of these cuts a phrase in the middle (the
// screenshot broke "مجھ / سے" across lines).
const INCOMPLETE_END = new Set([
  "a", "an", "the", "and", "or", "but", "if", "of", "to", "in", "on", "at", "for", "with", "from", "by", "as", "that", "because", "so",
  "y", "e", "o", "pero", "que", "de", "en", "con", "para", "por", "et", "ou", "mais", "que", "de", "à", "und", "oder", "aber", "dass", "von", "zu", "mit",
  "کا", "کی", "کے", "کو", "سے", "میں", "پر", "نے", "اور", "لیکن", "کہ", "تو", "بھی", "جو", "جب", "اگر", "کیونکہ", "تک", "بعد", "پہلے", "ساتھ", "لیے", "والا", "والی", "والے",
  "का", "की", "के", "को", "से", "में", "पर", "ने", "और", "लेकिन", "कि", "तो", "भी", "जो", "जब", "अगर", "क्योंकि", "तक", "बाद", "पहले", "साथ", "लिए",
  "في", "من", "إلى", "على", "و", "لكن", "أن", "إن", "مع", "عن", "بعد", "قبل",
]);
const LINE_START_OK = new Set([
  "and", "but", "or", "so", "because", "then", "now", "y", "pero", "et", "mais", "und", "aber",
  "اور", "لیکن", "پھر", "اب", "تو", "और", "लेकिन", "फिर", "अब", "तो", "لكن", "ثم",
]);
const DIALOGUE_START = new Set([
  "i", "you", "he", "she", "we", "they", "what", "why", "how", "when", "where", "who", "listen", "look", "wait", "no", "yes",
  "میں", "تم", "آپ", "وہ", "ہم", "یہ", "کیا", "کیوں", "کیسے", "کب", "کہاں", "کون", "سنو", "دیکھو", "رکو", "نہیں", "ہاں",
  "मैं", "तुम", "आप", "वह", "हम", "यह", "क्या", "क्यों", "कैसे", "कब", "कहाँ", "कौन", "सुनो", "देखो", "रुको", "नहीं", "हाँ",
  "أنا", "أنت", "هو", "هي", "نحن", "ما", "لماذا", "كيف", "متى", "أين", "من", "لا", "نعم",
]);
const LIKELY_DIALOGUE_END = new Set([
  "ہے", "ہیں", "تھا", "تھی", "تھے", "ہوگا", "ہوگی", "ہوں گے", "گا", "گی", "گے", "نہیں", "چاہیے", "سکتا", "سکتی", "سکتے", "دیا", "دی", "لیا", "لی", "گیا", "گئی", "گئے", "رہا", "رہی", "رہے",
  "है", "हैं", "था", "थी", "थे", "होगा", "होगी", "गा", "गी", "गे", "नहीं", "चाहिए", "सकता", "सकती", "सकते", "दिया", "दी", "लिया", "ली", "गया", "गई", "गए", "रहा", "रही", "रहे",
]);
const ABBREVIATION_END = new Set(["mr", "mrs", "ms", "dr", "prof", "sr", "jr", "st", "vs", "etc", "e.g", "i.e", "rs", "no", "fig", "approx", "dept", "govt", "capt", "lt", "gen", "sen", "rep", "ph.d", "m.d", "u.s", "u.k", "a.m", "p.m"]);
function isSentenceEndToken(value: string): boolean {
  if (!SENTENCE_END.test(value)) return false;
  const core = bareWord(value);
  return !ABBREVIATION_END.has(core) && !/^\p{L}$/u.test(core) && !/^\d+[.]\d+$/u.test(value.trim());
}

export function joinWords(words: readonly { text: string }[]): string {
  let text = "";
  for (const word of words) {
    const clean = word.text.replace(/\s+/gu, " ").trim();
    if (!clean) continue;
    text += (text ? textSeparator(text, clean) : "") + clean;
  }
  return text;
}

/** Balanced two-line break within the active format's line limit. */
export function balanceLines(text: string, completeDialogue = false): string {
  const { lineChars } = segmentationLimits(completeDialogue);
  const clean = text.replace(/\s+/gu, " ").trim();
  if (clean.length <= lineChars) return clean;
  const words = clean.split(" ");
  if (words.length < 2) {
    // CJK / unspaced scripts: break by grapheme near the middle so the
    // dialogue still shows as two balanced lines, order preserved.
    const graphemes = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(clean)].map((p) => p.segment);
    if (graphemes.length < 8) return clean;
    const mid = Math.ceil(graphemes.length / 2);
    return graphemes.slice(0, mid).join("") + "\n" + graphemes.slice(mid).join("");
  }
  let best = -1, bestScore = Infinity;
  let left = "";
  for (let i = 0; i < words.length - 1; i++) {
    left = left ? left + " " + words[i] : words[i];
    const right = words.slice(i + 1).join(" ");
    // Prefer a clause/syntactic break over pure balance. Never break
    // after an incomplete word or before a postposition/function word.
    const clauseBonus = CLAUSE_END.test(words[i]) ? -34 : 0;
    const startBonus = LINE_START_OK.has(bareWord(words[i + 1])) ? -16 : 0;
    const incompletePenalty =
      (INCOMPLETE_END.has(bareWord(words[i])) ? 90 : 0) +
      (INCOMPLETE_END.has(bareWord(words[i + 1])) ? 90 : 0);
    const orphanPenalty = Math.min(left.length, right.length) < clean.length * 0.18 ? 42 : 0;
    const over = Math.max(0, left.length - lineChars) + Math.max(0, right.length - lineChars);
    const score = over * 100 + Math.abs(left.length - right.length) + clauseBonus + startBonus + incompletePenalty + orphanPenalty;
    if (score < bestScore) { bestScore = score; best = i; }
  }
  if (best < 0) return clean;
  return words.slice(0, best + 1).join(" ") + "\n" + words.slice(best + 1).join(" ");
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    let prev = dp[0]; dp[0] = j;
    for (let i = 1; i <= a.length; i++) {
      const tmp = dp[i];
      dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[a.length];
}

const stripPunct = (s: string) => s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/**
 * Names/keywords the user supplied must be spelled exactly that way in
 * every cue. Near-miss recognitions (edit distance 1-2, same first
 * letter) are corrected to the supplied spelling, punctuation kept.
 * Also unifies capitalised proper-noun variants to the most frequent
 * form so a name never changes spelling between cues.
 */
export function normalizeNames(words: TimedWord[], names: readonly string[] = []): TimedWord[] {
  const vocab = names.map((n) => n.trim()).filter(Boolean).slice(0, 1000);
  const single = vocab.filter((n) => !/\s/.test(n));
  const out = words.map((word) => {
    const core = stripPunct(word.text);
    if (core.length < 3) return word;
    for (const name of single) {
      const nameCore = stripPunct(name);
      if (!nameCore || core === nameCore) continue;
      // Never rewrite an ordinary lowercase word into a name: supplied
      // "Ali" must not turn the common word "all" into "Ali", and
      // "Sara" must not swallow "sare". A near-miss is only corrected
      // when the recognised word itself looks like a proper name
      // (capitalised, or a script without case) or matches exactly
      // apart from capitalisation.
      const cased = /\p{Lu}|\p{Ll}/u.test(core);
      const properLooking = !cased || /^\p{Lu}/u.test(core);
      if (!properLooking && core.toLowerCase() !== nameCore.toLowerCase()) continue;
      const limit = nameCore.length >= 7 ? 2 : 1;
      if (core[0].toLowerCase() === nameCore[0].toLowerCase()
        && Math.abs(core.length - nameCore.length) <= limit
        && editDistance(core.toLowerCase(), nameCore.toLowerCase()) <= limit) {
        return { ...word, text: word.text.replace(core, nameCore) };
      }
    }
    return word;
  });
  // Multi-word names: exact sequence already correct; fix near-miss runs.
  for (const name of vocab.filter((n) => /\s/.test(n))) {
    const parts = name.split(/\s+/);
    for (let i = 0; i + parts.length <= out.length; i++) {
      let score = 0;
      for (let j = 0; j < parts.length; j++) {
        const core = stripPunct(out[i + j].text);
        score += editDistance(core.toLowerCase(), stripPunct(parts[j]).toLowerCase());
      }
      const firstCore = stripPunct(out[i].text);
      const properRun = !/\p{Lu}|\p{Ll}/u.test(firstCore) || /^\p{Lu}/u.test(firstCore);
      if (score > 0 && score <= 2 && properRun) {
        for (let j = 0; j < parts.length; j++) {
          const core = stripPunct(out[i + j].text);
          if (core) out[i + j] = { ...out[i + j], text: out[i + j].text.replace(core, stripPunct(parts[j])) };
        }
      }
    }
  }
  // Consistent proper-noun spelling (Latin capitalised variants).
  const forms = new Map<string, Map<string, number>>();
  for (const word of out) {
    const core = stripPunct(word.text);
    if (!/^\p{Lu}\p{Ll}+$/u.test(core)) continue;
    const key = core.toLowerCase();
    const map = forms.get(key) ?? new Map();
    map.set(core, (map.get(core) ?? 0) + 1);
    forms.set(key, map);
  }
  const canonical = new Map<string, string>();
  for (const [key, map] of forms) {
    // Same lowercase key but different capitalisation only; near-spellings
    // are handled by supplied vocabulary above.
    canonical.set(key, [...map.entries()].sort((a, b) => b[1] - a[1])[0][0]);
  }
  return out.map((word) => {
    const core = stripPunct(word.text);
    const canon = canonical.get(core.toLowerCase());
    return canon && core !== canon && /^\p{Lu}/u.test(core)
      ? { ...word, text: word.text.replace(core, canon) }
      : word;
  });
}

const QUESTION_START = /^(who|what|where|when|why|how|do|does|did|is|are|was|were|can|could|will|would|should|kya|kyun|kaise|kab|kahan)\b/iu;

/**
 * Restore the ending punctuation of a finished dialogue in its own
 * script. Used by generation, translated-cue re-segmentation and the
 * painter, so new, translated, imported and existing captions all show
 * full stops / question marks. Mid-dialogue fragments are untouched by
 * callers: they only call this when the dialogue actually ends.
 */
export function restoreDialoguePunctuation(text: string): string {
  let flat = text.replace(/\n/g, " ").replace(/\s+/gu, " ").trim();
  if (!flat || SENTENCE_END.test(flat)) return flat;
  // A finished dialogue cannot end on a comma/semicolon: replace that
  // clause mark with the proper terminator below.
  flat = flat.replace(/[,;:،؛、]+([”’"')\]]*)$/u, "$1").trim();
  const question =
    QUESTION_START.test(flat) ||
    /^(क्या|क्यों|कैसे|کیا|کیوں|کیسے|هل|ما|من|كيف|لماذا|آیا|چرا|چگونه|কী|কেন|কীভাবে|என்ன|ஏன்|எப்படி|ఏమి|ఎందుకు|ఎలా|무엇|왜|어떻게|kim|ne|neden|nasıl|apa|mengapa|bagaimana|gì|tại sao|อะไร|ทำไม|ποιος|τι|γιατί|מי|מה|למה|kto|co|dlaczego|wie|wat|waarom|chi|cosa|perché|wer|was|wie|warum|quem|como|porque|кто|что|как|почему|хто|що|як|чому)/iu.test(flat) ||
    /(کیا|क्या|吗|嗎|呢|か|까)\s*$/u.test(flat) ||
    false; // a question word mid-sentence ("مجھے نہیں معلوم کیا ہوا") is a statement, not a question
  const urduScript = /[ےھٹڈڑںۓټډړڼېۍٽڊڙڻڀٺ]/u.test(flat);
  const terminator = urduScript
    ? (question ? "\u061F" : "\u06D4")
    : /[\u0600-\u06FF\u0750-\u077F]/u.test(flat)
      ? (question ? "\u061F" : ".")
      : /[\u0900-\u097F\u0980-\u09FF\u0B00-\u0B7F]/u.test(flat)
        ? (question ? "?" : "\u0964")
        : /[\u3040-\u30FF\u3400-\u9FFF\uF900-\uFAFF]/u.test(flat)
          ? (question ? "\uFF1F" : "\u3002")
          : /[\u0530-\u058F]/u.test(flat)
            ? (question ? "\u055E" : "\u0589")
            : /[\u1200-\u137F]/u.test(flat)
              ? (question ? "?" : "\u1362")
              : /[\u1000-\u109F]/u.test(flat)
                ? (question ? "?" : "\u104B")
                : /[\u1780-\u17FF]/u.test(flat)
                  ? (question ? "?" : "\u17D4")
                  : /[\u0F00-\u0FFF]/u.test(flat)
                    ? "\u0F0D"
                    : /[\u0370-\u03FF]/u.test(flat)
                      ? (question ? ";" : ".")
                      : /[\u0E00-\u0E7F\u0E80-\u0EFF]/u.test(flat)
                        ? (question ? "?" : "")
                        : (question ? "?" : ".");
  return flat + terminator;
}

/**
 * Segment timed words into readable cues. Cue start = first word start,
 * cue end = last word end (plus a small tail into silence, capped before
 * the next cue), so captions stay in sync with the speaker and splitting
 * never introduces drift.
 */
export function segmentTimedWords(
  input: readonly TimedWord[],
  names: readonly string[] = [],
  options: CaptionSegmentationOptions = {},
): SegmentedCue[] {
  const completeDialogue = options.completeDialogue === true;
  const limits = segmentationLimits(completeDialogue);
  const sorted = [...input]
    .filter((w) => w.text.trim() && Number.isFinite(w.startMs) && Number.isFinite(w.endMs) && w.endMs > w.startMs)
    .sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);
  // Clamp overlaps / drop duplicates from chunk boundaries: timings only
  // ever move to the previous word's end, never drift later.
  const words: TimedWord[] = [];
  for (const word of sorted) {
    const prev = words.at(-1);
    const startMs = prev ? Math.max(word.startMs, prev.endMs) : word.startMs;
    if (word.endMs <= startMs) continue; // duplicate/fully overlapped
    words.push({ text: word.text.replace(/\s+/gu, " ").trim(), startMs, endMs: word.endMs, ...(word.speaker ? { speaker: word.speaker } : {}) });
  }
  // A punctuation-only token (e.g. an orphan Urdu ؟ from the model)
  // belongs to the previous word, never to a cue of its own.
  const attached: TimedWord[] = [];
  for (const word of words) {
    if (/^[.!?…。！？؟۔।॥,;:،؛]+$/u.test(word.text) && attached.length) {
      const prev = attached[attached.length - 1];
      attached[attached.length - 1] = { ...prev, text: prev.text + word.text, endMs: Math.max(prev.endMs, word.endMs) };
    } else attached.push(word);
  }
  const normalized = normalizeNames(attached, names);

  const cues: SegmentedCue[] = [];
  const finishedCues: boolean[] = [];
  let current: TimedWord[] = [];
  const flush = (finished = false) => {
    if (!current.length) return;
    cues.push({
      text: balanceLines(joinWords(current), completeDialogue),
      start: current[0].startMs,
      end: current[current.length - 1].endMs,
    });
    finishedCues.push(finished);
    current = [];
  };
  // Dialogue pauses are usually a few hundred ms, not a full second.
  // The old fixed 1000ms rule merged separate dialogues into one cue.
  // Use the speaker's own word-gap rhythm: a boundary pause is clearly
  // longer than ordinary between-word gaps, clamped to a sane range.
  const gaps = normalized.slice(1)
    .map((word, i) => word.startMs - normalized[i].endMs)
    .filter((gap) => gap > 0 && gap < 2000)
    .sort((a, b) => a - b);
  const medianGap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 80;
  const boundaryGapMs = Math.min(650, Math.max(320, medianGap * 3.5));

  for (let i = 0; i < normalized.length; i++) {
    const word = normalized[i];
    const next = normalized[i + 1];
    current.push(word);
    const text = joinWords(current);
    const durationMs = word.endMs - current[0].startMs;
    const gapMs = next ? next.startMs - word.endMs : Infinity;
    const sentenceEnd = isSentenceEndToken(word.text);
    const clauseEnd = CLAUSE_END.test(word.text);
    const incomplete = INCOMPLETE_END.has(bareWord(word.text));

    if (!next) break;
    // Strongest boundary signals first: the model's own sentence
    // punctuation and a speaker change. Neither needs a long pause.
    if (sentenceEnd) { flush(true); continue; }
    if (word.speaker && next.speaker && word.speaker !== next.speaker) { flush(true); continue; }
    // A clause mark plus a real pause is where that dialogue ended.
    if (clauseEnd && gapMs >= 420 && text.length >= 18) { flush(true); continue; }
    // Verb-final languages (Urdu/Hindi) often lose punctuation in ASR:
    // a likely sentence-final verb + a fresh dialogue opener + even a
    // short pause is a boundary, e.g. "...دلکش ہے | میں تمہیں...".
    if (!incomplete && text.length >= 28 && gapMs >= 220 &&
      LIKELY_DIALOGUE_END.has(bareWord(word.text)) &&
      DIALOGUE_START.has(bareWord(next.text))) { flush(true); continue; }
    // Adaptive dialogue pause. Do not end on an incomplete phrase
    // unless the silence is unmistakably a new turn.
    if (gapMs >= boundaryGapMs && text.length >= 18 && (!incomplete || gapMs >= 900)) {
      flush(true);
      continue;
    }
    if (gapMs >= 900 && text.length >= 8) { flush(!incomplete); continue; }
    const nextText = joinWords([...current, next]);
    const nextDuration = next.endMs - current[0].startMs;
    const wouldOverflow = nextText.length > limits.cueChars || nextDuration > limits.cueMs;
    // Complete dialogue: never split just for reading speed. Short
    // reel cues keep the readable-speed split.
    const tooFast = !completeDialogue &&
      text.length >= 42 && text.length / Math.max(0.4, durationMs / 1000) > limits.cps && durationMs >= MIN_CUE_MS;
    if (wouldOverflow || tooFast) {
      // Split at the best earlier boundary (clause mark, likely
      // dialogue end, or longest pause), not at an arbitrary word.
      if (current.length > 4) {
        let splitAt = -1, splitScore = -Infinity;
        for (let j = 2; j < current.length - 1; j++) {
          const left = joinWords(current.slice(0, j + 1));
          const right = joinWords(current.slice(j + 1));
          if (left.length < limits.cueChars * 0.35 || right.length < 10) continue;
          if (INCOMPLETE_END.has(bareWord(current[j].text)) || INCOMPLETE_END.has(bareWord(current[j + 1].text))) continue;
          const pause = current[j + 1].startMs - current[j].endMs;
          const score =
            (CLAUSE_END.test(current[j].text) ? 500 : 0) +
            (LIKELY_DIALOGUE_END.has(bareWord(current[j].text)) ? 320 : 0) +
            (DIALOGUE_START.has(bareWord(current[j + 1].text)) ? 160 : 0) +
            Math.min(pause, 900) -
            Math.abs(left.length - limits.cueChars * 0.62);
          if (score > splitScore) { splitScore = score; splitAt = j; }
        }
        if (splitAt >= 0) {
          const tail = current.slice(splitAt + 1);
          const boundaryFinished = CLAUSE_END.test(current[splitAt].text) ||
            LIKELY_DIALOGUE_END.has(bareWord(current[splitAt].text));
          current = current.slice(0, splitAt + 1);
          flush(boundaryFinished);
          current = tail;
          continue;
        }
      }
      flush(false);
    }
  }
  flush(true);

  // Punctuation restoration in both modes. A cue is finished when the
  // boundary calculation above said so (sentence mark, speaker change,
  // dialogue pause), when a real pause follows, or when it is last.
  // Overflow fragments keep no fake terminator.
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const flat = cue.text.replace(/\n/g, " ").trim();
    const gapAfter = cues[i + 1] ? cues[i + 1].start - cue.end : Infinity;
    const finished = finishedCues[i] || gapAfter > 350 || i === cues.length - 1;
    if (finished && flat) cue.text = balanceLines(restoreDialoguePunctuation(flat), completeDialogue);
    const prevFlat = i > 0 ? cues[i - 1].text.replace(/\n/g, " ").trim() : "";
    if ((i === 0 || SENTENCE_END.test(prevFlat)) && /^\p{Ll}/u.test(cue.text)) {
      cue.text = cue.text.charAt(0).toLocaleUpperCase() + cue.text.slice(1);
    }
  }

  // Readable minimum duration: extend into following silence only,
  // never over the next cue / next speech.
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const nextStart = cues[i + 1]?.start ?? Infinity;
    const tailCap = Math.min(nextStart - 40, cue.end + 400);
    if (cue.end - cue.start < MIN_CUE_MS) cue.end = Math.max(cue.end, Math.min(tailCap, cue.start + MIN_CUE_MS));
    else cue.end = Math.max(cue.end, Math.min(tailCap, cue.end + 120));
    if (cue.end <= cue.start) cue.end = cue.start + 40;
  }
  return cues;
}

/**
 * Re-segment translated cues: merge a sentence split across cues when it
 * fits one appearance, split over-long cues at clause/sentence
 * boundaries. The overall start/end span of the original speech is
 * preserved exactly; sub-cue boundaries divide the span by text length.
 */
export function resegmentCues<T extends { text: string; start: number | null; end: number | null }>(
  cues: readonly T[],
  options: CaptionSegmentationOptions = {},
): T[] {
  const completeDialogue = options.completeDialogue === true;
  const limits = segmentationLimits(completeDialogue);
  const cleaned: T[] = [];
  for (const cue of cues) {
    let text = cue.text.replace(/\s+/gu, " ").trim();
    const leading = text.match(/^[.!?…。！？؟۔।॥]+/u)?.[0] ?? "";
    if (leading) {
      text = text.slice(leading.length).trim();
      const prev = cleaned[cleaned.length - 1];
      if (prev && !SENTENCE_END.test(prev.text.trim())) {
        cleaned[cleaned.length - 1] = { ...prev, text: prev.text.trim() + leading[0], end: cue.end ?? prev.end };
      } else if (!prev && text && !SENTENCE_END.test(text)) {
        // RTL visual-order leak: terminator stored at the start belongs
        // at the logical end of the same dialogue.
        text = text + leading[0];
      }
      if (!text) continue; // orphan punctuation cue merged above
    }
    cleaned.push({ ...cue, text });
  }
  const merged: T[] = [];
  for (const cue of cleaned) {
    const prev = merged.at(-1);
    const prevText = prev?.text.replace(/\s+/gu, " ").trim() ?? "";
    const text = cue.text.replace(/\s+/gu, " ").trim();
    if (prev && prev.start !== null && prev.end !== null && cue.start !== null && cue.end !== null
      && !SENTENCE_END.test(prevText)
      && cue.start - prev.end <= 400
      && prevText.length + 1 + text.length <= limits.cueChars
      && cue.end - prev.start <= limits.cueMs) {
      merged[merged.length - 1] = { ...prev, text: prevText + " " + text, end: cue.end };
    } else {
      merged.push({ ...cue, text });
    }
  }
  const out: T[] = [];
  for (const cue of merged) {
    const text = cue.text.replace(/\s+/gu, " ").trim();
    // One complete dialogue per appearance: a cue holding two finished
    // sentences is split at the sentence boundary even when it fits.
    // Split finished sentences, but never inside a decimal (3.5), an
    // abbreviation (Dr. Smith, Rs. 500) or an initial (A. Khan): those
    // full stops are not dialogue endings.
    const sentencePieces = (() => {
      const pieces: string[] = [];
      const re = /[.!?…。！？؟۔।॥]+[”’"')\]]*(?=\s|$)/gu;
      let last = 0; let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        const before = text.slice(last, m.index);
        const lastWord = bareWord(before.split(/\s+/u).at(-1) ?? "");
        if (m[0].startsWith(".") && (ABBREVIATION_END.has(lastWord) || /^\p{L}$/u.test(lastWord))) continue;
        pieces.push(text.slice(last, m.index + m[0].length).trim());
        last = m.index + m[0].length;
      }
      const tail = text.slice(last).trim();
      if (tail) pieces.push(tail);
      return pieces.filter(Boolean).length ? pieces.filter(Boolean) : [text];
    })();
    if ((text.length <= limits.cueChars && sentencePieces.length < 2) || cue.start === null || cue.end === null || cue.end <= cue.start) {
      out.push({ ...cue, text: balanceLines(text, completeDialogue) });
      continue;
    }
    // Split into sentence/clause pieces within the active format limit.
    const pieces: string[] = [];
    let rest = sentencePieces.length > 1 ? sentencePieces[0] : text;
    const queued = sentencePieces.length > 1 ? sentencePieces.slice(1) : [];
    while (rest.length > limits.cueChars) {
      const window = rest.slice(0, limits.cueChars + 1);
      let cut = -1;
      for (const pattern of [/[.!?…。！？؟۔।॥][”’"')\]]*\s/gu, /[,;:،؛、—–-]\s/gu, /\s/gu]) {
        let match: RegExpExecArray | null;
        while ((match = pattern.exec(window))) {
          if (match.index >= 24) cut = match.index + match[0].length;
        }
        if (cut > 0) break;
      }
      if (cut <= 0) cut = limits.cueChars;
      pieces.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) pieces.push(rest);
    for (const queuedPiece of queued) {
      let queuedRest = queuedPiece;
      while (queuedRest.length > limits.cueChars) {
        const window = queuedRest.slice(0, limits.cueChars + 1);
        let cut = -1;
        for (const pattern of [/[,;:،؛、—–-]\s/gu, /\s/gu]) {
          let match: RegExpExecArray | null;
          while ((match = pattern.exec(window))) if (match.index >= 24) cut = match.index + match[0].length;
          if (cut > 0) break;
        }
        if (cut <= 0) cut = limits.cueChars;
        pieces.push(queuedRest.slice(0, cut).trim());
        queuedRest = queuedRest.slice(cut).trim();
      }
      if (queuedRest) pieces.push(queuedRest);
    }
    const totalChars = pieces.reduce((sum, p) => sum + p.length, 0) || 1;
    let cursor = cue.start;
    let consumed = 0;
    pieces.forEach((piece, index) => {
      consumed += piece.length;
      const end = index === pieces.length - 1
        ? cue.end!
        : Math.round(cue.start! + (cue.end! - cue.start!) * (consumed / totalChars));
      out.push({
        ...cue,
        text: balanceLines(piece, completeDialogue),
        start: cursor,
        end: Math.max(cursor + 40, end),
        ...(index > 0 && "id" in cue ? { id: `${(cue as { id: string }).id}-part${index + 1}` } : {}),
      } as T);
      cursor = Math.max(cursor + 40, end);
    });
  }
  // Translated cues often lose ending punctuation. Restore it where a
  // dialogue finishes (real pause or last cue), in both modes, and
  // capitalise the next sentence start.
  for (let i = 0; i < out.length; i++) {
    const cue = out[i];
    const flat = cue.text.replace(/\n/g, " ").trim();
    const next = out[i + 1];
    const gapAfter = next && cue.end !== null && next.start !== null ? next.start - cue.end : Infinity;
    if (flat && (gapAfter > 350 || i === out.length - 1)) {
      out[i] = { ...cue, text: balanceLines(restoreDialoguePunctuation(flat), completeDialogue) };
    }
    const prevFlat = i > 0 ? out[i - 1].text.replace(/\n/g, " ").trim() : "";
    if ((i === 0 || SENTENCE_END.test(prevFlat)) && /^\p{Ll}/u.test(out[i].text)) {
      out[i] = { ...out[i], text: out[i].text.charAt(0).toLocaleUpperCase() + out[i].text.slice(1) };
    }
  }
  return out;
}
