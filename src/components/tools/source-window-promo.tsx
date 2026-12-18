import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import styles from "./source-window-promo.module.css";

// Source Window extension promo for tool pages (Faisal, Dec 12, 2026),
// following the competitor pattern: after the free tool has delivered its
// value (after the FAQ, before related pages), a narrower centred card
// pitches the full Premiere Pro workflow instead of one-off conversions.
// Wording is the homepage's own (hero heading, lede and bottom line);
// Faisal can change it. Rolled out one page at a time, starting with
// SRT to VTT. The download button goes to /source-window, same as the
// homepage hero button.
function PremiereProIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <path d="M52.5223 0H11.4777C5.13875 0 0 5.13875 0 11.4777V52.5223C0 58.8613 5.13875 64 11.4777 64H52.5223C58.8613 64 64 58.8613 64 52.5223V11.4777C64 5.13875 58.8613 0 52.5223 0Z" fill="#00005B" />
      <path d="M24.6804 16.9883C33.0468 16.9883 37.7583 20.9072 37.7583 27.4681C37.7583 35.1298 31.3734 38.2121 25.3849 38.2121H21.3339V46.4903H13.1439V16.9883H24.6804ZM21.3339 23.9895V31.2109H24.9447C27.4546 31.2109 29.2158 30.1981 29.2158 27.6442C29.2158 25.3105 27.7188 23.9895 25.1208 23.9895H21.3339Z" fill="#9999FF" />
      <path d="M49.1763 23.1089C50.9816 23.1089 52.4346 23.329 53.0951 23.5492V29.5377C52.5668 29.4055 51.554 29.3175 50.7175 29.3175C49.0882 29.3175 48.1635 29.4496 47.3268 29.7578V46.4903H39.621V25.0463C42.3951 23.8134 45.1692 23.1089 49.1763 23.1089Z" fill="#9999FF" />
    </svg>
  );
}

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
          <span className={styles.icon}><PremiereProIcon /></span>
          <div>
            <h2 id="source-window-promo-heading">AI Captions &amp; Silence Removal in Premiere Pro</h2>
            <p>Generate captions from dialogue, remove silent gaps, and convert OBS recordings from MKV to MP4 without re-encoding.</p>
          </div>
        </div>
        <div className={styles.benefits}>
          <article className={styles.benefit}>
            <span className={styles.benefitIcon}><Icon name="caption-plus" size={18} /></span>
            <div>
              <h3>Captions on your timeline</h3>
              <p>Create and edit captions inside Premiere Pro instead of converting one file at a time.</p>
            </div>
          </article>
          <article className={styles.benefit}>
            <span className={styles.benefitIcon}><Icon name="wand" size={18} /></span>
            <div>
              <h3>Silence removal built in</h3>
              <p>Remove silent gaps from your edit and keep the whole caption workflow in one place.</p>
            </div>
          </article>
        </div>
        <div className={styles.buttons}>
          <Link href="/source-window" className={styles.primary}>Download for Windows<Icon name="download" size={16} /></Link>
          <Link href="/auto-caption-generator" className={styles.secondary}>Try Auto Caption Generator</Link>
        </div>
        <p className={styles.note}>Free for Windows · Premiere Pro 14.0 or later · Free AENural account required.</p>
      </div>
    </section>
  );
}
