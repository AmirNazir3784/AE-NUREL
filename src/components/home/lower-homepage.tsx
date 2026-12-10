import Link from "@/components/site/page-link";
import { Icon, type IconName } from "@/components/ui/icon";
import styles from "./lower-homepage.module.css";

// (c) Free Online Video Tools for Everyday Editing — the five sub-tools.
const videoTools: {
  title: string;
  paragraphs: string[];
  button: string;
  href: string;
  tag: string;
  icon: IconName;
  tone: "toneBlue" | "tonePurple" | "toneGreen" | "toneTeal" | "toneOrange";
}[] = [
  {
    title: "Online Video Compressor",
    paragraphs: ["Reduce video file sizes to make footage easier to share, upload, and review. Choose a target size and check the resulting video to make sure important details remain clear."],
    button: "Compress Video Online",
    href: "/video-compressor",
    tag: "Compression",
    icon: "video",
    tone: "toneBlue",
  },
  {
    title: "Online Video Cropper",
    paragraphs: ["Crop landscape footage into vertical formats for social media, focus on a speaker, or adjust the framing for your next project.", "Preview the crop before downloading the result."],
    button: "Crop Video Online",
    href: "/video-cropper",
    tag: "Framing",
    icon: "grid",
    tone: "tonePurple",
  },
  {
    title: "Free Green Screen Remover",
    paragraphs: ["Replace a green screen background and prepare footage for a different visual setting. Refine the edges around your subject and review the result before using it in your project."],
    button: "Remove Green Screen",
    href: "/free-green-screen-remover",
    tag: "Keying",
    icon: "spark",
    tone: "toneGreen",
  },
  {
    title: "AI Eye Contact Tool",
    paragraphs: ["Improve eye contact in presenter videos and talking-head recordings with AENural's AI Eye Contact tool."],
    button: "Try AI Eye Contact",
    href: "/tools/ai-eye-contact",
    tag: "AI Gaze",
    icon: "monitor",
    tone: "toneTeal",
  },
  {
    title: "Image Compressor",
    paragraphs: ["Need a smaller thumbnail or image? Compress images to a target file size, including 20 KB, and check that text and important details remain readable."],
    button: "Compress Image to 20 KB",
    href: "/tools/compress-image-to-20kb",
    tag: "Images",
    icon: "image",
    tone: "toneOrange",
  },
];

// (d) Source Window: Your Premiere Pro Editing Assistant — the three features.
const assistantFeatures: { badge: string; title: string; text: string; icon: IconName }[] = [
  { badge: "01 · Captions", title: "Generate Captions from Recorded Dialogue", text: "Use on-device speech recognition to generate captions from recorded dialogue. Review the recognized text and prepare captions for your editing workflow.", icon: "subtitle" },
  { badge: "02 · Silence", title: "Remove Silent Gaps from Recordings", text: "Find and remove sections where nobody is speaking to tighten interviews, talking-head recordings, and other dialogue-heavy footage.", icon: "audio" },
  { badge: "03 · Remux", title: "Convert MKV to MP4 Without Re-Encoding", text: "Convert OBS recordings from MKV to MP4 without re-encoding the footage, making it easier to continue working in your editing project.", icon: "video" },
];

// (e) Find the Right Free Tool for Your Next Edit — the four quoted problems.
const quoteCards: { tag: string; quote: string; text: string; button: string; href: string }[] = [
  { tag: "Sync & Timing", quote: '"The subtitles appear two seconds late."', text: "Use the SRT Timing Adjuster to move subtitle timestamps earlier or later. Check a line near the end of the video to confirm that the timing remains consistent.", button: "Fix Subtitle Timing", href: "/srt-timing-adjuster" },
  { tag: "Music Captions", quote: '"We need captions for the chorus."', text: "Use Lyrics to Captions to draft timed lines for a song. Review repeated verses against the recording before exporting.", button: "Try Lyrics to Captions", href: "/tools/lyrics-to-captions" },
  { tag: "Thumbnails", quote: '"The thumbnail must be under 20 KB."', text: "Use the Image Compressor to reduce the image to your target file size while keeping important text and visual details clear.", button: "Compress Image to 20 KB", href: "/tools/compress-image-to-20kb" },
  { tag: "Web Subtitles", quote: '"Our web player needs VTT subtitles."', text: "Convert your SRT subtitle file into VTT format for web video players. Need the reverse conversion? Use the VTT to SRT converter.", button: "Convert SRT to VTT", href: "/srt-to-vtt" },
];

