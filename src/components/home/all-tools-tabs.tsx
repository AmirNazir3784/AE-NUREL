"use client";
import { useMemo, useRef, useState } from "react";
import Link from "@/components/site/page-link";
import { ToolIcon } from "@/components/ui/icon-tile";
import type { ProductIconName } from "@/lib/icons";
import styles from "./lower-homepage.module.css";

type ToolEntry = {
  title: string;
  description: string;
  href: string;
  icon: ProductIconName;
  keywords: string;
};

type ToolGroup = {
  id: string;
  label: string;
  tools: ToolEntry[];
};

// Hardcoded list: free-audio-to-text-converter-online is NOT in the tools
// registry (src/lib/tools.ts only imports autoCaptionTool from ai-tools.ts),
// so the directory cannot be built from the registry.
const groups: ToolGroup[] = [
  {
    id: "subtitle-tools",
    label: "Subtitle tools",
    tools: [
      { title: "SRT Editor", description: "Subtitle editor, edit text and timing.", href: "/srt-editor-online", icon: "srt-editor", keywords: "srt vtt edit text timing subtitle" },
      { title: "SRT Timing Adjuster", description: "Subtitle timing adjuster, shift every subtitle at once.", href: "/srt-timing-adjuster", icon: "srt-timing", keywords: "srt timing shift delay sync" },
      { title: "SRT Merger", description: "Combine SRT files into one file.", href: "/srt-merger", icon: "srt-merge", keywords: "srt merge combine join" },
      { title: "SRT Splitter", description: "Split SRT files into smaller parts.", href: "/srt-splitter", icon: "srt-split", keywords: "srt split divide parts" },
      { title: "Subtitle Sync Fixer", description: "Subtitle sync fixer, fix subtitles out of sync.", href: "/subtitle-sync-fixer", icon: "subtitle-sync", keywords: "subtitle sync drift fix timing" },
      { title: "Subtitle Overlap Fixer", description: "Subtitle overlap fixer, fix lines that overlap.", href: "/subtitle-overlap-fixer", icon: "subtitle-overlap", keywords: "subtitle overlap fix timing" },
      { title: "SRT Translator", description: "Translate SRT subtitles into another language.", href: "/subtitle-translator-online-free", icon: "srt-translate", keywords: "srt translate translator subtitle language urdu hindi arabic" },
      { title: "SRT to VTT", description: "SRT converter, SRT file to WebVTT.", href: "/srt-to-vtt", icon: "srt-to-vtt", keywords: "srt vtt convert webvtt" },
      { title: "VTT to SRT", description: "SRT converter, WebVTT file back to SRT.", href: "/vtt-to-srt", icon: "vtt-to-srt", keywords: "vtt srt convert webvtt" },
      { title: "SRT to TXT", description: "SRT to TXT, subtitles to plain text.", href: "/srt-to-txt", icon: "srt-to-txt", keywords: "srt txt text transcript" },
      { title: "ASS to SRT", description: "SRT converter, ASS/SSA subtitles to SRT.", href: "/ass-to-srt", icon: "ass-to-srt", keywords: "ass ssa srt convert" },
      { title: "SRT to ASS", description: "SRT converter, SRT subtitles to ASS format.", href: "/srt-to-ass", icon: "srt-to-ass", keywords: "srt ass convert style" },
      { title: "SBV to SRT", description: "SBV to SRT, YouTube captions to SRT.", href: "/sbv-to-srt", icon: "vtt-to-srt", keywords: "sbv srt youtube captions convert" },
      { title: "SRT to SBV", description: "SRT converter, SRT subtitles to YouTube SBV.", href: "/srt-to-sbv", icon: "srt-to-vtt", keywords: "srt sbv youtube captions convert" },
      { title: "SRT to MP4", description: "SRT to MP4, burn subtitles into video.", href: "/srt-to-mp4", icon: "video", keywords: "srt mp4 video burn subtitles" },
      { title: "SRT to JSON", description: "SRT converter, subtitles into JSON data.", href: "/srt-to-json", icon: "srt-to-json", keywords: "srt json data convert" },
      { title: "VTT to TXT", description: "Convert VTT to TXT, VTT to plain text.", href: "/vtt-to-txt", icon: "srt-to-txt", keywords: "vtt txt text transcript" },
    ],
  },
  {
    id: "video-tools",
    label: "Video tools",
    tools: [
      { title: "Video Compressor", description: "Video compressor online free, shrink any video.", href: "/video-compressor", icon: "video", keywords: "video compress shrink size" },
      { title: "Video Cropper", description: "MP4 cropper, crop and resize any video.", href: "/video-cropper", icon: "video", keywords: "video crop resize frame" },
      { title: "Compress Video to 10MB", description: "Compress video to 10mb, easy sharing.", href: "/compress-video-to-10mb", icon: "video", keywords: "video compress 10mb size small" },
      { title: "Compress MP4", description: "Compress video 10 mb, reduce any MP4 file.", href: "/compress-mp4", icon: "video", keywords: "mp4 compress video size" },
      { title: "Reduce Video File Size", description: "Compress video to 10 mb, make videos smaller.", href: "/reduce-video-file-size", icon: "video", keywords: "video reduce size smaller" },
      { title: "Compress Video for WhatsApp", description: "Compress video for whatsapp, size it right.", href: "/compress-video-for-whatsapp", icon: "video", keywords: "video compress whatsapp size" },
      { title: "MOV Compressor", description: "Compress MOV file, MOV files made smaller.", href: "/mov-compressor", icon: "video", keywords: "mov compress video apple iphone" },
    ],
  },
  {
    id: "ai-audio",
    label: "AI & Audio",
    tools: [
      { title: "Audio to Text", description: "Audio to text, transcribe any recording.", href: "/free-audio-to-text-converter-online", icon: "subtitle", keywords: "audio text transcribe speech transcript" },
      { title: "AI Eye Contact", description: "AI eye contact, look at the camera.", href: "/ai-eye-contact", icon: "video", keywords: "ai eye contact gaze video" },
      { title: "Auto Caption Generator", description: "Auto caption generator, styled video captions.", href: "/auto-caption-generator", icon: "video", keywords: "auto caption generator captions video" },
      { title: "Podcast to Captions", description: "Turn podcast audio into timed captions.", href: "/podcast-to-captions", icon: "subtitle", keywords: "podcast captions audio transcript srt" },
      { title: "Lyrics to Captions", description: "Extract lyrics from video, timed captions.", href: "/lyrics-to-captions", icon: "subtitle", keywords: "lyrics captions song music srt" },
    ],
  },
  {
    id: "images-more",
    label: "Images & more",
    tools: [
      { title: "Compress Image to 20KB", description: "Photo size reducer 20 kb, shrink any image.", href: "/compress-image-to-20kb", icon: "image", keywords: "image compress 20kb shrink jpg" },
      { title: "Green Screen Remover", description: "Green screen remover, remove green-screen background.", href: "/free-green-screen-remover", icon: "video", keywords: "green screen remover background video" },
    ],
  },
];

