import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseSrt } from "../src/lib/srt.ts";
import { chunkText, cuePlainText, needsTranslation, serializeTranslatedSrt, translatedFilename } from "../src/lib/srt-translator.ts";

describe("srt translator", () => {
  it("preserves numbers and timestamps exactly", () => {
    const doc = parseSrt("1\n00:00:01,000 --> 00:00:03,500\nHello <i>world</i>\n\n2\n00:00:04,000 --> 00:00:05,000\n♪ music ♪\n");
    const out = serializeTranslatedSrt(doc.cues.map((c) => ({ number: c.number, start: c.start, end: c.end, source: cuePlainText(c.text), text: "ترجمہ" })));
    assert.match(out, /^1\n00:00:01,000 --> 00:00:03,500\n/);
    assert.match(out, /\n2\n00:00:04,000 --> 00:00:05,000\n/);
    assert.equal(parseSrt(out).cues.length, 2);
  });
  it("strips markup and skips wordless cues", () => {
    assert.equal(cuePlainText("<b>Hello</b>\nworld"), "Hello world");
    assert.equal(needsTranslation("♪ ♪"), false);
    assert.equal(needsTranslation("Hello"), true);
  });
  it("chunks long text and names the output file", () => {
    assert.ok(chunkText("word ".repeat(300)).every((c) => c.length <= 450));
    assert.equal(translatedFilename("movie.srt", "ur"), "movie.ur.srt");
  });
});
