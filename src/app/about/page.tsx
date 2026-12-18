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
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />About us</span>
          <h1>Meet <span>AENural</span></h1>
          <p>What matters most about AENural is our focus on the everyday tasks that interrupt creative work, from adjusting subtitle timing to preparing a video for sharing. We want editors to spend more time on the material they create and less time managing the files behind it.</p>
          <p>AENural is a digital toolkit for video editing, audio transcription, caption creation, subtitle management and media preparation. Founded by Amir Nazir and developed by Pentium Solutions, it serves individual creators, professional editors and teams working with digital content.</p>
        </div>
      </header>

      <section className={styles.band} aria-labelledby="mission">
        <div className={styles.wrap}>
          <span className={styles.kicker}><i />Mission</span>
          <h2 id="mission">The AENural Mission</h2>
          <article className={styles.wideCard}>
            <p>Our mission is to make common editing tasks accessible through focused, easy-to-understand tools. Instead of requiring users to learn a complicated application for every small adjustment, we bring dedicated utilities together in one place.</p>
            <p>We aim to serve a range of workflows, from a student transcribing recorded material to an editor correcting subtitles before delivering a client&apos;s video. Our tools complement existing editing software rather than requiring creators to replace their established production process.</p>
          </article>
        </div>
      </section>

      <section className={styles.white} aria-labelledby="online-tools">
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

      <section className={styles.band} aria-label="Privacy and product development">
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

      <section className={styles.white} aria-labelledby="founder">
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

      <section className={styles.band} aria-labelledby="faq">
        <div className={styles.wrap}>
          <div className={styles.faqGrid}>
            <div className={styles.faqHead}>
              <span className={styles.kicker}><i />FAQ</span>
              <h2 id="faq">Frequently Asked Questions</h2>
            </div>
            <div className={styles.faqList}>
              <details className={styles.faqItem}>
                <summary>Do I need an account?<span aria-hidden="true" /></summary>
                <p>Our free subtitle utilities can be used without registration. Certain other features, such as saved projects, may require an account.</p>
              </details>
              <details className={styles.faqItem}>
                <summary>Does AI transcription guarantee accurate captions?<span aria-hidden="true" /></summary>
                <p>No. Review names, technical terminology, numbers and unclear speech against the original recording before publishing your captions.</p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.white} aria-labelledby="support">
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
