import type { CSSProperties } from "react";
import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon";
import { NavigationMenu } from "./navigation-menu";
import styles from "./free-tools-menu.module.css";

type IconTone = "blue" | "indigo" | "purple" | "teal" | "cyan" | "sky" | "green" | "emerald" | "orange" | "coral" | "red" | "pink" | "sunset";
type MenuTool = { title: string; href: string; icon: IconName; tone: IconTone };

// Official Adobe Premiere Pro app icon (from adobe.com), used unaltered to show
// the Source Window plugin works with Premiere Pro.
function PremiereProIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <path d="M52.5223 0H11.4777C5.13875 0 0 5.13875 0 11.4777V52.5223C0 58.8613 5.13875 64 11.4777 64H52.5223C58.8613 64 64 58.8613 64 52.5223V11.4777C64 5.13875 58.8613 0 52.5223 0Z" fill="#00005B" />
      <path d="M24.6804 16.9883C33.0468 16.9883 37.7583 20.9072 37.7583 27.4681C37.7583 35.1298 31.3734 38.2121 25.3849 38.2121H21.3339V46.4903H13.1439V16.9883H24.6804ZM21.3339 23.9895V31.2109H24.9447C27.4546 31.2109 29.2158 30.1981 29.2158 27.6442C29.2158 25.3105 27.7188 23.9895 25.1208 23.9895H21.3339Z" fill="#9999FF" />
      <path d="M49.1763 23.1089C50.9816 23.1089 52.4346 23.329 53.0951 23.5492V29.5377C52.5668 29.4055 51.554 29.3175 50.7175 29.3175C49.0882 29.3175 48.1635 29.4496 47.3268 29.7578V46.4903H39.621V25.0463C42.3951 23.8134 45.1692 23.1089 49.1763 23.1089Z" fill="#9999FF" />
    </svg>
  );
}

// Menu order and grouping set by Faisal (Dec 11, 2026): Video tools first,
// then Audio tools, Subtitle tools and Images & more, with the Auto Caption
// Generator and Subtitle Translator featured at the top.
const groups: { id: string; label: string; tools: MenuTool[] }[] = [
  {
    id: "video-tools",
    label: "Video tools",
    tools: [
      { title: "Video Compressor", href: "/video-compressor", icon: "compress-v", tone: "blue" },
      { title: "Video Cropper", href: "/video-cropper", icon: "crop", tone: "teal" },
      { title: "Compress Video to 10MB", href: "/compress-video-to-10mb", icon: "shrink-frame", tone: "blue" },
      { title: "AI Eye Contact", href: "/ai-eye-contact", icon: "eye", tone: "purple" },
      { title: "Compress MP4", href: "/compress-mp4", icon: "film", tone: "blue" },
      { title: "Reduce Video File Size", href: "/reduce-video-file-size", icon: "download", tone: "green" },
      { title: "Green Screen Remover", href: "/free-green-screen-remover", icon: "wand-min", tone: "emerald" },
      { title: "Compress Video for WhatsApp", href: "/compress-video-for-whatsapp", icon: "chat-play", tone: "green" },
      { title: "MOV Compressor", href: "/mov-compressor", icon: "sliders", tone: "blue" },
    ],
  },
  {
    id: "audio-tools",
    label: "Audio tools",
    tools: [
      { title: "Audio to Text", href: "/free-audio-to-text-converter-online", icon: "waveform", tone: "orange" },
      { title: "Podcast to Captions", href: "/podcast-to-captions", icon: "headphones", tone: "coral" },
      { title: "Lyrics to Captions", href: "/lyrics-to-captions", icon: "music", tone: "purple" },
    ],
  },
  {
    id: "subtitle-tools",
    label: "Subtitle tools",
    tools: [
      { title: "SRT Timing Adjuster", href: "/srt-timing-adjuster", icon: "stopwatch", tone: "orange" },
      { title: "SRT Merger", href: "/srt-merger", icon: "merge-min", tone: "purple" },
      { title: "SRT Splitter", href: "/srt-splitter", icon: "scissors", tone: "red" },
      { title: "Subtitle Sync Fixer", href: "/subtitle-sync-fixer", icon: "sync-arrows", tone: "cyan" },
      { title: "Subtitle Overlap Fixer", href: "/subtitle-overlap-fixer", icon: "overlap-min", tone: "pink" },
      { title: "SRT Editor", href: "/srt-editor-online", icon: "pencil-lines", tone: "indigo" },
      { title: "SRT to VTT", href: "/srt-to-vtt", icon: "doc-arrow-r", tone: "sky" },
      { title: "VTT to SRT", href: "/vtt-to-srt", icon: "doc-arrow-l", tone: "emerald" },
      { title: "SRT to TXT", href: "/srt-to-txt", icon: "doc-lines", tone: "indigo" },
      { title: "ASS to SRT", href: "/ass-to-srt", icon: "doc-a", tone: "orange" },
      { title: "SRT to ASS", href: "/srt-to-ass", icon: "doc-a", tone: "green" },
      { title: "SBV to SRT", href: "/sbv-to-srt", icon: "doc-arrow-l", tone: "pink" },
      { title: "SRT to SBV", href: "/srt-to-sbv", icon: "doc-plus", tone: "cyan" },
      { title: "SRT to MP4", href: "/srt-to-mp4", icon: "doc-play", tone: "blue" },
      { title: "SRT to JSON", href: "/srt-to-json", icon: "doc-braces", tone: "purple" },
      { title: "VTT to TXT", href: "/vtt-to-txt", icon: "doc-lines", tone: "orange" },
    ],
  },
  {
    id: "images-more",
    label: "Images & more",
    tools: [
      { title: "Compress Image to 20KB", href: "/compress-image-to-20kb", icon: "image-min", tone: "sunset" },
    ],
  },
];