export function AllToolsTabs() {
  const [activeId, setActiveId] = useState(groups[0].id);
  const [query, setQuery] = useState("");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = groups.findIndex(group => group.id === activeId);
  const active = groups[activeIndex] ?? groups[0];
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () => (needle
      ? active.tools.filter(tool => `${tool.title} ${tool.description} ${tool.keywords}`.toLowerCase().includes(needle))
      : active.tools),
    [active, needle],
  );

  function selectTab(index: number) {
    const next = groups[(index + groups.length) % groups.length];
    setActiveId(next.id);
    tabRefs.current[(index + groups.length) % groups.length]?.focus();
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") { event.preventDefault(); selectTab(index + 1); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); selectTab(index - 1); }
    else if (event.key === "Home") { event.preventDefault(); selectTab(0); }
    else if (event.key === "End") { event.preventDefault(); selectTab(groups.length - 1); }
  }

  return (
    <section className={styles.allTools} id="all-tools" aria-labelledby="home-all-tools-heading">
      <div className={styles.wrap}>
        <span className={styles.eyebrow}><i />All tools</span>
        <h2 id="home-all-tools-heading">What do you want to <em>do?</em></h2>
        <p className={styles.allToolsLead}>All 30 free tools — pick one and get back to your edit.</p>
        <input
          className={styles.allToolsSearch}
          type="search"
          placeholder="Search tools in this category…"
          aria-label="Search tools in this category"
          autoComplete="off"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        {needle ? (
          <p className={styles.allToolsCount} role="status">Showing {visible.length} of {active.tools.length} tools in this category</p>
        ) : null}
        <div className={styles.allToolsTabs} role="tablist" aria-label="Tool categories">
          {groups.map((group, index) => {
            const selected = group.id === active.id;
            return (
              <button
                key={group.id}
                ref={element => { tabRefs.current[index] = element; }}
                type="button"
                role="tab"
                id={`all-tools-tab-${group.id}`}
                aria-selected={selected}
                aria-controls={`all-tools-panel-${group.id}`}
                tabIndex={selected ? 0 : -1}
                className={selected ? `${styles.allToolsTab} ${styles.allToolsTabActive}` : styles.allToolsTab}
                onClick={() => setActiveId(group.id)}
                onKeyDown={event => onTabKeyDown(event, index)}
              >
                {group.label}
                <span className={styles.allToolsTabCount}>{group.tools.length}</span>
              </button>
            );
          })}
        </div>
        {groups.map(group => {
          const selected = group.id === active.id;
          if (!selected) return null;
          return (
            <div
              key={group.id}
              className={styles.allToolsPanel}
              role="tabpanel"
              id={`all-tools-panel-${group.id}`}
              aria-labelledby={`all-tools-tab-${group.id}`}
            >
              {visible.length ? (
                <div className={styles.allToolsGrid}>
                  {visible.map(tool => (
                    <Link key={tool.href} href={tool.href} className={styles.allToolsCard}>
                      <ToolIcon name={tool.icon} />
                      <span className={styles.allToolsCardBody}>
                        <span className={styles.allToolsCardName}>{tool.title}</span>
                        <span className={styles.allToolsCardDesc}>{tool.description}</span>
                      </span>
                      <span className={styles.allToolsCardArrow} aria-hidden="true">→</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className={styles.allToolsEmpty}>No tool in this category matches “{query.trim()}”. Try a shorter word, like “srt”, “compress” or “caption” — or switch category above.</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
