import type { ProductIconName } from "./icons";
import { autoCaptionReleased } from "./caption-release.ts";
import { autoCaptionTool } from "./ai-tools.ts";
import { compressionTools } from "./compression-tools.ts";
import { mediaTools } from "./media-tools.ts";
import { readablePosts } from "../content/blog/registry.ts";

export const categories = [
  { id: "subtitle-tools", title: "Subtitle Tools", icon: "subtitle", description: "Get your words in sync and ready to watch." },
  { id: "video-tools", title: "Video Tools", icon: "video", description: "Compress, crop and change your video's background." },
  { id: "image-tools", title: "Image Tools", icon: "image", description: "Prepare smaller images for sharing and upload forms." },
] as const;

export type CategoryId = (typeof categories)[number]["id"] | "caption-generation" | "ai-tools" | "video-tools" | "image-tools";
export type Tool = {
  title: string;
  description: string;
  href: string;
  category: string;
  categoryId: CategoryId;
  icon: ProductIconName;
  group?: "Timing & Editing" | "Format Conversion" | "Caption Generation" | "Video Tools" | "Image Tools";
  processing: "local" | "cloud";
};

// Only released tools and categories belong in this public registry.
export const tools: readonly Tool[] = [
  ...(autoCaptionReleased() ? [autoCaptionTool] : []),
  {
    title: "SRT Timing Adjuster",
    description: "Move all SRT subtitle timestamps earlier or later.",
    href: "/srt-timing-adjuster",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    icon: "srt-timing",
    group: "Timing & Editing",
    processing: "local",
  },
  {
    title: "SRT Merger",
    description: "Combine up to 10 SRT files in order and check the timing at each join.",
    href: "/srt-merger",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    icon: "srt-merge",
    group: "Timing & Editing",
    processing: "local",
  },
  {
    title: "SRT Splitter",
    description: "Split an SRT by number of parts, subtitles per file, or time interval.",
    href: "/srt-splitter",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    icon: "srt-split",
    group: "Timing & Editing",
    processing: "local",
  },
  {
    title: "Subtitle Editor",
    description: "Edit SRT or VTT subtitle text and timing, with undo and redo.",
    href: "/srt-editor-online",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    group: "Timing & Editing",
    icon: "srt-editor",
    processing: "local",
  },
  {
    title: "SRT Translator",
    description: "Translate SRT subtitles into 100 languages, keeping every timestamp unchanged.",
    href: "/subtitle-translator-online-free",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    group: "Timing & Editing",
    icon: "srt-translate",
    processing: "local",
  },
  {
    title: "Subtitle Sync Fixer",
    description: "Fix subtitles that gradually go out of sync using two reference times.",
    href: "/subtitle-sync-fixer",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    group: "Timing & Editing",
    icon: "subtitle-sync",
    processing: "local",
  },
  {
    title: "Subtitle Overlap Fixer",
    description: "Find overlapping subtitles and review timing repairs in SRT or VTT files.",
    href: "/subtitle-overlap-fixer",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    group: "Timing & Editing",
    icon: "subtitle-overlap",
    processing: "local",
  },
  {
    title: "SRT to VTT Converter",
    description: "Convert SRT subtitles to VTT, keeping their text and timing.",
    href: "/srt-to-vtt",
    category: "Subtitle Tools",
    categoryId: "subtitle-tools",
    group: "Format Conversion",
    icon: "srt-to-vtt",
    processing: "local",
  },
  { title: "VTT to SRT Converter", description: "Convert VTT subtitles to SRT.", href: "/vtt-to-srt", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "vtt-to-srt", processing: "local" },
  { title: "SRT to TXT Converter", description: "Extract a readable transcript from SRT subtitles.", href: "/srt-to-txt", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "srt-to-txt", processing: "local" },
  { title: "ASS / SSA to SRT Converter", description: "Convert ASS or SSA dialogue into SRT subtitles.", href: "/ass-to-srt", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "ass-to-srt", processing: "local" },
  { title: "SRT to ASS Converter", description: "Convert SRT subtitles to ASS with a default style.", href: "/srt-to-ass", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "srt-to-ass", processing: "local" },
  { title: "SRT to JSON Converter", description: "Convert SRT cues into a structured JSON array.", href: "/srt-to-json", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "srt-to-json", processing: "local" },
  { title: "VTT to TXT Converter", description: "Extract a readable transcript from VTT subtitles.", href: "/vtt-to-txt", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "srt-to-txt", processing: "local" },
  { title: "SBV to SRT Converter", description: "Convert YouTube SBV captions to standard SRT subtitles.", href: "/sbv-to-srt", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "vtt-to-srt", processing: "local" },
  { title: "SRT to SBV Converter", description: "Convert SRT subtitles to basic YouTube SBV captions.", href: "/srt-to-sbv", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "srt-to-vtt", processing: "local" },
  { title: "SRT to MP4 Converter", description: "Render subtitle text as a silent MP4 video, with straightforward controls.", href: "/srt-to-mp4", category: "Subtitle Tools", categoryId: "subtitle-tools", group: "Format Conversion", icon: "video", processing: "local" },
  { title: "Video Compressor", description: "Set a size target, compress your video and preview the result.", href: "/video-compressor", category: "Video Tools", categoryId: "video-tools", group: "Video Tools", icon: "video", processing: "local" },
  { title: "Video Cropper", description: "Frame precisely with social presets, pixel controls and a live crop preview.", href: "/video-cropper", category: "Video Tools", categoryId: "video-tools", group: "Video Tools", icon: "video", processing: "local" },
  { title: "Free Green Screen Remover", description: "Refine your cutout, replace the background and export a fresh scene.", href: "/free-green-screen-remover", category: "Video Tools", categoryId: "video-tools", group: "Video Tools", icon: "video", processing: "local" },
  { title: "Audio to Text", description: "Convert audio and video speech to text and subtitles.", href: "/free-audio-to-text-converter-online", category: "Audio Tools", categoryId: "ai-tools", group: "Caption Generation", icon: "subtitle", processing: "local" },
  { title: "Podcast to Captions", description: "Turn podcast audio into timed captions.", href: "/podcast-to-captions", category: "Audio Tools", categoryId: "ai-tools", group: "Caption Generation", icon: "subtitle", processing: "local" },
  ...compressionTools,
  ...mediaTools,
];

