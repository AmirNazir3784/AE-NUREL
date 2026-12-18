import Link from "@/components/site/page-link";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { pageMetadata } from "@/lib/site-metadata";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "About AENural | Online Tools, Founder, Mission and Support",
  "About AENural: Explore our online tools, mission, founder Amir Nazir, Pentium Solutions and support.",
  "/about",
  { absoluteTitle: true },
);

export default function AboutPage() {
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.hero}>
        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <span className={styles.kicker}><i />About us</span>
            <h1>Meet <span>AENural</span></h1>
            <p>What matters most about AENural is our focus on the everyday tasks that interrupt creative work, from adjusting subtitle timing to preparing a video for sharing. We want editors to spend more time on the material they create and less time managing the files behind it.</p>
            <p>AENural is a digital toolkit for video editing, audio transcription, caption creation, subtitle management and media preparation. Founded by Amir Nazir and developed by Pentium Solutions, it serves individual creators, professional editors and teams working with digital content.</p>
          </div>
          <div className={styles.heroCards} aria-hidden="true">
            <article className={styles.heroCard}>
              <span className={`${styles.heroIcon} ${styles.iconVideo}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg></span>
              <h2>Video Tools</h2>
              <p>Compress, clip &amp; prepare media</p>
            </article>
            <article className={styles.heroCard}>
              <span className={`${styles.heroIcon} ${styles.iconAudio}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg></span>
              <h2>Audio Transcription</h2>
              <p>Clean speech-to-text workflows</p>
            </article>
            <article className={styles.heroCard}>
              <span className={`${styles.heroIcon} ${styles.iconCaption}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.2a2.4 2.4 0 1 0 0 3.6M17.5 10.2a2.4 2.4 0 1 0 0 3.6"/></svg></span>
              <h2>Caption Studio</h2>
              <p>Auto-captions &amp; word timing</p>
            </article>
            <article className={styles.heroCard}>
              <span className={`${styles.heroIcon} ${styles.iconSubtitle}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/></svg></span>
              <h2>Subtitle Utilities</h2>
              <p>Sync, shift &amp; convert formats</p>
            </article>
          </div>
        </div>
      </header>

      <section className={styles.band} aria-labelledby="founder">
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />Founder</span>
          <h2 id="founder">Our Founder and Development Team</h2>
          <article className={styles.founderCard}>
            <figure className={styles.founderPhoto}>
              <img src="/about/amir-nazir-founder.webp" alt="Amir Nazir, founder of AENural" width={800} height={668} />
              <figcaption>Amir Nazir · Founder</figcaption>
            </figure>
            <div className={styles.founderText}>
              <h3>Amir Nazir</h3>
              <p>AENural was founded by <a href="https://www.linkedin.com/in/amir-nazir-131741229/" target="_blank" rel="noreferrer">Amir Nazir</a>, whose professional background includes video editing, animation and production. His familiarity with creative workflows informs the direction of the platform.</p>
              <p>The project is made by <a href="https://www.linkedin.com/company/pentium-solutions/posts/" target="_blank" rel="noreferrer">Pentium Solutions</a>, a technology company focused on developing practical software and digital solutions for real working needs.</p>
            </div>
          </article>
        </div>
      </section>

      <section className={styles.white} aria-labelledby="mission">
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />Mission</span>
          <h2 id="mission">The AENural Mission</h2>
          <article className={styles.wideCard}>
            <p>Our mission is to make common editing tasks accessible through focused, easy-to-understand tools. Instead of requiring users to learn a complicated application for every small adjustment, we bring dedicated utilities together in one place.</p>
            <p>We aim to serve a range of workflows, from a student transcribing recorded material to an editor correcting subtitles before delivering a client&apos;s video. Our tools complement existing editing software rather than requiring creators to replace their established production process.</p>
          </article>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="online-tools">
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />Tools</span>
          <h2 id="online-tools">Free Online Tools</h2>
          <p className={styles.intro}>The <Link href="/tools">online tools directory</Link> organizes utilities around the work you need to complete, including:</p>
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr><th scope="col">Tool category</th><th scope="col">What you can do</th></tr>
              </thead>
              <tbody>
                <tr><th scope="row">Captions and transcription</th><td>Create timed captions or convert speech into editable text.</td></tr>
                <tr><th scope="row">Subtitle editing</th><td>Correct text and timing, fix overlaps, merge or split SRT files.</td></tr>
                <tr><th scope="row">Format conversion</th><td>Convert subtitle files between formats such as SRT, VTT, ASS and SBV.</td></tr>
                <tr><th scope="row">Video and image preparation</th><td>Crop footage, compress media or prepare different versions for sharing.</td></tr>
              </tbody>
            </table>
          </div>
          <p className={styles.intro}>A constant subtitle delay and gradually increasing timing drift are different problems. We provide separate tools for these adjustments so editors can choose the correction that fits their file.</p>
        </div>
      </section>

      <section className={styles.white} aria-label="Privacy and product development">
        <div className={styles.wrap}>
          <div className={styles.grid}>
            <article className={styles.card}>
              <h2 id="privacy">Privacy and Creative Control</h2>
              <p>About AENural: Our approach to file handling starts with giving users control over their work. Free subtitle utilities process files in the browser, and the resulting downloads are generated on the device.</p>
              <p>Some editing sessions keep unsaved changes in memory, so downloading your work before closing or refreshing the page is essential. Account features and saved caption projects have separate data-handling requirements described in our <Link href="/privacy">privacy information page</Link>.</p>
            </article>
            <article className={styles.card}>
              <h2 id="source-window">Source Window and Product Development</h2>
              <p>Source Window forms part of our work on editing software integrations, with a focus on captioning and preparation tasks for video editors. Development plans and product availability may change, so we encourage users to check the product&apos;s current status rather than assume that an announced feature is ready to use.</p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="support">
        <div className={styles.wrap}>
          <article className={styles.helpCard}>
            <h2 id="support">Contact and Support</h2>
            <p>Visit our <Link href="/help">file support center</Link> for guidance on supported formats, upload errors and locating downloads. If you have a question, a feature suggestion or a technical issue, contact us at <a href="mailto:support@aenural.com">support@aenural.com</a>.</p>
            <p>When reporting a problem, include the tool name, the file format, your browser and the error message if one appears.</p>
            <Link className={styles.button} href="/tools">Explore our tools</Link>
          </article>
          <SourceWindowPromo />
        </div>
      </section>
    </main>
  );
}
