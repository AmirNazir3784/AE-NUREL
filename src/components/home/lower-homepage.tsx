import Link from "@/components/site/page-link";
import styles from "./lower-homepage.module.css";

// Frequently Asked Questions — six questions, exact wording.
const faqs: [string, string[]][] = [
  ["Is Source Window free?", ["Yes. Source Window is offered as a free Windows extension. Check the product page for the current installer and setup requirements."]],
  ["Which versions of Premiere Pro are supported?", ["The current Source Window product page lists Adobe Premiere Pro 14.0 or later and Windows 10 or Windows 11 as its compatibility requirements."]],
  ["Does Source Window upload my recordings?", ["The product page describes its Whisper transcription, silence detection, and MKV-to-MP4 workflow as local processing. These tasks do not require uploading the recording to a cloud transcription service."]],
  ["Can Source Window remove silence automatically?", ["Yes. It detects silent gaps in a selected sequence and can ripple-delete those gaps. Review the resulting timeline before exporting or continuing your edit."]],
  ["Can I use AENural without installing Source Window?", ["Yes. AENural&apos;s online tools are separate from the Windows extension. You can open the online tools directory and use available browser-based utilities for transcription, video editing, subtitle timing, and format conversion."]],
  ["Which subtitle formats can I edit or convert online?", ["The Subtitle Editor accepts SRT and VTT. Other AENural tools convert formats including SRT, VTT, ASS, SSA, SBV, TXT, and JSON. Open the individual tool page to confirm the input and output formats for that task."]],
];

