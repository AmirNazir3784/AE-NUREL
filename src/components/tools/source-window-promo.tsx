import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import styles from "./source-window-promo.module.css";

// Auto Caption + Subtitle Translator promo card (Faisal, Dec 22, 2026):
// after the free tool has delivered its value (after the FAQ, before
// related pages), a narrower centred card pitches the two main tools.
// Exact heading, subline and button wording supplied by Faisal.
export function SourceWindowPromo({ hideEyebrow = false, currentTool }: { hideEyebrow?: boolean; currentTool?: "auto-caption" | "subtitle-translator" } = {}) {
  return (
    <section className={styles.wrap} aria-labelledby="source-window-promo-heading">
      {!hideEyebrow && (
        <div className={styles.divider}>
          <span className={styles.eyebrowPill}>More than a converter</span>
        </div>
      )}
      <div className={styles.card}>
        <div className={styles.head}>
          <span className={styles.icon}><Icon name="caption-spark" size={30} /></span>
          <div>
            <h2 id="source-window-promo-heading">Free AI Caption Generator Studio &amp; Subtitle Translator for Videos</h2>
            <p>Generate captions from dialogue, style, remove silent gaps, and dead air, change audio, resize and get video ready for Tiktok, Instagram and Youtube.</p>
          </div>
        </div>
        <div className={styles.benefits}>
          <article className={styles.benefit}>
            <span className={styles.benefitIcon}><Icon name="caption-plus" size={18} /></span>
            <div>
              <h3>Auto captions, styled your way</h3>
              <p>Create and edit captions in your browser, remove silence and filler words, and export video or subtitles.</p>
            </div>
          </article>
          <article className={styles.benefit}>
            <span className={styles.benefitIcon}><Icon name="wand" size={18} /></span>
            <div>
              <h3>Translate subtitles free</h3>
              <p>Upload an SRT file and translate it into another language with the timings kept exactly the same.</p>
            </div>
          </article>
        </div>
        <div className={`${styles.buttons}${currentTool ? ` ${styles.buttonsSingle}` : ""}`}>
          {currentTool !== "auto-caption" && <Link href="/auto-caption-generator" className={styles.primary}><svg className={styles.btnIcon} width="20" height="20" style={{ display: "block", flex: "none", color: "inherit" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/></svg><span>Free AI Caption Generator Studio</span></Link>}
          {currentTool !== "subtitle-translator" && <Link href="/subtitle-translator-online-free" className={styles.secondary}><svg className={styles.btnIcon} width="20" height="20" style={{ display: "block", flex: "none", color: "inherit" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h9M8.5 3v2c0 3.5-2 6.8-4.5 8.5M6 8.5c1.2 2.6 3.4 4.9 6 6.2"/><path d="M13 21l4-9 4 9M14.6 17.5h4.8"/></svg><span>Translate Subtitles Free</span></Link>}
        </div>
        <p className={styles.note}>Free · No sign-up · Up to 500 MB · 30 minutes</p>
      </div>
    </section>
  );
}
