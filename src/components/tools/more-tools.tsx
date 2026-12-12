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
  "/auto-caption-generator": { title: "Auto Caption Generator", icon: "caption-plus", tone: "indigo" },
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
  "/tools/podcast-to-captions": { title: "Podcast to Captions", icon: "headphones", tone: "coral" },
  "/lyrics-to-captions": { title: "Lyrics to Captions", icon: "music", tone: "purple" },
  "/srt-editor-online": { title: "SRT Editor", icon: "srt-editor", tone: "indigo" },
  "/srt-timing-adjuster": { title: "SRT Timing Adjuster", icon: "stopwatch", tone: "orange" },
  "/srt-merger": { title: "SRT Merger", icon: "srt-merge", tone: "purple" },
  "/srt-splitter": { title: "SRT Splitter", icon: "scissors", tone: "red" },
  "/subtitle-sync-fixer": { title: "Subtitle Sync Fixer", icon: "sync-arrows", tone: "cyan" },
  "/subtitle-overlap-fixer": { title: "Subtitle Overlap Fixer", icon: "subtitle-overlap", tone: "pink" },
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
        <Link href="/source-window" className={styles.wideCard}>
          <span className={styles.premiereIcon} aria-hidden="true">
            <svg width="42" height="42" viewBox="0 0 64 64" fill="none" focusable="false">
              <path d="M52.5223 0H11.4777C5.13875 0 0 5.13875 0 11.4777V52.5223C0 58.8613 5.13875 64 11.4777 64H52.5223C58.8613 64 64 58.8613 64 52.5223V11.4777C64 5.13875 58.8613 0 52.5223 0Z" fill="#00005B" />
              <path d="M24.6804 16.9883C33.0468 16.9883 37.7583 20.9072 37.7583 27.4681C37.7583 35.1298 31.3734 38.2121 25.3849 38.2121H21.3339V46.4903H13.1439V16.9883H24.6804ZM21.3339 23.9895V31.2109H24.9447C27.4546 31.2109 29.2158 30.1981 29.2158 27.6442C29.2158 25.3105 27.7188 23.9895 25.1208 23.9895H21.3339Z" fill="#9999FF" />
              <path d="M49.1763 23.1089C50.9816 23.1089 52.4346 23.329 53.0951 23.5492V29.5377C52.5668 29.4055 51.554 29.3175 50.7175 29.3175C49.0882 29.3175 48.1635 29.4496 47.3268 29.7578V46.4903H39.621V25.0463C42.3951 23.8134 45.1692 23.1089 49.1763 23.1089Z" fill="#9999FF" />
            </svg>
          </span>
          <span className={styles.text}>
            <span className={styles.name}>Premiere Pro Captions</span>
            <small>AI captions and silence removal inside Adobe Premiere Pro, with the Source Window extension.</small>
          </span>
          <span className={styles.arrow}><Icon name="chevron-right" size={16} /></span>
        </Link>
      </div>
    </section>
  );
}