// Per-tool tile colours from Faisal's light-mode reference image
// (Dec 11, 2026); in dark mode the tile is black and this colour is
// only the glow behind it.
const tones: Record<IconTone, string> = {
  blue: styles.gradBlue, indigo: styles.gradIndigo, purple: styles.gradPurple,
  teal: styles.gradTeal, cyan: styles.gradCyan, sky: styles.gradSky,
  green: styles.gradGreen, emerald: styles.gradEmerald, orange: styles.gradOrange,
  coral: styles.gradCoral, red: styles.gradRed, pink: styles.gradPink,
  sunset: styles.gradSunset,
};

export function FreeToolsMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  // Stagger index for the open cascade (Faisal's index2.html example):
  // the two featured rows are 0-1, grid items continue from 2 across sections.
  const groupOffsets = groups.map((_, gi) =>
    2 + groups.slice(0, gi).reduce((sum, group) => sum + group.tools.length, 0),
  );
  return <NavigationMenu label="Tools" className={`aen-free-menu ${styles.menu}`}>
    <div className={styles.featured}>
      <Link href="/auto-caption-generator" className={styles.featuredRow} style={{ "--i": 0 } as CSSProperties} onClick={onNavigate} aria-current={pathname === "/auto-caption-generator" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.featuredAutoCaption}`}><Icon name="caption-spark" size={22} /></span>
        <span className={styles.featuredText}><b>AI Caption Generator Studio</b><small>AI caption generator studio, styled video captions.</small></span>
        <span className={styles.featuredArrow}><Icon name="arrow" size={16} /></span>
      </Link>
      <Link href="/subtitle-translator-online-free" className={styles.featuredRow} style={{ "--i": 1 } as CSSProperties} onClick={onNavigate} aria-current={pathname === "/subtitle-translator-online-free" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.featuredSubtitleTranslator}`}><Icon name="translate-min" size={22} /></span>
        <span className={styles.featuredText}><b>Subtitle Translator</b><small>Translate SRT subtitle files online, free.</small></span>
        <span className={styles.featuredArrow}><Icon name="arrow" size={16} /></span>
      </Link>
    </div>
    {groups.map(group => (
      <section key={group.id} className={styles.gridSection} aria-labelledby={`free-tools-${group.id}`}>
        <h2 id={`free-tools-${group.id}`} className={styles.gridHeading}>{group.label}</h2>
        <div className={styles.grid}>
          {group.tools.map((tool, index) => <Link key={tool.href} href={tool.href} className={styles.gridItem} style={{ "--i": groupOffsets[groups.indexOf(group)] + index } as CSSProperties} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
            <span className={`${styles.gridIcon} ${tones[tool.tone]}`}><Icon name={tool.icon} size={20} /></span>
            <span className={styles.gridLabel}>{tool.title}</span>
          </Link>)}
        </div>
      </section>
    ))}
    <div className={`aen-mega-footer ${styles.footer}`}>
      <Link href="/tools" onClick={onNavigate}>See all free tools<Icon name="arrow" size={16} /></Link>
    </div>
  </NavigationMenu>;
}

// Same tile as the Tools dropdown, reused by header search (Faisal,
// Dec 12, 2026): coloured tile light mode, black + glow dark mode.
export function MenuToolTile({ href }: { href: string }) {
  if (href === "/source-window") return <span className={styles.premiereIcon} style={{ width: 36, height: 36 }}><PremiereProIcon /></span>;
  if (href === "/auto-caption-generator") return <span className={`${styles.gridIcon} ${styles.gradPurple}`}><Icon name="caption-spark" size={20} /></span>;
  if (href === "/subtitle-translator-online-free") return <span className={`${styles.gridIcon} ${styles.gradIndigo}`}><Icon name="translate-min" size={20} /></span>;
  const tool = groups.flatMap(g => g.tools).find(tool => tool.href === href);
  if (!tool) return <span className={`${styles.gridIcon} ${styles.gradBlue}`}><Icon name="grid" size={20} /></span>;
  return <span className={`${styles.gridIcon} ${tones[tool.tone]}`}><Icon name={tool.icon} size={20} /></span>;
}
export function menuToolCategory(href: string): string {
  if (href === "/auto-caption-generator") return "Browser workflow";
  if (href === "/subtitle-translator-online-free") return "Subtitle editing";
  if (href === "/source-window") return "Extension";
  const group = groups.find(g => g.tools.some(tool => tool.href === href));
  if (!group) return "Tool";
  return { "video-tools": "Video tool", "audio-tools": "Audio tool", "subtitle-tools": "Subtitle editing", "images-more": "Image tool" }[group.id] ?? group.label;
}
