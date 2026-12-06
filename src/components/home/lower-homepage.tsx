import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import { AllToolsTabs } from "./all-tools-tabs";
import styles from "./lower-homepage.module.css";

const questions = [
  ["Which tools can I use now?", "Edit, sync and convert subtitles, compress or crop a video, remove a green-screen background, or transcribe recorded speech. Each tool page lists its supported files and current limits."],
  ["Do I need an account for the subtitle tools?", "No. The current subtitle editing, timing and format-conversion tools are free to use without an account."],
  ["Which subtitle formats are supported?", "The editor, sync fixer and overlap fixer accept SRT and VTT. Other tools handle ASS/SSA, SBV, TXT and JSON. Choose the tool for your input and output."],
  ["Are my subtitle files uploaded?", "Your subtitle contents are not sent to AENural servers by the subtitle tools. Read the privacy policy for the details of each workflow."],
  ["Can I use Source Window yet?", "Yes. Source Window is available for Premiere Pro and After Effects. Sign in with a free account to download the installer from its product page."],
  ["Is AENural free?", "Yes. All 29 tools on this page are free to use in your browser. Source Window, the Premiere Pro and After Effects extension, is free to download too."],
  ["What is Source Window?", "Source Window is AENural's free extension for Premiere Pro and After Effects. It adds automatic captions inside your editing app."],
  ["Do I need an account?", "No. The free browser tools work without an account. You only sign in to download Source Window."],
  ["Which languages can I transcribe?", "Audio to Text works in many languages, including English, Urdu, Spanish, French, German and Arabic. Pick your language on the tool page."],
];

const pillLinks: [string, string][] = [
  ["SRT Editor", "/tools/srt-editor"],
  ["Video Compressor", "/video-compressor"],
  ["Audio to Text", "/free-audio-to-text-converter-online"],
  ["AI Eye Contact", "/tools/ai-eye-contact"],
  ["Auto Caption Generator", "/auto-caption-generator"],
  ["SRT to MP4", "/srt-to-mp4"],
  ["Compress MP4", "/tools/compress-mp4"],
  ["Lyrics to Captions", "/tools/lyrics-to-captions"],
  ["All tools", "/tools"],
];

const wallLanguages = ["English", "Urdu", "Spanish", "French", "German", "Arabic", "Portuguese", "Italian", "Turkish", "Hindi", "Dutch", "Russian"];

const supportedLanguages = ["English", "Urdu", "Spanish", "French", "German", "Arabic"];

