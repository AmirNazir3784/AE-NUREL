import { batchDrafts } from "./batch-drafts.ts";
import { questionsForSlug } from "./faqs/index.ts";
import { blogReleaseDateForSlug } from "./releases/2026-11-12.ts";

const fixedIds: Record<string, string> = {
  "convert-audio-to-text-online-free": "audio-to-text-guide",
  "fix-subtitles-out-of-sync": "subtitle-sync-guide",
  "srt-vs-vtt-subtitle-formats": "subtitle-formats-guide",
};

// Prefer next steps the writer already chose in the article. This does not
// manufacture links to satisfy a numeric quota or expose drafts in production.
function contextualRelatedIds(article: (typeof batchDrafts)[number]) {
  const matches = JSON.stringify(article.sections).matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g);
  return [...new Set([...matches].map(match => match[1]))]
    .filter(slug => slug !== article.slug)
    .map(slug => fixedIds[slug] ?? `draft-${slug}`);
}

export type BlogCategory = "Audio Transcription" | "Video to Text" | "Auto Captions" | "Subtitle Tutorials" | "Video & Audio Conversion";
export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  category: BlogCategory;
  status: "draft" | "published";
  publishedAt?: string;
  updatedAt?: string;
  author?: { name: string; url?: string; type: "Person" | "Organization" };
  sections: readonly { id: string; title: string }[];
  relatedIds: readonly string[];
  // Estimated reading time in minutes, from the article's own words at
  // ~200 words per minute (same counting convention as inspectArticle in
  // scripts/blog/autopilot.mjs: title, introduction, body and FAQ answers).
  readMinutes: number;
};

// Whitespace-delimited word count over plain values, following the repo's
// article counting convention (title, introduction, body blocks, FAQ answers).
function wordsOf(value: unknown): number {
  if (typeof value === "string") return value.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(value)) return value.reduce((total, item) => total + wordsOf(item), 0);
  if (value && typeof value === "object") return Object.values(value).reduce((total, item) => total + wordsOf(item), 0);
  return 0;
}

function readMinutesForArticle(article: (typeof batchDrafts)[number]): number {
  const faq = questionsForSlug(article.slug);
  const words = wordsOf(article.sections.map(section => section.blocks))
    + wordsOf(article.introduction)
    + wordsOf(article.title)
    + (faq ? wordsOf(faq.items.map(item => [item.question, item.answer, item.discussion])) : 0);
  return Math.max(1, Math.round(words / 200));
}

// Blogs 01-07 were rewritten and republished Dec 28-29, 2026. Keep their
// original Nov 12, 2026 published date; expose Dec 29 as the updated date
// for the article byline, BlogPosting schema and sitemap lastModified.
const REWRITTEN_BLOG_UPDATED_AT = "2026-12-29";
const REWRITTEN_BLOG_SLUGS: ReadonlySet<string> = new Set([
  "after-effects-caption-text-animators",
  "after-effects-subtitles-srt-workflow",
  "capcut-auto-captions-review",
  "choose-free-caption-software",
  "davinci-resolve-import-srt",
  "davinci-resolve-subtitle-export",
  "davinci-resolve-subtitle-track-style",
]);

