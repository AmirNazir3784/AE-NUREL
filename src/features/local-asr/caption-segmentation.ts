// Caption cue segmentation: one complete sentence per appearance when it
// fits, never a crowded wall of text. Max ~42 chars/line, max 2 lines,
// split long sentences at clause punctuation, cue start/end exactly at
// the first/last spoken word (no drift), balanced line breaks, RTL-safe
// (logical order preserved, only a newline is inserted).
import { textSeparator } from "./text-boundaries.ts";

export type TimedWord = { text: string; startMs: number; endMs: number };
export type SegmentedCue = { text: string; start: number; end: number };

export const MAX_LINE_CHARS = 72;
export const MAX_CUE_CHARS = MAX_LINE_CHARS * 2;
const MAX_CUE_MS = 9000;
const MIN_CUE_MS = 900;
const MAX_CPS = 25; // readable chars per second; completeness first
const SENTENCE_END = /[.!?…。！？؟۔।॥][”’"')\]]*$/u;
const CLAUSE_END = /[,;:،؛、—–-][”’"')\]]*$/u;

export function joinWords(words: readonly { text: string }[]): string {
  let text = "";
  for (const word of words) {
    const clean = word.text.replace(/\s+/gu, " ").trim();
    if (!clean) continue;
    text += (text ? textSeparator(text, clean) : "") + clean;
  }
  return text;
}

/** Balanced two-line break: each line <=72 chars when possible. */
export function balanceLines(text: string): string {
  const clean = text.replace(/\s+/gu, " ").trim();
  if (clean.length <= MAX_LINE_CHARS) return clean;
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
    // Prefer clause punctuation at the break, then balance, then <=72.
    const clauseBonus = CLAUSE_END.test(words[i]) ? -12 : 0;
    const over = Math.max(0, left.length - MAX_LINE_CHARS) + Math.max(0, right.length - MAX_LINE_CHARS);
    const score = over * 100 + Math.abs(left.length - right.length) + clauseBonus;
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
      if (score > 0 && score <= 2) {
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

/**
 * Segment timed words into readable cues. Cue start = first word start,
 * cue end = last word end (plus a small tail into silence, capped before
 * the next cue), so captions stay in sync with the speaker and splitting
 * never introduces drift.
 */
export function segmentTimedWords(input: readonly TimedWord[], names: readonly string[] = []): SegmentedCue[] {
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
    words.push({ text: word.text.replace(/\s+/gu, " ").trim(), startMs, endMs: word.endMs });
  }
  const normalized = normalizeNames(words, names);

  const cues: SegmentedCue[] = [];
  let current: TimedWord[] = [];
  const flush = () => {
    if (!current.length) return;
    cues.push({
      text: balanceLines(joinWords(current)),
      start: current[0].startMs,
      end: current[current.length - 1].endMs,
    });
    current = [];
  };

  for (let i = 0; i < normalized.length; i++) {
    const word = normalized[i];
    const next = normalized[i + 1];
    current.push(word);
    const text = joinWords(current);
    const durationMs = word.endMs - current[0].startMs;
    const gapMs = next ? next.startMs - word.endMs : Infinity;
    const sentenceEnd = SENTENCE_END.test(word.text);
    const clauseEnd = CLAUSE_END.test(word.text);

    if (!next) break;
    // A complete sentence gets its own appearance; never glue the next
    // sentence onto it (that made the crowded two-line walls).
    if (sentenceEnd && (text.length >= 12 || gapMs > 250 || durationMs >= 800)) { flush(); continue; }
    if (gapMs > 450 && text.length >= 20) { flush(); continue; } // dialogue pause: finish this line before the next
    const nextText = joinWords([...current, next]);
    const nextDuration = next.endMs - current[0].startMs;
    const wouldOverflow = nextText.length > MAX_CUE_CHARS || nextDuration > MAX_CUE_MS;
    const tooFast = text.length >= 90 && text.length / Math.max(0.4, durationMs / 1000) > MAX_CPS && durationMs >= 2500;
    if (wouldOverflow || tooFast) {
      // Prefer splitting at the last clause boundary inside the cue when
      // the tail still reads as a phrase; otherwise split here.
      if (!clauseEnd && !sentenceEnd && current.length > 4) {
        let splitAt = -1;
        for (let j = current.length - 2; j >= 2; j--) {
          if (CLAUSE_END.test(current[j].text) && joinWords(current.slice(j + 1)).length >= 10) { splitAt = j; break; }
        }
        if (splitAt >= 0) {
          const tail = current.slice(splitAt + 1);
          current = current.slice(0, splitAt + 1);
          flush();
          current = tail;
          continue;
        }
      }
      flush();
    }
  }
  flush();

  // Punctuation restoration (2026-12-24): Gemini/Whisper word streams
  // often carry no full stops at all, so a finished dialogue showed with
  // no ending punctuation and the next line started lower-case. A cue
  // that ends at a real pause (or the last cue) is a complete dialogue:
  // give it its terminator in its own script, and capitalise the next
  // sentence. Mid-sentence clause splits keep their comma, untouched.
  const QUESTION_START = /^(who|what|where|when|why|how|do|does|did|is|are|was|were|can|could|will|would|should|kya|kyun|kaise|kab|kahan)\b/iu;
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const flat = cue.text.replace(/\n/g, " ").trim();
    const gapAfter = cues[i + 1] ? cues[i + 1].start - cue.end : Infinity;
    const finished = gapAfter > 350 || i === cues.length - 1;
    if (finished && flat && !SENTENCE_END.test(flat) && !CLAUSE_END.test(flat)) {
      const question =
        QUESTION_START.test(flat) ||
        /^(क्या|क्यों|कैसे|کیا|کیوں|کیسے|هل|ما|من|كيف|لماذا|آیا|چرا|چگونه|কী|কেন|কীভাবে|என்ன|ஏன்|எப்படி|ఏమి|ఎందుకు|ఎలా|무엇|왜|어떻게|kim|ne|neden|nasıl|apa|mengapa|bagaimana|gì|tại sao|อะไร|ทำไม|ποιος|τι|γιατί|מי|מה|למה|kto|co|dlaczego|wie|wat|waarom|chi|cosa|perché|wer|was|wie|warum|quem|como|porque|кто|что|как|почему|хто|що|як|чому)/iu.test(flat) ||
        /(کیا|क्या|吗|嗎|呢|か|까)\s*$/u.test(flat);
      // Terminator in the dialogue's own script, all languages:
      // Urdu ۔/؟, Arabic/Persian ./؟, Hindi-Marathi-Nepali danda,
      // other Indic ./, CJK 。/？, Armenian ։/՞, Ethiopic ።,
      // Myanmar ။, Khmer ។, Tibetan །, Greek ./; (question mark),
      // Thai/Lao take no full stop, everything else ./?
      const urduScript = /[ےھٹڈڑںۓ]/u.test(flat);
      const terminator = urduScript
        ? (question ? "\u061F" : "\u06D4")
        : /[\u0600-\u06FF\u0750-\u077F]/u.test(flat)
          ? (question ? "\u061F" : ".")
          : /[\u0900-\u097F]/u.test(flat)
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
      cue.text = balanceLines(flat + terminator);
    }
    // Capitalise a sentence start (Latin/Greek/Cyrillic) when the
    // previous cue ended a sentence, or for the very first cue.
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
export function resegmentCues<T extends { text: string; start: number | null; end: number | null }>(cues: readonly T[]): T[] {
  const merged: T[] = [];
  for (const cue of cues) {
    const prev = merged.at(-1);
    const prevText = prev?.text.replace(/\s+/gu, " ").trim() ?? "";
    const text = cue.text.replace(/\s+/gu, " ").trim();
    if (prev && prev.start !== null && prev.end !== null && cue.start !== null && cue.end !== null
      && !SENTENCE_END.test(prevText)
      && cue.start - prev.end <= 400
      && prevText.length + 1 + text.length <= MAX_CUE_CHARS
      && cue.end - prev.start <= MAX_CUE_MS) {
      merged[merged.length - 1] = { ...prev, text: prevText + " " + text, end: cue.end };
    } else {
      merged.push({ ...cue, text });
    }
  }
  const out: T[] = [];
  for (const cue of merged) {
    const text = cue.text.replace(/\s+/gu, " ").trim();
    if (text.length <= MAX_CUE_CHARS || cue.start === null || cue.end === null || cue.end <= cue.start) {
      out.push({ ...cue, text: balanceLines(text) });
      continue;
    }
    // Split into sentence/clause pieces of <=84 chars.
    const pieces: string[] = [];
    let rest = text;
    while (rest.length > MAX_CUE_CHARS) {
      const window = rest.slice(0, MAX_CUE_CHARS + 1);
      let cut = -1;
      for (const pattern of [/[.!?…。！？؟۔।॥][”’"')\]]*\s/gu, /[,;:،؛、—–-]\s/gu, /\s/gu]) {
        let match: RegExpExecArray | null;
        while ((match = pattern.exec(window))) {
          if (match.index >= 24) cut = match.index + match[0].length;
        }
        if (cut > 0) break;
      }
      if (cut <= 0) cut = MAX_CUE_CHARS;
      pieces.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) pieces.push(rest);
    const totalChars = pieces.reduce((sum, p) => sum + p.length, 0) || 1;
    let cursor = cue.start;
    pieces.forEach((piece, index) => {
      const end = index === pieces.length - 1
        ? cue.end!
        : Math.round(cursor + (cue.end! - cue.start!) * (piece.length / totalChars));
      out.push({
        ...cue,
        text: balanceLines(piece),
        start: cursor,
        end: Math.max(cursor + 40, end),
        ...(index > 0 && "id" in cue ? { id: `${(cue as { id: string }).id}-part${index + 1}` } : {}),
      } as T);
      cursor = Math.max(cursor + 40, end);
    });
  }
  return out;
}