// (f) How to Use AENural's Free Online Tools — the three steps.
const howSteps: { num: string; title: string; text: string; icon: IconName }[] = [
  { num: "01", title: "Choose a tool", text: "Find the video, audio, subtitle, or image tool that matches your editing task.", icon: "grid" },
  { num: "02", title: "Upload your file and make changes", text: "Add your file, adjust the available settings, and preview the result where supported.", icon: "upload" },
  { num: "03", title: "Download your result", text: "Save the processed file and check it in your preferred video editor or media player.", icon: "download" },
];

// (g) Practical Guides — linked to the corresponding published guides.
const guides: { tag: string; title: string; text: string; href: string }[] = [
  { tag: "Subtitle Formats", title: "SRT vs VTT: Which Subtitle Format Should You Use?", text: "Understand the differences between subtitle formats and choose the right one for your project.", href: "/blog/srt-vs-vtt-subtitle-formats" },
  { tag: "Sync & Timing", title: "How to Fix Subtitles That Are Out of Sync", text: "Learn how to correct subtitle timing without rewriting the dialogue.", href: "/blog/fix-subtitles-out-of-sync" },
  { tag: "Transcription", title: "How to Convert Audio to Text Online for Free", text: "Turn audio recordings into searchable text and timed subtitle files.", href: "/blog/convert-audio-to-text-online-free" },
];

// (h) Frequently Asked Questions — nine questions, exact wording.
const faqs: [string, string[]][] = [
  ["Is AENural free to use?", ["Yes. AENural's online tools are free to use without payment. You can edit subtitles, transcribe audio, convert subtitle formats, and use the video and image tools at no cost."]],
  ["What is Source Window for Premiere Pro?", ["Source Window is a Windows extension for Adobe Premiere Pro that generates captions from recorded dialogue and removes silent gaps from recordings. It also converts MKV files to MP4 without re-encoding."]],
  ["Can I use Source Window on Mac?", ["Source Window is currently available for Windows and supports Premiere Pro 14.0 or later. A free AENural account is required."]],
  ["Can I use AENural as a video to text converter?", ["You can transcribe the audio from a video using the audio to text converter. Export the video's soundtrack as an audio file first, then upload it to convert the spoken content into editable text."]],
  ["Does AENural have an online subtitle editor?", ["Yes. The online subtitle editor supports SRT and VTT subtitle files. You can adjust timing, correct spelling, and rewrite dialogue. It also supports merging and splitting subtitle files."]],
  ["Can I convert SRT to VTT online?", ["Yes. Use the SRT to VTT converter to change your subtitle file into the VTT format used by many web players. The SRT to VTT conversion preserves your subtitle timing and text."]],
  ["What audio formats does the Audio to Text Converter support?", ["The audio transcription workflow supports MP3, WAV, and M4A files. Upload a recording and choose the spoken language to generate an editable transcript. You can download it as TXT, SRT, or VTT."]],
  ["Can I generate captions in Adobe Premiere Pro?", ["Yes. Source Window provides AI-powered dialogue captioning in Adobe Premiere Pro. It generates captions from your recorded dialogue and places them on your timeline."]],
  ["Do I need to install software to use AENural's online tools?", ["No. The online tools work through your browser, so you can use them without installing anything. Source Window is the only download, and it is a Windows extension for Adobe Premiere Pro."]],
];

const waveHeights = [22, 40, 28, 56, 36, 68, 44, 74, 52, 64, 34, 58, 46, 70, 38, 52, 30, 42];