export const blogPosts: readonly BlogPost[] = [{
  id: "audio-to-text-guide",
  slug: "convert-audio-to-text-online-free",
  title: "How to Convert Audio to Text Online for Free (MP3, WAV & Voice Recordings)",
  seoTitle: "How to Convert Audio to Text Online for Free",
  description: "A free audio to text converter online turns interviews, lectures, and voice notes into editable text.",
  category: "Audio Transcription",
  status: "published",
  publishedAt: "2026-10-29T14:18:15+05:00",
  author: { name: "AENural", type: "Organization", url: "https://aenural.com/about" },
  sections: [
    { id: "convert-audio-to-text", title: "Convert audio to text" },
    { id: "recording-formats", title: "MP3, WAV & voice recordings" },
    { id: "choose-a-free-converter", title: "Choose a free converter" },
    { id: "accuracy-and-problems", title: "Accuracy & common problems" },
    { id: "frequently-asked-questions", title: "Frequently asked questions" },
    { id: "start-transcribing", title: "Start transcribing" },
  ],
  relatedIds: [],
  // Measured Dec 5, 2026 from the article text (~618 words at ~200 wpm).
  readMinutes: 3,
}, {
  id: "subtitle-sync-guide",
  slug: "fix-subtitles-out-of-sync",
  title: "How to Fix Subtitles Out of Sync: Delay, Drift and Cuts",
  seoTitle: "How to Fix Subtitles Out of Sync: SRT Delay and Drift",
  description: "Fix subtitles that appear early, late or drift over time. Diagnose the pattern, calculate a shift, use two reference points, and check your corrected SRT or VTT.",
  category: "Subtitle Tutorials",
  status: "published",
  publishedAt: "2026-11-03T05:16:48.613Z",
  author: { name: "AENural", type: "Organization", url: "https://aenural.com/about" },
  sections: [
    { id: "diagnose-the-pattern", title: "Identify the timing pattern" },
    { id: "fix-a-constant-delay", title: "Fix a constant delay" },
    { id: "fix-gradual-drift", title: "Fix gradual drift" },
    { id: "fix-a-sudden-jump", title: "Fix a sudden jump" },
    { id: "avoid-wrong-fixes", title: "Avoid the wrong fix" },
    { id: "check-the-result", title: "Check the result" },
    { id: "subtitle-sync-questions", title: "Subtitle sync questions" },
  ],
  relatedIds: [],
  // Measured Dec 5, 2026 from the article text (~1,454 words at ~200 wpm).
  readMinutes: 7,
}, {
  id: "subtitle-formats-guide",
  slug: "srt-vs-vtt-subtitle-formats",
  title: "SRT vs VTT: Which Subtitle Format Should You Use?",
  seoTitle: "SRT vs VTT: Choose the Right Subtitle Format",
  description: "Compare SRT and VTT with matching sample downloads. Choose for YouTube, web video or an editor, understand conversion losses, and check your subtitle delivery.",
  category: "Subtitle Tutorials",
  status: "published",
  publishedAt: blogReleaseDateForSlug("srt-vs-vtt-subtitle-formats"),
  author: { name: "AENural", type: "Organization", url: "https://aenural.com/about" },
  sections: [
    { id: "choose-for-the-destination", title: "Choose for the destination" },
    { id: "compare-the-files", title: "Compare real sample files" },
    { id: "practical-differences", title: "Practical differences" },
    { id: "youtube-and-web-video", title: "YouTube & web video" },
    { id: "convert-without-surprises", title: "Conversion losses" },
    { id: "check-your-delivery", title: "Delivery checklist" },
    { id: "format-questions", title: "Format questions" },
  ],
  relatedIds: ["subtitle-sync-guide"],
  // Measured Dec 5, 2026 from the article text (~627 words at ~200 wpm).
  readMinutes: 3,
}, ...batchDrafts.map(article => ({
  id: `draft-${article.slug}`,
  slug: article.slug,
  title: article.title,
  seoTitle: article.seoTitle,
  description: article.description,
  category: article.category,
  status: blogReleaseDateForSlug(article.slug) ? "published" as const : "draft" as const,
  publishedAt: blogReleaseDateForSlug(article.slug),
  updatedAt: REWRITTEN_BLOG_SLUGS.has(article.slug) ? REWRITTEN_BLOG_UPDATED_AT : undefined,
  author: { name: "AENural", type: "Organization" as const, url: "https://aenural.com/about" },
  sections: [
    ...article.sections.map(({ id, title }) => ({ id, title })),
    ...(questionsForSlug(article.slug) ? [{ id: "reader-questions", title: "Reader questions" }] : []),
  ],
  relatedIds: contextualRelatedIds(article),
  readMinutes: readMinutesForArticle(article),
}))];

