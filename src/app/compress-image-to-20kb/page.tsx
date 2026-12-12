import { ToolLayout } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { Icon } from "@/components/ui/icon";
import { ImageCompressor } from "@/features/image-compressor/image-compressor";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { tools } from "@/lib/tools";
import { ToolContent } from "@/components/tools/tool-content";
import { content } from "./content-data";
import styles from "@/features/image-compressor/compress-20kb-page.module.css";

// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle), the hero H1 is the
// content's heading and the hero subtitle is the meta description. The
// hero/tool/trust design of this page stays as the reference design;
// the sections below the tool use the shared designed system. Moved
// to /compress-image-to-20kb (Faisal, Dec 11, 2026): no /tools prefix,
// no redirect, the old address 404s.
export const metadata = pageMetadata("Compress image to 20KB online free for photo and signature", "Compress image to 20KB online for photo and signature uploads. JPG, PNG, JPEG, free tool, file size.", "/compress-image-to-20kb", { absoluteTitle: true });

export default function Page() {
  const related = (relevantRoutes["/compress-image-to-20kb"] ?? []).map(href => tools.find(tool => tool.href === href)!);
  return (
    <ToolLayout title="Compress Image to 20KB" category="Image Tools" categoryHref="/tools#image-tools" fullWidth>
      <section className={styles.heroSection} aria-labelledby="compress-20kb-heading">
        <div className={styles.wrap}>
          <header className={styles.hero} id="compressor">
            <span className={styles.kicker}>Image Tools · 20 KB Target</span>
            <h1 id="compress-20kb-heading">Compress Image to 20KB Online for Photos and Signatures</h1>
            <p>Compress image to 20KB online for photo and signature uploads. JPG, PNG, JPEG, free tool, file size.</p>
          </header>
          <div className={styles.toolStage}>
            <ImageCompressor />
          </div>
          <ul className={styles.trustStrip}>
            {["Size checked", "JPEG output", "Free — no signup"].map((tick) => (
              <li key={tick}>
                <span className={styles.trustTick} aria-hidden="true"><Icon name="check" size={11} /></span>
                {tick}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className={styles.wrap}>
        <ToolContent data={content} route="/compress-image-to-20kb" />
        <SourceWindowPromo /><MoreTools title="More media tools and supporting pages" intro="Continue with the tools closest to this one." tools={related} />
      </div>
    </ToolLayout>
  );
}