export function LowerHomepage() {
  return <div className={styles.lower} data-home-refinement>
    {/* (a) Free Online Subtitle Editor and SRT Tools */}
    <section className={styles.section} aria-labelledby="home-subtitle-heading">
      <div className={`${styles.wrap} ${styles.splitGrid}`}>
        <div className={styles.splitCopy}>
          <span className={styles.eyebrow}>01 / Subtitles</span>
          <h2 id="home-subtitle-heading">Free Online Subtitle Editor and SRT Tools</h2>
          <p>Fix subtitle timing, edit dialogue, and prepare subtitle files without retyping everything.</p>
          <p>Use the online subtitle editor to open SRT or VTT files, correct spelling, rewrite dialogue, and adjust when subtitles appear. If an entire subtitle track is out of sync, shift all its timestamps together.</p>
          <p>Working with longer projects? Split a large SRT file into smaller sections or merge separate subtitle files into one.</p>
          <p className={styles.listLead}>With AENural&apos;s subtitle tools, you can:</p>
          <ul className={styles.checkGrid}>
            <li>Edit SRT and VTT subtitle files.</li>
            <li>Adjust subtitle timing.</li>
            <li>Fix subtitles that appear too early or too late.</li>
            <li>Merge multiple SRT files.</li>
            <li>Split long subtitle files.</li>
            <li>Convert SRT to VTT and VTT to SRT.</li>
          </ul>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/srt-editor-online">Open Online Subtitle Editor <span aria-hidden="true">→</span></Link>
            <Link className={styles.secondary} href="/tools/subtitle-tools">Explore All Subtitle Tools <span aria-hidden="true">→</span></Link>
          </div>
        </div>

        <div className={styles.mockCard} aria-hidden="true">
          <div className={styles.mockHeader}>
            <div className={styles.mockTitle}>
              <span className={styles.mockDots}><i /><i /><i /></span>
              <span>captions_edit.srt</span>
            </div>
            <div className={styles.formatPills}>
              <span className={styles.formatPillActive}>SRT</span>
              <span>VTT</span>
              <span>ASS</span>
              <span>TXT</span>
            </div>
          </div>
          <div className={styles.cueList}>
            <div className={styles.cueRow}>
              <span className={styles.cueIndex}>01</span>
              <div className={styles.cueBody}>
                <span className={styles.cueTime}>00:00:01,200 → 00:00:04,050</span>
                <p>Welcome back — today we&apos;re tightening dialogue timing.</p>
              </div>
            </div>
            <div className={`${styles.cueRow} ${styles.cueRowActive}`}>
              <span className={styles.cueIndex}>02</span>
              <div className={styles.cueBody}>
                <span className={styles.cueTime}>00:00:04,200 → 00:00:07,500</span>
                <p>Shift every timestamp together without retyping lines.</p>
              </div>
            </div>
            <div className={styles.cueRow}>
              <span className={styles.cueIndex}>03</span>
              <div className={styles.cueBody}>
                <span className={styles.cueTime}>00:00:07,800 → 00:00:11,100</span>
                <p>Export clean SRT or VTT ready for your player.</p>
              </div>
            </div>
          </div>
          <div className={styles.mockFooter}>
            <span className={styles.mockChip}>+0.4s Timing Shift</span>
            <span className={styles.mockChip}>Split &amp; Merge</span>
            <span className={styles.mockChipAccent}>SRT ↔ VTT</span>
          </div>
        </div>
      </div>
    </section>

    {/* (b) Free Audio to Text Converter for MP3, WAV and M4A */}
    <section className={`${styles.section} ${styles.tintedSection}`} aria-labelledby="home-audio-heading">
      <div className={`${styles.wrap} ${styles.splitGrid} ${styles.splitReversed}`}>
        <div className={styles.mockCard} aria-hidden="true">
          <div className={styles.mockHeader}>
            <div className={styles.mockTitle}>
              <Icon name="audio" size={16} />
              <span>interview_mix.m4a</span>
            </div>
            <div className={styles.formatPills}>
              <span className={styles.formatPillActive}>MP3</span>
              <span className={styles.formatPillActive}>WAV</span>
              <span className={styles.formatPillActive}>M4A</span>
            </div>
          </div>
          <div className={styles.waveBox}>
            <div className={styles.waveBars}>
              {waveHeights.map((height, index) => (
                <span key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
          <div className={styles.transcriptSnippet}>
            <div>
              <span>00:12</span>
              <p>Review names, numbers, and key quotes alongside playback.</p>
            </div>
            <div>
              <span>00:18</span>
              <p>Export directly as plain text or timed caption tracks.</p>
            </div>
          </div>
          <div className={styles.mockFooter}>
            <span className={styles.mockChipAccent}>✓ TXT</span>
            <span className={styles.mockChipAccent}>✓ SRT</span>
            <span className={styles.mockChipAccent}>✓ VTT</span>
          </div>
        </div>

        <div className={styles.splitCopy}>
          <span className={styles.eyebrow}>02 / Audio Transcription</span>
          <h2 id="home-audio-heading">Free Audio to Text Converter for MP3, WAV and M4A</h2>
          <p>Turn interviews, voice recordings, and other audio files into editable text.</p>
          <p>Upload an MP3, WAV, or M4A recording to the free audio to text converter and choose the spoken language. Review the generated transcript while listening to the recording, especially when checking names, numbers, and technical terms.</p>
          <p className={styles.listLead}>Download your transcript in the format that fits your workflow:</p>
          <ul className={styles.checkList}>
            <li>TXT for searchable notes and written content.</li>
            <li>SRT for timed subtitles.</li>
            <li>VTT for web video players.</li>
          </ul>
          <p>Whether you&apos;re preparing interview notes, creating subtitles, or extracting quotes from a recording, AENural makes audio transcription easier.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/free-audio-to-text-converter-online">Convert Audio to Text Online <span aria-hidden="true">→</span></Link>
          </div>
          <p className={styles.note}>Need to transcribe a video? Export its soundtrack as an audio file first, then upload it to the audio to text converter.</p>
        </div>
      </div>
    </section>

    {/* (c) Free Online Video Tools for Everyday Editing */}
    <section className={styles.section} aria-labelledby="home-video-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <span className={styles.eyebrow}>03 / Video &amp; Image Tools</span>
          <h2 id="home-video-heading">Free Online Video Tools for Everyday Editing</h2>
          <p>Prepare videos for different platforms, reduce file sizes, and adjust footage before sharing or editing.</p>
        </header>
        <div className={styles.bentoGrid}>
          {videoTools.map((tool, index) => (
            <article key={tool.href} className={`${styles.toolCard} ${index < 2 ? styles.bentoWide : styles.bentoStandard}`}>
              <div className={styles.cardTop}>
                <span className={`${styles.cardIcon} ${styles[tool.tone]}`} aria-hidden="true">
                  <Icon name={tool.icon} size={20} />
                </span>
                <span className={styles.cardTag}>{tool.tag}</span>
              </div>
              <h3>{tool.title}</h3>
              {tool.paragraphs.map((paragraph, pIndex) => <p key={pIndex}>{paragraph}</p>)}
              <Link className={styles.cardLink} href={tool.href}>{tool.button} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* (d) Source Window: Your Premiere Pro Editing Assistant */}
    <section className={`${styles.section} ${styles.darkStudio}`} aria-labelledby="home-assistant-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <span className={styles.darkEyebrow}>04 / Premiere Pro Extension · Windows</span>
          <h2 id="home-assistant-heading">Source Window: Your Premiere Pro Editing Assistant</h2>
          <p>Spend less time handling repetitive editing tasks and more time working on your timeline.</p>
          <p>Source Window brings three practical tools into your Adobe Premiere Pro workspace on Windows.</p>
        </header>
        <div className={styles.featureGrid}>
          {assistantFeatures.map(feature => (
            <article key={feature.title} className={styles.darkFeatureCard}>
              <div className={styles.darkCardTop}>
                <span className={styles.darkFeatureBadge}>{feature.badge}</span>
                <span className={styles.darkCardIcon} aria-hidden="true">
                  <Icon name={feature.icon} size={19} />
                </span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
        <p className={styles.darkCenterNote}>Source Window is free for Windows and supports Premiere Pro 14.0 or later. A free AENural account is required.</p>
        <div className={`${styles.actions} ${styles.centerActions}`}>
          <Link className={styles.primary} href="/source-window">Download Source Window for Windows <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>

    {/* (e) Find the Right Free Tool for Your Next Edit */}
    <section className={styles.section} aria-labelledby="home-right-tool-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <span className={styles.eyebrow}>05 / Quick Fixes</span>
          <h2 id="home-right-tool-heading">Find the Right Free Tool for Your Next Edit</h2>
        </header>
        <div className={styles.quoteGrid}>
          {quoteCards.map(card => (
            <article key={card.href} className={styles.quoteCard}>
              <div className={styles.quoteMeta}>
                <span className={styles.cardTag}>{card.tag}</span>
                <span className={styles.quoteMark} aria-hidden="true">“</span>
              </div>
              <p className={styles.quote}>{card.quote}</p>
              <p className={styles.quoteText}>{card.text}</p>
              <Link className={styles.cardLink} href={card.href}>{card.button} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* (f) How to Use AENural's Free Online Tools */}
    <section className={`${styles.section} ${styles.tintedSection}`} aria-labelledby="home-how-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <span className={styles.eyebrow}>06 / Workflow</span>
          <h2 id="home-how-heading">How to Use AENural&apos;s Free Online Tools</h2>
          <p>Getting started is simple.</p>
        </header>
        <ol className={styles.steps}>
          {howSteps.map(step => (
            <li key={step.title} className={styles.stepCard}>
              <div className={styles.stepTop}>
                <span className={styles.stepNumber} aria-hidden="true">{step.num}</span>
                <span className={styles.stepIcon} aria-hidden="true"><Icon name={step.icon} size={18} /></span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* Free online tools for everyday editing */}
    <section className={styles.section} aria-labelledby="home-guides-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <span className={styles.eyebrow}>07 / Editing Guides</span>
          <h2 id="home-guides-heading">Practical Guides for Video Editors and Content Creators</h2>
          <p>Learn how to solve common editing problems with straightforward tutorials and practical workflows.</p>
        </header>
        <div className={styles.guideGrid}>
          {guides.map(guide => (
            <Link key={guide.href} href={guide.href} className={styles.guideCard}>
              <span className={styles.cardTag}>{guide.tag}</span>
              <h3>{guide.title}</h3>
              <p>{guide.text}</p>
              <span className={styles.cardLink}>Read guide <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
        <div className={`${styles.actions} ${styles.centerActions}`}>
          <Link className={styles.primary} href="/blog">Explore All Editing Guides <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>

    {/* (h) Frequently Asked Questions */}
    <section className={`${styles.section} ${styles.tintedSection} ${styles.faq}`} id="faq" aria-labelledby="home-faq-heading">
      <div className={`${styles.wrap} ${styles.faqLayout}`}>
        <header className={styles.faqHead}>
          <span className={styles.eyebrow}>08 / FAQ</span>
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

    {/* (i) Find the Right Tool for Your Next Edit — final CTA */}
    <section className={styles.finalCta} aria-labelledby="home-final-heading">
      <div className={styles.finalCtaInner}>
        <span className={styles.darkEyebrow}>Source Window &amp; Free Tools</span>
        <h2 id="home-final-heading">Find the Right Tool for Your Next Edit</h2>
        <p>Spend less time fixing files and handling repetitive editing tasks.</p>
        <p>Download Source Window for Premiere Pro or explore AENural&apos;s free online subtitle, audio transcription, and video editing tools.</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/source-window">Download Source Window <span aria-hidden="true">→</span></Link>
          <Link className={styles.finalSecondary} href="/tools">Explore All Free Tools <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  </div>;
}