// Unpublished Dec 22, 2026 (Faisal): Search Console reported these guides
// as "Discovered - currently not indexed". They stay in code as backup and
// will be republished one per day after tool pages recrawl — remove a slug
// from this set to republish that guide (page, listing, search and sitemap
// all follow publishedPosts/readablePosts).
export const UNPUBLISHED_BLOG_SLUGS: ReadonlySet<string> = new Set([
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

export function publishedPosts(posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return posts.filter(post => post.status === "published" && post.publishedAt && !UNPUBLISHED_BLOG_SLUGS.has(post.slug))
    .sort((a, b) => Date.parse(b.publishedAt!) - Date.parse(a.publishedAt!) || a.slug.localeCompare(b.slug));
}

// Drafts are visible exclusively to the local development server. No flag can
// expose them in a production build, sitemap, or published related-post list.
export function readablePosts(posts: readonly BlogPost[] = blogPosts) {
  return process.env.NODE_ENV === "development" ? posts.filter(post => !UNPUBLISHED_BLOG_SLUGS.has(post.slug)) : publishedPosts(posts);
}

export function postForSlug(slug: string, posts: readonly BlogPost[] = blogPosts) {
  return readablePosts(posts).find(post => post.slug === slug);
}

// Every published guide ends with exactly three relevant published guides.
// Rewritten blogs 01-07 keep Faisal's Dec 28-29, 2026 related choices; the
// older guides use curated cross-category links instead of the first three
// same-category posts, so Video & Audio Conversion guides are not left with
// only one related card.
const RELATED_SLUGS: Record<string, readonly string[]> = {
  "convert-audio-to-text-online-free": ["clean-up-ai-transcript", "m4a-voice-recording-transcription-import", "transcribe-noisy-audio-accurately"],
  "fix-subtitles-out-of-sync": ["davinci-resolve-import-srt", "subtitle-line-breaks-readable-captions", "fix-invalid-srt-file"],
  "fix-invalid-srt-file": ["sbv-to-srt-youtube-caption-files", "subtitle-line-breaks-readable-captions", "capcut-srt-export-missing"],
  "sbv-to-srt-youtube-caption-files": ["fix-invalid-srt-file", "youtube-translated-subtitle-tracks", "davinci-resolve-subtitle-export"],
  "subtitle-line-breaks-readable-captions": ["davinci-resolve-subtitle-track-style", "fix-invalid-srt-file", "capcut-auto-captions-review"],
  "clean-up-ai-transcript": ["convert-audio-to-text-online-free", "podcast-transcript-to-show-notes", "transcribe-noisy-audio-accurately"],
  "wav-vs-mp3-transcription": ["m4a-voice-recording-transcription-import", "transcribe-noisy-audio-accurately", "convert-audio-to-text-online-free"],
  "transcribe-noisy-audio-accurately": ["wav-vs-mp3-transcription", "clean-up-ai-transcript", "convert-audio-to-text-online-free"],
  "m4a-voice-recording-transcription-import": ["wav-vs-mp3-transcription", "convert-audio-to-text-online-free", "clean-up-ai-transcript"],
  "extract-audio-video-mp3-wav": ["compress-captioned-video-readable-text", "convert-audio-to-text-online-free", "podcast-transcript-to-show-notes"],
  "capcut-srt-export-missing": ["capcut-auto-captions-review", "fix-invalid-srt-file", "davinci-resolve-subtitle-export"],
  "youtube-translated-subtitle-tracks": ["choose-subtitle-translator", "after-effects-subtitles-srt-workflow", "sbv-to-srt-youtube-caption-files"],
  "podcast-transcript-to-show-notes": ["clean-up-ai-transcript", "convert-audio-to-text-online-free", "extract-audio-video-mp3-wav"],
  "choose-subtitle-translator": ["youtube-translated-subtitle-tracks", "after-effects-subtitles-srt-workflow", "subtitle-line-breaks-readable-captions"],
  "compress-captioned-video-readable-text": ["extract-audio-video-mp3-wav", "davinci-resolve-subtitle-export", "capcut-auto-captions-review"],
  "after-effects-caption-text-animators": ["after-effects-subtitles-srt-workflow", "capcut-auto-captions-review", "choose-free-caption-software"],
  "after-effects-subtitles-srt-workflow": ["after-effects-caption-text-animators", "davinci-resolve-import-srt", "davinci-resolve-subtitle-export"],
  "capcut-auto-captions-review": ["choose-free-caption-software", "after-effects-caption-text-animators", "davinci-resolve-subtitle-track-style"],
  "choose-free-caption-software": ["capcut-auto-captions-review", "after-effects-caption-text-animators", "after-effects-subtitles-srt-workflow"],
  "davinci-resolve-import-srt": ["davinci-resolve-subtitle-export", "davinci-resolve-subtitle-track-style", "after-effects-subtitles-srt-workflow"],
  "davinci-resolve-subtitle-export": ["davinci-resolve-import-srt", "davinci-resolve-subtitle-track-style", "after-effects-subtitles-srt-workflow"],
  "davinci-resolve-subtitle-track-style": ["davinci-resolve-import-srt", "davinci-resolve-subtitle-export", "after-effects-caption-text-animators"],
};

export function relatedPosts(post: BlogPost) {
  const curated = RELATED_SLUGS[post.slug];
  if (curated) return curated.map(slug => publishedPosts().find(candidate => candidate.slug === slug)).filter((candidate): candidate is BlogPost => Boolean(candidate));
  const candidates = publishedPosts().filter(candidate => candidate.id !== post.id && (post.relatedIds.includes(candidate.id) || candidate.category === post.category));
  return candidates.sort((a, b) => {
    const score = (candidate: BlogPost) => post.relatedIds.includes(candidate.id) ? 2 : candidate.category === post.category ? 1 : 0;
    return score(b) - score(a);
  }).slice(0, 3);
}
