import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools";
import { PRODUCTION_SITE_ORIGIN, validatedSiteOrigin } from "@/lib/site-origin";
import { publishedPosts } from "@/content/blog/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
  // Only indexable public pages and the released tool registry belong here.
  // Preview, account, API and redirect routes deliberately stay excluded.
  const routes = [
    "/",
    "/tools",
    "/free-audio-to-text-converter-online",
    // Auto Caption Generator indexing resumed with its new content
    // (Faisal, Dec 11, 2026).
    "/auto-caption-generator",
    "/about",
    "/help",
    "/privacy",
    ...tools.map((tool) => tool.href),
  ];

  // Tool/static pages carry the date of their last real content update so
  // Google knows when to recrawl (Dec 14, 2026 redesign/slug/All Tools
  // bundle). Bump this constant only when page content actually changes —
  // never a daily-changing date.
  const CONTENT_UPDATED = "2026-12-14";
  // Blog guides Google reported as "Discovered - currently not indexed"
  // (Search Console export, Dec 22, 2026) stay published but out of the
  // sitemap at Faisal's direction; tool pages and indexed guides remain.
  const SITEMAP_EXCLUDED_BLOG_SLUGS = new Set([
    "after-effects-caption-text-animators",
    "after-effects-subtitles-srt-workflow",
    "capcut-auto-captions-review",
    "choose-free-caption-software",
    "davinci-resolve-import-srt",
    "davinci-resolve-subtitle-export",
    "davinci-resolve-subtitle-track-style",
    "export-srt-premiere-pro",
    "fix-garbled-subtitle-characters",
    "fix-overlapping-subtitles",
    "import-srt-capcut-desktop-web",
    "import-srt-premiere-pro",
    "merge-srt-files-correct-offsets",
    "mp4-transcription-no-audio-track",
    "open-closed-captions-subtitles-difference",
    "podcast-captions-multiple-speakers",
    "podcast-clips-caption-timing",
    "premiere-caption-styles-vs-animation",
    "premiere-pro-transcript-to-captions",
    "speaker-labels-sound-cues-captions",
    "split-srt-files-keep-reset-timestamps",
    "srt-ass-conversion-styling-loss",
    "srt-to-json-timestamps-data",
    "srt-to-mp4-subtitle-video-explained",
    "srt-to-text-readable-transcript",
    "srt-vs-vtt-subtitle-formats",
    "subtitle-delivery-quality-checklist",
    "subtitle-reading-speed-cps",
    "subtitle-timestamps-frame-rate-explained",
    "transcribe-long-audio-in-sections",
    "transcript-vs-subtitles-timestamps",
    "translated-subtitles-too-long",
    "upload-srt-youtube-captions",
    "vertical-video-caption-placement",
    "webvtt-captions-not-showing-html-video",
    "youtube-auto-captions-not-available",
    "youtube-transcript-own-video-download",
  ]);
  const posts = publishedPosts().filter((post) => !SITEMAP_EXCLUDED_BLOG_SLUGS.has(post.slug));
  return [
    ...Array.from(new Set([...routes, ...(posts.length ? ["/blog"] : [])]), (route) => ({ url: origin + route, lastModified: CONTENT_UPDATED })),
    ...posts.map(post => ({ url: `${origin}/blog/${post.slug}`, lastModified: post.updatedAt ?? post.publishedAt })),
  ];
}