export function relatedTools(href: string): readonly Tool[] {
  const current = tools.find((tool) => tool.href === href);
  return current ? tools.filter((tool) => tool.href !== href && tool.categoryId === current.categoryId) : [];
}

export function toolsInCategory(categoryId: CategoryId): readonly Tool[] {
  return tools.filter((tool) => tool.categoryId === categoryId);
}

export function searchTools(query: string, collection: readonly Tool[] = tools): readonly Tool[] {
  const q = query.toLowerCase().trim();
  const terms = q.split(/\s+/).filter(Boolean);
  const score = (tool: Tool) => {
    const title = tool.title.toLowerCase();
    if (title === q) return 0;
    if (title.startsWith(q)) return 1;
    if (title.includes(q)) return 2;
    if (terms.every((term) => title.includes(term))) return 3;
    return 4;
  };
  return collection.filter((tool) => {
    const text = `${tool.title} ${tool.description} ${tool.category}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => score(a) - score(b));
}

export const blogPosts = [
  { title: "Fix subtitles out of sync", href: "/blog/fix-subtitles-out-of-sync" },
  { title: "Convert audio to text online free", href: "/blog/convert-audio-to-text-online-free" },
] as const;
export function searchBlogs(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return readablePosts().filter((post) => terms.every((term) => post.title.toLowerCase().includes(term))).map((post) => ({ title: post.title, href: `/blog/${post.slug}` }));
}
