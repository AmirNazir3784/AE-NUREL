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
            <p className={styles.eyebrow}>About AENural</p><h1>About <span>AENural</span></h1>
            <p>AENural makes captions, subtitles and transcripts for video. It was founded by Amir Nazir and is developed by Pentium Solutions, a Pakistani software company. Our caption generator creates auto captions, our subtitle generator and video transcription tools turn speech into editable text, and our silence remover, green screen remover and video compressor help finish the edit in your browser — no install, and no account required to start. It serves individual creators, professional editors and teams working with digital content.</p>
            <p>What matters most about AENural is our focus on the everyday tasks that interrupt creative work, from adjusting subtitle timing to preparing a video for sharing. We want editors to spend more time on the material they create and less time managing the files behind it.</p>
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
              <h2>AI Caption Generator Studio</h2>
              <p>Auto captions, styling &amp; silence removal</p>
            </article>
            <article className={styles.heroCard}>
              <span className={`${styles.heroIcon} ${styles.iconSubtitle}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/></svg></span>
              <h2>Subtitle Translator</h2>
              <p>Translate an SRT file into 100+ languages</p>
            </article>
          </div>
        </div>
      </header>

      <section id="founder" className={`${styles.band} ${styles.founderSection}`} aria-label="Founder">
        <div className={styles.wrap}>
          <article className={styles.founderCard}>
            <figure className={styles.founderPhoto}>
              <img src="/about/amir-nazir-founder.webp" alt="Amir Nazir, founder of AENural" width={800} height={668} />
            </figure>
            <div className={styles.founderText}>
              <h3>Amir Nazir <span className={styles.founderRole}>Founder | AENural</span></h3>
              <p>AENural was founded by <a href="https://www.linkedin.com/in/amir-nazir-131741229/" target="_blank" rel="noreferrer">Amir Nazir</a>, whose professional background includes video editing, animation and production. His familiarity with creative workflows informs the direction of the platform.</p>
              <p>The project is made by <a href="https://www.linkedin.com/company/pentium-solutions/posts/" target="_blank" rel="noreferrer">Pentium Solutions</a>, a technology company focused on developing practical software and digital solutions for real working needs.</p>
            </div>
          </article>
        </div>
      </section>

      <section className={styles.white} aria-labelledby="mission">
        <div className={styles.wrap}>
          <h2 id="mission">The AENural Mission</h2>
          <article className={styles.wideCard}>
            <p>Our mission is to make common editing tasks accessible through focused, easy-to-understand tools. That is why AENural now centers on one Studio for captions and translation, surrounded by small tools that each fix one editing bottleneck. Whether you need a free caption generator, an ai subtitle generator, automatic captions for a short clip, or a subtitle maker for a longer video, the workflow starts with your own recording and ends with captions you can check and edit.</p>
            <p>We aim to serve a range of workflows, from a student transcribing recorded material to an editor correcting subtitles before delivering a client&apos;s video. Our tools complement existing editing software rather than requiring creators to replace their established production process.</p>
          </article>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="online-tools">
        <div className={styles.wrap}>
          <h2 id="online-tools">What You Can Do in AENural</h2>
          <p className={styles.intro}>Start in the Studio, then finish the job with focused subtitle tools and free online tools from our <Link href="/tools">tools page</Link>:</p>
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr><th scope="col">Tool category</th><th scope="col">What you can do</th></tr>
              </thead>
              <tbody>
                <tr><th scope="row">AI Caption Generator Studio</th><td>Use our ai caption generator and caption maker to create auto captions and closed captions, style them, use the silence remover to remove silence and filler words, then export an SRT file, a VTT file or a captioned video. It also works as an auto subtitle generator when you need subtitles rather than styled captions.</td></tr>
                <tr><th scope="row">Subtitle Translator</th><td>Use the subtitle translator to translate subtitles in an SRT file into 100+ languages with timings unchanged, so subtitle translation does not mean rebuilding every cue by hand.</td></tr>
                <tr><th scope="row">Video transcription</th><td>Transcribe video to text, turn video to text for transcripts and show notes, or use audio to text and speech to text to transcribe audio to text from interviews, lectures and voice recordings.</td></tr>
                <tr><th scope="row">Subtitle editor</th><td>Open the online subtitle editor and SRT editor to correct text and timing, fix overlaps, merge or split SRT files, and check each subtitle before you download it.</td></tr>
                <tr><th scope="row">Format conversion</th><td>Use the subtitle converter and SRT converter tools to convert subtitle files between formats such as SRT, VTT, ASS and SBV, including SRT to VTT, VTT to SRT and SRT to TXT when you need a readable transcript.</td></tr>
                <tr><th scope="row">Video and image tools</th><td>Crop video to 9:16 or 1:1 with the video cropper, compress video online with the video compressor online, MP4 compressor or MOV compressor to reduce video file size, use the green screen remover and AI eye contact, add lyrics to captions or podcast to captions, or use the image compressor to compress images for upload limits.</td></tr>
              </tbody>
            </table>
          </div>
          <p className={styles.intro}><strong>Subtitle Translator languages (101):</strong> Afrikaans, Albanian, Amharic, Arabic, Armenian, Asturian, Azerbaijani, Bangla, Bashkir, Belarusian, Bosnian, Breton, Bulgarian, Burmese, Catalan, Cebuano, Chinese, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, Fula, Galician, Ganda, Georgian, German, Greek, Gujarati, Haitian Creole, Hausa, Hebrew, Hindi, Hinglish (Hindi in English letters), Hungarian, Icelandic, Igbo, Iloko, Indonesian, Irish, Italian, Japanese, Javanese, Kannada, Kazakh, Khmer, Korean, Lao, Latvian, Lingala, Lithuanian, Luxembourgish, Macedonian, Malagasy, Malay, Malayalam, Marathi, Mongolian, Nepali, Northern Sotho, Norwegian, Occitan, Odia, Pashto, Persian, Polish, Portuguese, Punjabi, Romanian, Russian, Scottish Gaelic, Serbian, Sindhi, Sinhala, Slovak, Slovenian, Somali, Spanish, Sundanese, Swahili, Swati, Swedish, Tagalog, Tamil, Thai, Tswana, Turkish, Ukrainian, Urdu, Uzbek, Vietnamese, Welsh, Western Frisian, Wolof, Xhosa, Yiddish, Yoruba, Zulu.</p>
          <p className={styles.intro}>A constant subtitle delay and gradually increasing timing drift are different problems. We provide separate tools for these adjustments so editors can choose the correction that fits their file.</p>
        </div>
      </section>

      <section className={styles.white} aria-label="Privacy and product development">
        <div className={styles.wrap}>
          <div className={styles.grid}>
            <article className={styles.card}>
              <h2 id="privacy">Privacy and Creative Control</h2>
              <p>Your files stay under your control. Free subtitle tools process files in your browser where the tool page says so; caption generation sends audio only, and subtitle translation sends subtitle text, to Google Gemini to create your captions or translation.</p>
              <p>In the Studio, export or download your work before closing or refreshing the tab — unsaved in-browser edits can be lost. Account features and saved caption projects have separate data-handling requirements described in our <Link href="/privacy">privacy information page</Link>.</p>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="support">
        <div className={styles.wrap}>
          <article className={styles.helpCard}>
            <h2 id="support">Contact and Support</h2>
            <p>Visit our <Link href="/help">Help Center</Link> for guidance on supported formats, upload errors and locating downloads. If you have a question, a feature suggestion or a technical issue, contact us at <a href="mailto:support@aenural.com">support@aenural.com</a>.</p>
            <p>When reporting a problem, include the tool name, the file format, your browser and the error message if one appears.</p>
          </article>
          <SourceWindowPromo hideEyebrow />
        </div>
      </section>
    </main>
  );
}