export function LowerHomepage() {
  return <div className={styles.lower} data-home-refinement>
    {/* Premiere Pro auto captions and editing tools */}
    <section className={`${styles.section} ${styles.proseSection}`} id="premiere-pro-auto-captions" aria-labelledby="home-captions-heading">
      <div className={styles.wrap}>
        <span className={styles.eyebrow}>01 / Source Window</span>
        <h2 id="home-captions-heading">Premiere Pro auto captions and editing tools</h2>
        <p>Source Window brings three practical editing tasks into one Premiere Pro panel. It is designed for editors who want to prepare dialogue, remove dead air, and handle OBS recordings before continuing their edit.</p>
        <h3>Generate captions with local Whisper AI</h3>
        <p>Create frame-accurate caption blocks from dialogue directly on your Premiere Pro timeline. Source Window uses an on-device Whisper engine, so transcription runs locally instead of sending your recording to a cloud transcription service.</p>
        <h3>Remove silence from your timeline</h3>
        <p>The silence remover finds pauses in dialogue and ripple-deletes the gaps without scrubbing through the sequence by hand. Set the silence threshold and minimum gap duration to match the recording, then review the cuts before continuing your edit.</p>
        <h3>Convert OBS MKV recordings to MP4</h3>
        <p>For OBS MKV to MP4 conversion, Source Window remuxes compatible recordings without re-encoding the video. With supported H.264 video and AAC audio streams, it keeps the original media streams instead of rendering a new video.</p>
        <p>Premiere Pro auto captions are only one part of the workflow. Source Window also combines silence removal and OBS file preparation in a single Windows extension, with local processing and no cloud uploads for these tasks.</p>
        <p><strong>Compatibility:</strong> Windows 10 or Windows 11 · Adobe Premiere Pro 14.0 or later.</p>
      </div>
    </section>

    {/* How to install Source Window */}
    <section className={`${styles.section} ${styles.proseSection} ${styles.tintedSection}`} id="how-to-install-source-window" aria-labelledby="home-install-heading">
      <div className={styles.wrap}>
        <span className={styles.eyebrow}>02 / Install</span>
        <h2 id="home-install-heading">How to install Source Window</h2>
        <ol>
          <li>Download the Source Window installer for Windows from the product page.</li>
          <li>Close Premiere Pro before running the installer so the extension can be registered correctly.</li>
          <li>Reopen Premiere Pro and select <strong>Window → Extensions → AENural</strong> to open the panel.</li>
        </ol>
        <p><Link href="/source-window">View Source Window details</Link> for the current installer and setup guidance.</p>
      </div>
    </section>

    {/* Free online tools for everyday editing */}
    <section className={`${styles.section} ${styles.proseSection}`} id="free-online-tools" aria-labelledby="home-tools-heading">
      <div className={styles.wrap}>
        <span className={styles.eyebrow}>03 / Free Tools</span>
        <h2 id="home-tools-heading">Free online tools for everyday editing</h2>
        <p>AENural also brings together 27 online tools for common video, audio, image, and subtitle tasks. Open the tool that matches the job, follow its on-page file and usage limits, and download the result for your next editing step.</p>
        <h3>AI tools for audio and captions</h3>
        <p>Use the <Link href="/free-audio-to-text-converter-online">Audio to Text Converter</Link>, a free audio to text converter, to turn a supported recording into editable text or timed subtitle files. The <Link href="/tools/ai-eye-contact">AI Eye Contact tool</Link> helps adjust a speaker&apos;s gaze in a video, while <Link href="/tools/lyrics-to-captions">Lyrics to Captions</Link> turns a song into editable, timed SRT or VTT captions.</p>
        <h3>Video tools for resizing and framing</h3>
        <p>Use the <Link href="/video-compressor">Video Compressor</Link> to reduce a file size with quality and resolution controls. The Video Cropper helps prepare footage for a different frame, while the Green Screen Remover and size-specific compressors support other common video tasks.</p>
        <h3>Subtitle editing and timing tools</h3>
        <p>Open the <Link href="/tools/srt-editor">Subtitle Editor</Link> to change SRT or VTT text and timing. The SRT Timing Adjuster is a subtitle timing adjuster that shifts every cue by a set amount, while the merger, splitter, sync fixer, and overlap fixer handle other subtitle clean-up tasks.</p>
        <h3>Subtitle format converters</h3>
        <p>Use the <Link href="/srt-to-vtt">SRT to VTT converter</Link> or <Link href="/vtt-to-srt">VTT to SRT converter</Link> to switch between common subtitle formats. AENural also provides converters for SRT to TXT, ASS or SSA to SRT, SRT to ASS or JSON, VTT to TXT, SBV to SRT, SRT to SBV, and SRT to MP4.</p>
        <h3>Image tools</h3>
        <p>The <Link href="/tools/compress-image-to-20kb">Compress Image to 20KB</Link> tool helps prepare an image for a specific file-size target. Check the tool page for its supported formats and output controls before processing a file.</p>
      </div>
    </section>

    {/* Choose a tool for the task */}
    <section className={`${styles.section} ${styles.proseSection} ${styles.tintedSection}`} id="choose-a-tool" aria-labelledby="home-choose-heading">
      <div className={styles.wrap}>
        <span className={styles.eyebrow}>04 / Choose a Tool</span>
        <h2 id="home-choose-heading">Choose a tool for the task</h2>
        <ul>
          <li><strong>Need a transcript from a recording?</strong> Start with the Audio to Text Converter.</li>
          <li><strong>Need to correct subtitle wording or timing?</strong> Open the Subtitle Editor.</li>
          <li><strong>Need to shift every subtitle cue?</strong> Use the SRT Timing Adjuster.</li>
          <li><strong>Need to change subtitle format?</strong> Choose the SRT to VTT or VTT to SRT converter.</li>
          <li><strong>Need a smaller video file?</strong> Start with the Video Compressor.</li>
          <li><strong>Need to prepare footage for a new aspect ratio?</strong> Open the Video Cropper.</li>
        </ul>
        <p>Browse <Link href="/tools">all AENural tools</Link> to explore the online subtitle tools, available categories, and current tool limits.</p>
      </div>
    </section>

    {/* Frequently asked questions */}
    <section className={`${styles.section} ${styles.tintedSection} ${styles.faq}`} id="faq" aria-labelledby="home-faq-heading">
      <div className={`${styles.wrap} ${styles.faqLayout}`}>
        <header className={styles.faqHead}>
          <span className={styles.eyebrow}>05 / FAQ</span>
          <h2 id="home-faq-heading">Frequently Asked Questions</h2>
          <p>Answers about AENural&apos;s free online tools, subtitle formats, audio transcription, and Source Window for Premiere Pro.</p>
          <Link className={styles.faqHelpLink} href="/help">File &amp; download help <span aria-hidden="true">→</span></Link>
        </header>
        <div className={styles.faqList}>
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true">+</span></summary>
              <div className={styles.faqAnswer}>
                {answer.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>

    {/* Get back to your edit — final CTA */}
    <section className={styles.finalCta} id="get-started" aria-labelledby="home-final-heading">
      <div className={styles.finalCtaInner}>
        <span className={styles.darkEyebrow}>Source Window &amp; Free Tools</span>
        <h2 id="home-final-heading">Get back to your edit</h2>
        <p>Use Source Window when you want local captions, silence removal, or OBS recording preparation inside Premiere Pro. For one-off tasks, open the online tool that matches your file and download the result.</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/source-window">Download Source Window <span aria-hidden="true">→</span></Link>
          <Link className={styles.finalSecondary} href="/tools">Browse all free tools <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  </div>;
}
