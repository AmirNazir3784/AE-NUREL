import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { config, proxy } from "../src/proxy.ts";

describe("old /tools addresses return 410 Gone", () => {
  it("matches only /tools/<anything>, never /tools itself or root slugs", () => {
    assert.equal(config.matcher, "/tools/:path+");
    // :path+ requires at least one segment after /tools.
    const matches = (pathname) => /^\/tools\/.+/.test(pathname);
    for (const old of [
      "/tools/srt-timing-adjuster",
      "/tools/srt-merger",
      "/tools/srt-splitter",
      "/tools/subtitle-sync-fixer",
      "/tools/subtitle-overlap-fixer",
      "/tools/video-compressor",
      "/tools/video-cropper",
      "/tools/free-green-screen-remover",
      "/tools/free-audio-to-text-converter-online",
      "/tools/auto-caption-generator",
      "/tools/compress-video-to-10mb",
      "/tools/reduce-video-file-size",
      "/tools/compress-video-for-whatsapp",
      "/tools/srt-to-sbv",
      "/tools/srt-to-mp4",
      "/tools/ass-to-srt",
      "/tools/podcast-to-captions",
      "/tools/srt-to-vtt",
      "/tools/srt-to-ass",
    ]) {
      assert.ok(matches(old), old);
    }
    for (const live of ["/tools", "/srt-merger", "/video-compressor", "/auto-caption-generator", "/"]) {
      assert.ok(!matches(live), live);
    }
  });

  it("responds 410 with noindex", async () => {
    const response = proxy(new Request("https://aenural.com/tools/srt-merger"));
    assert.equal(response.status, 410);
    assert.equal(response.headers.get("x-robots-tag"), "noindex");
    assert.equal(await response.text(), "Gone");
  });
});
