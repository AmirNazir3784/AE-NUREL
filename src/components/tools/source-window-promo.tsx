import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import styles from "./source-window-promo.module.css";

// Auto Caption + Subtitle Translator promo card (Faisal, Dec 22, 2026):
// after the free tool has delivered its value (after the FAQ, before
// related pages), a narrower centred card pitches the two main tools.
// Exact heading, subline and button wording supplied by Faisal.
export function SourceWindowPromo({ hideEyebrow = false }: { hideEyebrow?: boolean } = {}) {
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
            <h2 id="source-window-promo-heading">Free AI Auto Caption &amp; Subtitle Translator for Videos</h2>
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
        <div className={styles.buttons}>
          <Link href="/auto-caption-generator" className={styles.primary}>Free Auto Caption Generator</Link>
          <Link href="/subtitle-translator-online-free" className={styles.secondary}>Translate Subtitles Free</Link>
        </div>
        <p className={styles.note}>Free · No sign-up · No watermark</p>
      </div>
    </section>
  );
}
