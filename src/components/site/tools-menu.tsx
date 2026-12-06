import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import type { ProductIconName } from "@/lib/icons";
import { NavigationMenu } from "./navigation-menu";
import styles from "./tools-menu.module.css";

type MenuTool = { title: string; href: string; icon: ProductIconName };

// Tool lists copied verbatim from the homepage tabs
// (src/components/home/all-tools-tabs.tsx), the source of truth for the 29
// free tools. Kept here so every href in this menu can be checked against it.
const videoTools: MenuTool[] = [
  { title: "Video Compressor", href: "/video-compressor", icon: "video" },
  { title: "Video Cropper", href: "/video-cropper", icon: "video" },
  { title: "Compress Video to 10MB", href: "/compress-video-to-10mb", icon: "video" },
  { title: "Compress MP4", href: "/tools/compress-mp4", icon: "video" },
  { title: "Reduce Video File Size", href: "/reduce-video-file-size", icon: "video" },
  { title: "Compress Video for WhatsApp", href: "/compress-video-for-whatsapp", icon: "video" },
  { title: "MOV Compressor", href: "/tools/mov-compressor", icon: "video" },
];

const aiTools: MenuTool[] = [
  { title: "Audio to Text", href: "/free-audio-to-text-converter-online", icon: "subtitle" },
  { title: "AI Eye Contact", href: "/tools/ai-eye-contact", icon: "video" },
  { title: "Auto Caption Generator", href: "/auto-caption-generator", icon: "video" },
  { title: "Lyrics to Captions", href: "/tools/lyrics-to-captions", icon: "subtitle" },
];

const gradients = [styles.gradBlue, styles.gradGreen, styles.gradPurple, styles.gradOrange, styles.gradTeal, styles.gradPink] as const;

export function ToolsMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  return <NavigationMenu label="Tools" className={`aen-product-menu ${styles.menu}`}>
    <div className={styles.featured}>
      <Link href="/source-window" className={styles.featuredRow} onClick={onNavigate} aria-current={pathname === "/source-window" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.gradBlue}`}><Icon name="monitor" size={20} /></span>
        <span className={styles.featuredText}><b>AENural Source Window</b><small>Offline AI captions, silence remover &amp; MKV remux</small></span>
      </Link>
      <Link href="/auto-caption-generator" className={styles.featuredRow} onClick={onNavigate} aria-current={pathname === "/auto-caption-generator" ? "page" : undefined}>
        <span className={`${styles.featuredIcon} ${styles.gradPurple}`}><ToolIcon name="video" compact /></span>
        <span className={styles.featuredText}><b>Auto Caption Generator</b><small>Auto caption generator, styled video captions.</small></span>
      </Link>
    </div>
    <section className={styles.gridSection} aria-labelledby="tools-video-heading">
      <h2 id="tools-video-heading" className={styles.gridHeading}>Video tools</h2>
      <div className={styles.grid}>
        {videoTools.map((tool, index) => <Link key={tool.href} href={tool.href} className={styles.gridItem} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
          <span className={`${styles.gridIcon} ${gradients[index % gradients.length]}`}><ToolIcon name={tool.icon} compact /></span>
          <span className={styles.gridLabel}>{tool.title}</span>
        </Link>)}
      </div>
    </section>
    <section className={styles.gridSection} aria-labelledby="tools-ai-heading">
      <h2 id="tools-ai-heading" className={styles.gridHeading}>AI tools</h2>
      <div className={styles.grid}>
        {aiTools.map((tool, index) => <Link key={tool.href} href={tool.href} className={styles.gridItem} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
          <span className={`${styles.gridIcon} ${gradients[index % gradients.length]}`}><ToolIcon name={tool.icon} compact /></span>
          <span className={styles.gridLabel}>{tool.title}</span>
        </Link>)}
      </div>
    </section>
    <div className={`aen-mega-footer ${styles.footer}`}>
      <Link href="/tools" onClick={onNavigate}>See all free tools<Icon name="arrow" size={16} /></Link>
    </div>
  </NavigationMenu>;
}