export function LowerHomepage() {
  return <div className={styles.lower} data-home-refinement>
    {/* 1. Press strip — label only. AENural has no verified press coverage,
        so no logos or names are shown here. */}
    <section className={styles.pressStrip} aria-label="About AENural">
      <p>Free tools for editors</p>
    </section>

    {/* 2. Two browser-tool cards */}
    <section className={styles.browserTools} aria-labelledby="home-browser-tools-heading">
      <h2 id="home-browser-tools-heading" className={styles.visuallyHidden}>No Premiere Pro? Use the browser tools</h2>
      <div className={styles.toolCards}>
        <article className={styles.toolCard}>
          <h3>Turn your speech into editable text</h3>
          <p>Upload a recording and get a written transcript you can read, search and edit. Download it as plain text, or as timed SRT or VTT subtitles for your video.</p>
          <Link className={styles.primary} href="/free-audio-to-text-converter-online">Try Audio to Text <span aria-hidden="true">→</span></Link>
        </article>
        <article className={styles.toolCard}>
          <h3>Fix your subtitles without starting over</h3>
          <p>Open an SRT or VTT file, fix a line, shift the timing and save it again. No install, no account — edit right in your browser.</p>
          <Link className={styles.primary} href="/tools/srt-editor">Try SRT Editor <span aria-hidden="true">→</span></Link>
        </article>
      </div>
    </section>

    {/* 3. Dark feature section — AI Eye Contact */}
    <section className={styles.darkFeature} aria-labelledby="home-eye-contact-heading">
      <div className={styles.featureInner}>
        <div className={styles.featureCopy}>
          <span className={styles.darkPill}>New feature</span>
          <h2 id="home-eye-contact-heading">Look at the camera, always</h2>
          <p>AI keeps your gaze on the lens, naturally.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/tools/ai-eye-contact">Try AI Eye Contact <span aria-hidden="true">→</span></Link>
            <Link className={styles.darkSecondary} href="/tools/ai-tools">See all AI tools <span aria-hidden="true">→</span></Link>
          </div>
          <p className={styles.smallNote}>Free tool. No account needed.</p>
          <Link className={styles.darkTextLink} href="/auto-caption-generator">Also try Auto Caption Generator <span aria-hidden="true">→</span></Link>
        </div>
        <figure className={styles.darkVisual} aria-label="Illustration of the AI Eye Contact tool">
          <figcaption className={styles.visualLabel}><Icon name="video" size={17} />AI EYE CONTACT</figcaption>
          <div className={styles.darkVisualBody}>
            <span className={styles.darkVisualIcon} aria-hidden="true">◉</span>
            <p>Look at the camera</p>
            <span>Your gaze, on the lens</span>
          </div>
          <div className={styles.visualFoot}><span>AI Eye Contact</span><strong>Free tool</strong></div>
        </figure>
      </div>
    </section>

    {/* 4. How it works */}
    <section className={styles.howItWorks} aria-labelledby="home-how-heading">
      <header className={styles.centerHead}>
        <h2 id="home-how-heading">Three steps from file to finished edit</h2>
        <p>Pick a tool, make the change, download it.</p>
      </header>
      <div className={styles.howRow}>
        <div className={styles.howCopy}>
          <span className={styles.stepNumber}>01</span>
          <h3>Choose your tool</h3>
          <p>Start with the task in front of you. Every tool does one job well, so pick the one that matches what you need to fix.</p>
        </div>
        <figure className={styles.visual} aria-label="Illustrative subtitle timing example">
          <figcaption className={styles.visualLabel}><Icon name="subtitle" size={17} />A SMALL TIMING FIX</figcaption>
          <div className={styles.subtitleLine}><span>00:01</span><p>Let’s make the next edit</p></div>
          <div className={styles.subtitleLine}><span>00:03</span><p>a little easier.</p></div>
          <div className={styles.timeline} aria-hidden="true"><i /><i /><i /><b /><b /></div>
          <div className={styles.visualFoot}><span>Example subtitles</span><strong>Words + timing</strong></div>
        </figure>
      </div>
      <div className={`${styles.howRow} ${styles.howRowReverse}`}>
        <div className={styles.howCopy}>
          <span className={styles.stepNumber}>02</span>
          <h3>Make the adjustment</h3>
          <p>Add your file and make the change. Edit text, shift timing, crop the frame or compress the file, then review the result.</p>
        </div>
        <figure className={styles.visual} aria-label="Illustrative audio-to-transcript workflow">
          <figcaption className={styles.visualLabel}><Icon name="audio" size={17} />AUDIO → TRANSCRIPT</figcaption>
          <div className={styles.wave} aria-hidden="true">{[18,30,22,46,60,38,70,48,24,52,68,40,58,32,18,44,28,16].map((height,index)=><i key={index} style={{height}} />)}</div>
          <div className={styles.transcript}><span>EXAMPLE TRANSCRIPT</span><p>“Let’s make the next edit a little easier.”</p></div>
          <div className={styles.files}><span>TXT</span><span>SRT</span><span>VTT</span></div>
        </figure>
      </div>
      <div className={styles.howRow}>
        <div className={styles.howCopy}>
          <span className={styles.stepNumber}>03</span>
          <h3>Download your file</h3>
          <p>Save the finished file and move on. It downloads straight to your device, ready for your edit, your post or your player.</p>
        </div>
        <figure className={styles.visual} aria-label="Illustration of a vertical crop within a landscape frame">
          <figcaption className={styles.visualLabel}><Icon name="video" size={17} />MAKE ROOM FOR YOUR FRAME</figcaption>
          <div className={styles.cropScene} aria-hidden="true"><div className={styles.sceneSun} /><div className={styles.sceneHill} /><div className={styles.cropFrame}><i /><i /><i /><i /><span>9:16</span></div></div>
          <div className={styles.visualFoot}><span>Example framing</span><strong>Landscape → portrait</strong></div>
        </figure>
      </div>
      <p className={styles.howDone}><strong>Done.</strong> That is the whole workflow — no install, no account, no waiting around. New to subtitles? Start with our guides on <Link href="/blog/convert-audio-to-text-online-free">converting audio to text</Link> and <Link href="/blog/srt-vs-vtt-subtitle-formats">choosing between SRT and VTT</Link>.</p>
    </section>

    {/* 5. "We do it for you" panel + language wall */}
    <section className={styles.doItPanel} aria-labelledby="home-do-it-heading">
      <span className={styles.eyebrow}>Captions, transcripts and subtitles, done for you in your browser</span>
      <h2 id="home-do-it-heading">Let us do the caption work</h2>
      <p>Drop in your file.</p>
      <p>Get captions back fast.</p>
      <div className={styles.actions}>
        <Link className={styles.primary} href="/tools">Get started <span aria-hidden="true">→</span></Link>
        <Link className={styles.secondary} href="/source-window">Watch how it works <span aria-hidden="true">→</span></Link>
      </div>
      <p className={styles.smallNote}>Free tools. No account needed.</p>
      <div className={styles.langWall} aria-label="Languages you can transcribe in">
        {wallLanguages.map(language => <span key={language} className={styles.langChip}>{language}</span>)}
      </div>
    </section>

    {/* 6. FAQ */}
    <section className={styles.faq} id="faq" aria-labelledby="home-faq-heading">
      <header>
        <span className={styles.eyebrow}>Frequently asked questions</span>
        <h2 id="home-faq-heading">What to know before you start</h2>
        <p>More questions? Visit <Link href="/help">Help</Link> or read our <Link href="/privacy">privacy policy</Link>.</p>
      </header>
      <div>{questions.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
    </section>

    {/* 7. Pill-link row */}
    <section className={styles.pillLinks} aria-labelledby="home-start-heading">
      <h2 id="home-start-heading">Start with these tools</h2>
      <p>Nine useful starting points for your next edit.</p>
      <div className={styles.pillRow}>
        {pillLinks.map(([label,href])=><Link key={href} className={styles.pillLink} href={href}><span className={styles.pillChevron} aria-hidden="true">›</span>{label}</Link>)}
      </div>
    </section>

    {/* 8. All tools (29 real tools, tabs + search) */}
    <AllToolsTabs />

    {/* 9. Supported languages */}
    <section className={styles.supportedLanguages} aria-labelledby="home-languages-heading">
      <h2 id="home-languages-heading">Languages we support</h2>
      <p>Transcribe your audio in the language you speak. Pick a language below and open Audio to Text to get started.</p>
      <div className={styles.langCards}>
        {supportedLanguages.map(language => (
          <article key={language} className={styles.langCard}>
            <h3>{language}</h3>
            <p>Transcribe {language} audio into text, then download it as plain text or timed subtitles.</p>
            <Link href="/free-audio-to-text-converter-online">Transcribe in {language} <span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </div>
    </section>

    {/* 10. Community — omitted. AENural has no Discord and no real community link. */}

    {/* 11. Final CTA */}
    <section className={styles.finalCta} aria-labelledby="home-final-heading">
      <h2 id="home-final-heading">Ready to fix your edit?</h2>
      <p>Open a free tool, make the change and download your file. No account, no install.</p>
      <div className={styles.actions}><Link className={styles.primary} href="/tools">Get started <span aria-hidden="true">→</span></Link></div>
      <p className={styles.smallNote}>Free tools. No account needed.</p>
    </section>
  </div>;
}
