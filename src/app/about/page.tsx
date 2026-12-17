import Link from "@/components/site/page-link";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { pageMetadata } from "@/lib/site-metadata";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "AENural: Founder, Company and Free Video Editing Tools",
  "AENural was founded by Amir Nazir. Meet Pentium Solutions, the company behind its video editing tools.",
  "/about",
  { absoluteTitle: true },
);

export default function AboutPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />About us</span>
          <h1>About <span>AENural</span></h1>
          <p>AENural makes video editing tools for creators, editors, and small production teams. We build for the everyday jobs that come between recording a clip and delivering it: transcribing dialogue, checking subtitle timing, reframing footage, and preparing files for export.</p>
          <p>The founder is <strong>Amir Nazir</strong>. The company behind the product is <a href="https://www.linkedin.com/company/pentium-solutions/" target="_blank" rel="noreferrer">Pentium Solutions</a>, a digital product company that builds apps, software, and online tools.</p>
        </div>
      </header>

      <section className={styles.band} aria-labelledby="founder-and-company">
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />Founder and company</span>
          <h2 id="founder-and-company">The people behind AENural</h2>
          <article className={styles.founderCard}>
            <img src="/about/amir-nazir-founder.webp" alt="Amir Nazir, founder of AENural" width={800} height={668} />
            <div>
              <h3>Amir Nazir, Founder</h3>
              <p>Video projects often involve a mix of footage, transcripts, and subtitle files that need to work across different apps. Our focus is to give editors a clear way to handle those handoffs, whether they need to prepare a single clip in the browser or work through a rough cut in Adobe Premiere Pro.</p>
            </div>
          </article>
        </div>
      </section>

      <section className={styles.white} aria-label="What we make">
        <div className={styles.wrap}>
          <div className={styles.grid}>
            <article className={styles.card}>
              <h2 id="source-window">Source Window for Premiere Pro</h2>
              <p>Source Window is our Windows extension for Adobe Premiere Pro. It generates AI captions on your device, removes silent gaps and filler words, and remuxes compatible OBS recordings from MKV to MP4 without re-encoding. That last option is useful when you need to change the file container before bringing a recording into an edit.</p>
            </article>
            <article className={styles.card}>
              <h2 id="browser-tools">Free browser tools for video and subtitles</h2>
              <p>AENural also makes tools for jobs that don&apos;t require a full editing project. The <Link href="/auto-caption-generator">Auto Caption Generator</Link> turns speech into editable captions so you can correct wording, adjust timing, and style the result before exporting video or an SRT or VTT file.</p>
              <p>Our online subtitle tools handle files you already have. Edit the text, fix captions that drift out of sync, split or merge SRT files, or convert subtitles to the format your next app expects. These timing tools work with the timestamps in your file, while the caption generator starts from spoken audio.</p>
              <p>If the footage itself needs attention, <Link href="/tools">explore our tools</Link> to find a video cropper, a compressor, and other utilities for preparing clips before you share them.</p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="help-with-editing">
        <div className={styles.wrap}>
          <article className={styles.helpCard}>
            <h2 id="help-with-editing">Help with your next edit</h2>
            <p>If you&apos;re choosing an export format or troubleshooting a subtitle file, our Help Center groups common tasks by the result you need. Keep a copy of your original subtitle file so you can compare it with the export after adjusting timing or converting formats.</p>
            <p>Visit <Link href="/help">file and download help</Link> for guidance on file formats, subtitle fixes, and saving your work.</p>
            <Link className={styles.button} href="/tools">Explore our tools</Link>
          </article>
          <SourceWindowPromo />
        </div>
      </section>
    </main>
  );
}
