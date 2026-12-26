// Restore tokenizer subwords/punctuation without altering recognized words.
// This applies to all text; it is not a vocabulary or phrase replacement list.
export function textSeparator(left: string, right: string) {
  if (/^[\p{Pe}\p{Pf}.,!?;:،؛。！？、؟।॥۔%]/u.test(right) || /^[-‐‑’']/u.test(right) && /\p{L}$/u.test(left) || /[\p{Ps}\p{Pi}]$/u.test(left)) return "";
  // Scripts written without spaces between words: joining timed words
  // with a space made Thai/Lao/Khmer/Myanmar/CJK captions read as
  // broken fragments. Keep them joined as written.
  const noSpace = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]$/u;
  const noSpaceStart = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
  if (noSpace.test(left) && noSpaceStart.test(right)) return "";
  return " ";
}
