import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import type { ProductIconName } from "@/lib/icons";
import { NavigationMenu } from "./navigation-menu";
import styles from "./free-tools-menu.module.css";

type MenuTool = { title: string; href: string; icon: ProductIconName };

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
  return <NavigationMenu label="Free Tools" className={`aen-free-menu ${styles.menu}`}>
    <div className={styles.featured}>
      <Link href="/tools" className={styles.featuredRow} onClick={onNavigate} aria-current={pathname === "/tools" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.gradBlue}`}><Icon name="grid" size={20} /></span>
        <span className={styles.featuredText}><b>All 29 free tools</b><small>Every free tool, in one place.</small></span>
      </Link>
      <Link href="/source-window" className={styles.featuredRow} onClick={onNavigate} aria-current={pathname === "/source-window" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.adobeIcon}`}><Icon name="adobe" size={20} /></span>
        <span className={styles.featuredText}><b>AENural Source Window</b><small>Offline AI captions, silence remover &amp; MKV remux</small></span>
      </Link>
    </div>
    {groups.map(group => (
      <section key={group.id} className={styles.gridSection} aria-labelledby={`free-tools-${group.id}`}>
        <h2 id={`free-tools-${group.id}`} className={styles.gridHeading}>{group.label}</h2>
        <div className={styles.grid}>
          {group.tools.map((tool, index) => <Link key={tool.href} href={tool.href} className={styles.gridItem} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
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
