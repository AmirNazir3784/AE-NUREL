import type { CSSProperties } from "react";
import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import type { ProductIconName } from "@/lib/icons";
import { NavigationMenu } from "./navigation-menu";
import styles from "./free-tools-menu.module.css";

type MenuTool = { title: string; href: string; icon: ProductIconName };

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

// Tool lists copied verbatim from the homepage tabs
// (src/components/home/all-tools-tabs.tsx), the source of truth for the 29
// free tools. Kept here so every href in this menu can be checked against it.
const groups: { id: string; label: string; tools: MenuTool[] }[] = [
  {
    id: "subtitle-tools",
    label: "Subtitle tools",
    tools: [
      { title: "SRT Editor", href: "/tools/srt-editor", icon: "srt-editor" },
      { title: "SRT Timing Adjuster", href: "/srt-timing-adjuster", icon: "srt-timing" },
      { title: "SRT Merger", href: "/srt-merger", icon: "srt-merge" },
      { title: "SRT Splitter", href: "/srt-splitter", icon: "srt-split" },
      { title: "Subtitle Sync Fixer", href: "/subtitle-sync-fixer", icon: "subtitle-sync" },
      { title: "Subtitle Overlap Fixer", href: "/subtitle-overlap-fixer", icon: "subtitle-overlap" },
      { title: "SRT to VTT", href: "/srt-to-vtt", icon: "srt-to-vtt" },
      { title: "VTT to SRT", href: "/vtt-to-srt", icon: "vtt-to-srt" },
      { title: "SRT to TXT", href: "/srt-to-txt", icon: "srt-to-txt" },
      { title: "ASS to SRT", href: "/ass-to-srt", icon: "ass-to-srt" },
      { title: "SRT to ASS", href: "/srt-to-ass", icon: "srt-to-ass" },
      { title: "SBV to SRT", href: "/sbv-to-srt", icon: "vtt-to-srt" },
      { title: "SRT to SBV", href: "/srt-to-sbv", icon: "srt-to-vtt" },
      { title: "SRT to MP4", href: "/srt-to-mp4", icon: "video" },
      { title: "SRT to JSON", href: "/tools/srt-to-json", icon: "srt-to-json" },
      { title: "VTT to TXT", href: "/tools/vtt-to-txt", icon: "srt-to-txt" },
    ],
  },
  {
    id: "video-tools",
    label: "Video tools",
    tools: [
      { title: "Video Compressor", href: "/video-compressor", icon: "video" },
      { title: "Video Cropper", href: "/video-cropper", icon: "video" },
      { title: "Compress Video to 10MB", href: "/compress-video-to-10mb", icon: "video" },
      { title: "Compress MP4", href: "/tools/compress-mp4", icon: "video" },
      { title: "Reduce Video File Size", href: "/reduce-video-file-size", icon: "video" },
      { title: "Compress Video for WhatsApp", href: "/compress-video-for-whatsapp", icon: "video" },
      { title: "MOV Compressor", href: "/tools/mov-compressor", icon: "video" },
    ],
  },
  {
    id: "ai-audio",
    label: "AI & Audio",
    tools: [
      { title: "Audio to Text", href: "/free-audio-to-text-converter-online", icon: "subtitle" },
      { title: "AI Eye Contact", href: "/tools/ai-eye-contact", icon: "video" },
      { title: "Auto Caption Generator", href: "/auto-caption-generator", icon: "video" },
      { title: "Lyrics to Captions", href: "/tools/lyrics-to-captions", icon: "subtitle" },
    ],
  },
  {
    id: "images-more",
    label: "Images & more",
    tools: [
      { title: "Compress Image to 20KB", href: "/tools/compress-image-to-20kb", icon: "image" },
      { title: "Green Screen Remover", href: "/free-green-screen-remover", icon: "video" },
    ],
  },
];

const gradients = [styles.gradBlue, styles.gradGreen, styles.gradPurple, styles.gradOrange, styles.gradTeal, styles.gradPink] as const;

export function FreeToolsMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  // Stagger index for the open cascade (Faisal's index2.html example):
  // the two featured rows are 0-1, grid items continue from 2 across sections.
  let stagger = 2;
  const groupOffsets = groups.map(group => {
    const offset = stagger;
    stagger += group.tools.length;
    return offset;
  });
  return <NavigationMenu label="Tools" className={`aen-free-menu ${styles.menu}`}>
    <div className={styles.featured}>
      <Link href="/tools" className={styles.featuredRow} style={{ "--i": 0 } as CSSProperties} onClick={onNavigate} aria-current={pathname === "/tools" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.gradBlue}`}><Icon name="grid" size={20} /></span>
        <span className={styles.featuredText}><b>All 29 free tools</b><small>Every free tool, in one place.</small></span>
        <span className={styles.featuredArrow}><Icon name="arrow" size={16} /></span>
      </Link>
      <Link href="/source-window" className={styles.featuredRow} style={{ "--i": 1 } as CSSProperties} onClick={onNavigate} aria-current={pathname === "/source-window" ? "page" : undefined}>
        <span className={styles.premiereIcon}><PremiereProIcon /></span>
        <span className={styles.featuredText}><b>AENural Source Window</b><small>Offline AI captions, silence remover &amp; MKV remux</small></span>
        <span className={styles.featuredArrow}><Icon name="arrow" size={16} /></span>
      </Link>
    </div>
    {groups.map((group, gi) => (
      <section key={group.id} className={styles.gridSection} aria-labelledby={`free-tools-${group.id}`}>
        <h2 id={`free-tools-${group.id}`} className={styles.gridHeading}>{group.label}</h2>
        <div className={styles.grid}>
          {group.tools.map((tool, index) => <Link key={tool.href} href={tool.href} className={styles.gridItem} style={{ "--i": groupOffsets[gi] + index } as CSSProperties} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
            <span className={`${styles.gridIcon} ${gradients[index % gradients.length]}`}><ToolIcon name={tool.icon} compact /></span>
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
