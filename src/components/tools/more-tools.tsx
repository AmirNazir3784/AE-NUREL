import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon";
import type { Tool } from "@/lib/tools";
import styles from "./more-tools.module.css";

// "More tools" section, Caption-X strategy (Faisal, Dec 12, 2026): instead
// of only 3 generic cards, show more of the other tools at the end of a
// tool page, using the same coloured icon tiles as the header Tools
// dropdown (light mode: saturated tile, white glyph, no glow; dark mode:
// black tile, white glyph, coloured glow). Rolled out one page at a time,
// starting with SRT to VTT, so Faisal can check each page on local first.
type IconTone = "blue" | "indigo" | "purple" | "teal" | "cyan" | "sky" | "green" | "emerald" | "orange" | "coral" | "red" | "pink" | "sunset";

const tones: Record<IconTone, string> = {
  blue: styles.gradBlue, indigo: styles.gradIndigo, purple: styles.gradPurple,
  teal: styles.gradTeal, cyan: styles.gradCyan, sky: styles.gradSky,
  green: styles.gradGreen, emerald: styles.gradEmerald, orange: styles.gradOrange,
  coral: styles.gradCoral, red: styles.gradRed, pink: styles.gradPink,
  sunset: styles.gradSunset,
};

// Same icon + colour per tool as the header Tools dropdown, keyed by href,
// with the short menu name. Tools not listed here fall back to their
// registry title and a blue tile.
const menuLook: Record<string, { title: string; icon: IconName; tone: IconTone }> = {
  "/auto-caption-generator": { title: "Auto Caption Generator", icon: "caption-spark", tone: "purple" },
  "/video-compressor": { title: "Video Compressor", icon: "video-frame", tone: "blue" },
  "/video-cropper": { title: "Video Cropper", icon: "crop", tone: "teal" },
  "/compress-video-to-10mb": { title: "Compress Video to 10MB", icon: "video-frame", tone: "blue" },
  "/ai-eye-contact": { title: "AI Eye Contact", icon: "eye", tone: "purple" },
  "/compress-mp4": { title: "Compress MP4", icon: "video-frame", tone: "blue" },
  "/reduce-video-file-size": { title: "Reduce Video File Size", icon: "download", tone: "green" },
  "/free-green-screen-remover": { title: "Green Screen Remover", icon: "wand", tone: "emerald" },
  "/compress-video-for-whatsapp": { title: "Compress Video for WhatsApp", icon: "video-frame", tone: "green" },
  "/mov-compressor": { title: "MOV Compressor", icon: "video-frame", tone: "blue" },
  "/free-audio-to-text-converter-online": { title: "Audio to Text", icon: "audio", tone: "orange" },
  "/podcast-to-captions": { title: "Podcast to Captions", icon: "headphones", tone: "coral" },
  "/lyrics-to-captions": { title: "Lyrics to Captions", icon: "music", tone: "purple" },
  "/srt-editor-online": { title: "SRT Editor", icon: "srt-editor", tone: "indigo" },
  "/srt-timing-adjuster": { title: "SRT Timing Adjuster", icon: "stopwatch", tone: "orange" },
  "/srt-merger": { title: "SRT Merger", icon: "srt-merge", tone: "purple" },
  "/srt-splitter": { title: "SRT Splitter", icon: "scissors", tone: "red" },
  "/subtitle-sync-fixer": { title: "Subtitle Sync Fixer", icon: "sync-arrows", tone: "cyan" },
  "/subtitle-overlap-fixer": { title: "Subtitle Overlap Fixer", icon: "subtitle-overlap", tone: "pink" },
  "/subtitle-translator-online-free": { title: "SRT Translator", icon: "srt-translate", tone: "indigo" },
  "/srt-to-vtt": { title: "SRT to VTT", icon: "doc", tone: "sky" },
  "/vtt-to-srt": { title: "VTT to SRT", icon: "doc", tone: "emerald" },
  "/srt-to-txt": { title: "SRT to TXT", icon: "srt-to-txt", tone: "indigo" },
  "/ass-to-srt": { title: "ASS to SRT", icon: "ass-to-srt", tone: "orange" },
  "/srt-to-ass": { title: "SRT to ASS", icon: "srt-to-ass", tone: "green" },
  "/sbv-to-srt": { title: "SBV to SRT", icon: "doc", tone: "pink" },
  "/srt-to-sbv": { title: "SRT to SBV", icon: "doc-plus", tone: "cyan" },
  "/srt-to-mp4": { title: "SRT to MP4", icon: "doc-play", tone: "blue" },
  "/srt-to-json": { title: "SRT to JSON", icon: "srt-to-json", tone: "purple" },
  "/vtt-to-txt": { title: "VTT to TXT", icon: "srt-to-txt", tone: "orange" },
  "/compress-image-to-20kb": { title: "Compress Image to 20KB", icon: "image", tone: "sunset" },
};

export function MoreTools({ title, intro, tools = [] }: { title: string; intro?: string; tools?: readonly Tool[] }) {
  const shown = tools.filter(Boolean);
  if (!shown.length) return null;
  return (
    <section className={styles.section} aria-labelledby="more-tools-title">
      <div className={styles.head}>
        <div>
          <span className={styles.eyebrow}>Related pages</span>
          <h2 id="more-tools-title">{title}</h2>
          {intro ? <p className={styles.intro}>{intro}</p> : null}
        </div>
        <Link href="/tools" className={styles.viewAll}>View all tools<Icon name="arrow" size={15} /></Link>
      </div>
      <div className={styles.grid}>
        {shown.map((tool) => {
          const look = menuLook[tool.href];
          return (
            <Link key={tool.href} href={tool.href} className={styles.card}>
              <span className={`${styles.tile} ${tones[look?.tone ?? "blue"]}`}>
                <Icon name={look?.icon ?? "doc"} size={21} />
              </span>
              <span className={styles.text}>
                <span className={styles.name}>{look?.title ?? tool.title}</span>
                <small>{tool.description}</small>
              </span>
              <span className={styles.arrow}><Icon name="chevron-right" size={16} /></span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
