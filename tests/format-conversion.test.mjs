import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
import { tools } from "../src/lib/tools.ts";
import { publishedPosts } from "../src/content/blog/registry.ts";

const expected = ["srt-to-vtt", "vtt-to-srt", "srt-to-ass", "srt-to-txt", "srt-to-json", "vtt-to-txt", "srt-to-mp4", "sbv-to-srt", "srt-to-sbv", "ass-to-srt"];
const added = ["vtt-to-txt", "sbv-to-srt", "srt-to-sbv", "srt-to-mp4"];
describe("completed Format Conversion discovery", () => {
  it("preserves ten format tools alongside twenty-five released free tools", () => {
    assert.deepEqual(tools.filter(t => t.group === "Format Conversion").map(t => t.href.split("/").at(-1)).sort(), [...expected].sort());
    assert.equal(tools.length, 27);
    assert.equal(new Set(tools.map(t => t.href)).size, 27);
  });
  it("gives the four new pages unique metadata, H1s, breadcrumbs and related tools", async () => {
    const titles = new Set();
    for (const route of added) {
      // Page paths follow the tool registry href (tools moved out of
      // /tools/ live at /<slug> since Dec 4, 2026).
      const tool = tools.find(t => t.href.endsWith("/" + route));
      assert.ok(tool, `tool ${route} in registry`);
      const page = await readFile(new URL("../src/app" + tool.href + "/page.tsx", import.meta.url), "utf8");
      const title = /pageMetadata\("([^"]+)"/.exec(page)?.[1];
      assert.ok(title); titles.add(title);
      assert.ok(['ToolHeader','ToolHero'].some(tag=>page.includes(tag+' title="' + title.split(" — ")[0] + '"')));
      assert.match(page, /<ToolLayout/); assert.match(page, /<RelatedTools/);
      assert.ok(page.includes('"' + tool.href + '"'));
      assert.doesNotMatch(page, /index: false/);
    }
    assert.equal(titles.size, 4);
  });
  it("includes all released converters in the sitemap when a real origin is configured", async () => {
    let source = await readFile(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
    source = source.replace('"@/lib/tools"', JSON.stringify(new URL("../src/lib/tools.ts", import.meta.url).href))
      .replace('"@/lib/site-origin"', JSON.stringify(new URL("../src/lib/site-origin.ts", import.meta.url).href))
      .replace('"@/content/blog/registry"', JSON.stringify(new URL('../src/content/blog/registry.ts', import.meta.url).href));
    const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
    const { default: sitemap } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
    const previous = process.env.SITE_URL;
    try {
      process.env.SITE_URL = "https://tools.example";
      const urls = sitemap().map(entry => entry.url);
      // 36 = 9 fixed routes + 27 released tools ("/source-window" hidden while Coming Soon, Dec 7, 2026).
      assert.equal(urls.length, 36 + (publishedPosts().length ? 1 : 0) + publishedPosts().length);
      // Sitemap URLs follow the tool registry href (moved tools live at
      // /<slug>, indexed tools stay at /tools/<slug>).
      for (const route of expected) {
        const tool = tools.find(t => t.href.endsWith("/" + route));
        assert.ok(tool, `tool ${route} in registry`);
        assert.ok(urls.includes("https://tools.example" + tool.href));
      }
      delete process.env.SITE_URL;
      assert.equal(sitemap().length, 36 + (publishedPosts().length ? 1 : 0) + publishedPosts().length);
      for (const route of expected) {
        const tool = tools.find(t => t.href.endsWith("/" + route));
        assert.ok(tool, `tool ${route} in registry`);
        assert.ok(sitemap().some(entry => entry.url === "https://aenural.com" + tool.href));
      }
    } finally { if (previous === undefined) delete process.env.SITE_URL; else process.env.SITE_URL = previous; }
  });
  it("loads video encoding only after rendering is requested, with no file-upload endpoint", async () => {
    const component = await readFile(new URL("../src/features/srt-to-mp4/srt-to-mp4.tsx", import.meta.url), "utf8");
    const renderer = await readFile(new URL("../src/features/srt-to-mp4/render-mp4.ts", import.meta.url), "utf8");
    assert.ok(component.indexOf('import("./render-mp4")') > component.indexOf("async function render()"));
    assert.match(renderer, /await import\("mediabunny"\)/);
    assert.doesNotMatch(component + renderer, /fetch\(|XMLHttpRequest|FormData|\/api\//);
    assert.match(component, /video.id !== operation.current/);
  });
});
