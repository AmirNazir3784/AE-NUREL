import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import { audioToTextTool, autoCaptionTool } from "@/lib/ai-tools";
import { autoCaptionVisible } from "@/lib/caption-release";
import { products } from "@/lib/products";
import { mediaTools } from "@/lib/media-tools";
import { NavigationMenu } from "./navigation-menu";
import styles from "./tools-menu.module.css";

// The reference design lists the After Effects product family above the
// Source Window entry. Source Window is the site's only After Effects tool
// (the header top bar calls it "a new After Effects tool from AENural"), so
// both rows lead to /source-window.
const afterEffectsRow = {
  title: "After Effects",
  description: "Motion & compositing tools",
  href: "/source-window",
} as const;

export function ToolsMenu({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const aiTools = [...(autoCaptionVisible() ? [audioToTextTool, autoCaptionTool] : [audioToTextTool]), ...mediaTools];
  return <NavigationMenu label="Tools" className={`aen-product-menu ${styles.menu}`}>
    <div className={styles.intro}><strong>Made for your next edit.</strong><span>The AENural toolkit</span></div>
    <div className={styles.groups}>
      <section className={styles.products} aria-labelledby="tools-products-heading">
        <h2 id="tools-products-heading">AENural products</h2>
        <Link href={afterEffectsRow.href} className={styles.product} onClick={onNavigate} aria-current={pathname === afterEffectsRow.href ? "page" : undefined}>
          <Icon name="grid" size={20} className={styles.productIcon} />
          <span><b>{afterEffectsRow.title}</b><small>{afterEffectsRow.description}</small></span>
          <Icon name="arrow" size={15} className={styles.arrow} />
        </Link>
        {products.map(product => <Link key={product.href} href={product.href} className={styles.product} onClick={onNavigate} aria-current={pathname === product.href ? "page" : undefined}>
          <Icon name="monitor" size={20} className={styles.productIcon} />
          <span><b>{product.title}<span className={styles.freeBadge}>FREE</span></b><small>Offline AI captions, silence remover &amp; MKV remux</small></span>
          <Icon name="arrow" size={15} className={styles.arrow} />
        </Link>)}
      </section>
      <section className={styles.ai} aria-labelledby="tools-ai-heading">
        <h2 id="tools-ai-heading">AI tools</h2>
        {aiTools.map(tool => <Link key={tool.href} href={tool.href} className={styles.aiTool} onClick={onNavigate} aria-current={pathname === tool.href ? "page" : undefined}>
          <ToolIcon name={tool.icon} compact /><span><b>{tool.title}</b><small>{tool.href === audioToTextTool.href ? "Speech to text, ready to edit and export." : tool.href === autoCaptionTool.href ? "Generate, edit and style video captions." : tool.description}</small></span><Icon name="arrow" size={15} className={styles.arrow} />
        </Link>)}
      </section>
    </div>
    <div className={`aen-mega-footer ${styles.footer}`}>
      <span>Find your next creative shortcut.</span>
      <span className={styles.footerLinks}>
        <Link href="/tools/ai-tools" onClick={onNavigate}>Explore AI tools<Icon name="arrow" size={16} /></Link>
        <Link href="/premium-tools" onClick={onNavigate}>See all tools<Icon name="arrow" size={16} /></Link>
      </span>
    </div>
  </NavigationMenu>;
}
