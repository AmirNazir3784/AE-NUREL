import Link from "@/components/site/page-link";
import styles from "./lower-homepage.module.css";

// (c) Free Online Video Tools for Everyday Editing — the five sub-tools.
const videoTools: { title: string; paragraphs: string[]; button: string; href: string }[] = [
  { title: "Online Video Compressor", paragraphs: ["Reduce video file sizes to make footage easier to share, upload, and review. Choose a target size and check the resulting video to make sure important details remain clear."], button: "Compress Video Online", href: "/video-compressor" },
  { title: "Online Video Cropper", paragraphs: ["Crop landscape footage into vertical formats for social media, focus on a speaker, or adjust the framing for your next project.", "Preview the crop before downloading the result."], button: "Crop Video Online", href: "/video-cropper" },
  { title: "Free Green Screen Remover", paragraphs: ["Replace a green screen background and prepare footage for a different visual setting. Refine the edges around your subject and review the result before using it in your project."], button: "Remove Green Screen", href: "/free-green-screen-remover" },
  { title: "AI Eye Contact Tool", paragraphs: ["Improve eye contact in presenter videos and talking-head recordings with AENural's AI Eye Contact tool."], button: "Try AI Eye Contact", href: "/tools/ai-eye-contact" },
  { title: "Image Compressor", paragraphs: ["Need a smaller thumbnail or image? Compress images to a target file size, including 20 KB, and check that text and important details remain readable."], button: "Compress Image to 20 KB", href: "/tools/compress-image-to-20kb" },
];

// (d) Source Window: Your Premiere Pro Editing Assistant — the three features.
const assistantFeatures: { title: string; text: string }[] = [
  { title: "Generate Captions from Recorded Dialogue", text: "Use on-device speech recognition to generate captions from recorded dialogue. Review the recognized text and prepare captions for your editing workflow." },
  { title: "Remove Silent Gaps from Recordings", text: "Find and remove sections where nobody is speaking to tighten interviews, talking-head recordings, and other dialogue-heavy footage." },
  { title: "Convert MKV to MP4 Without Re-Encoding", text: "Convert OBS recordings from MKV to MP4 without re-encoding the footage, making it easier to continue working in your editing project." },
];

// (e) Find the Right Free Tool for Your Next Edit — the four quoted problems.
const quoteCards: { quote: string; text: string; button: string; href: string }[] = [
  { quote: '"The subtitles appear two seconds late."', text: "Use the SRT Timing Adjuster to move subtitle timestamps earlier or later. Check a line near the end of the video to confirm that the timing remains consistent.", button: "Fix Subtitle Timing", href: "/srt-timing-adjuster" },
  { quote: '"We need captions for the chorus."', text: "Use Lyrics to Captions to draft timed lines for a song. Review repeated verses against the recording before exporting.", button: "Try Lyrics to Captions", href: "/tools/lyrics-to-captions" },
  { quote: '"The thumbnail must be under 20 KB."', text: "Use the Image Compressor to reduce the image to your target file size while keeping important text and visual details clear.", button: "Compress Image to 20 KB", href: "/tools/compress-image-to-20kb" },
  { quote: '"Our web player needs VTT subtitles."', text: "Convert your SRT subtitle file into VTT format for web video players. Need the reverse conversion? Use the VTT to SRT converter.", button: "Convert SRT to VTT", href: "/srt-to-vtt" },
];

// (f) How to Use AENural's Free Online Tools — the three steps.
const howSteps: { title: string; text: string }[] = [
  { title: "Choose a tool", text: "Find the video, audio, subtitle, or image tool that matches your editing task." },
  { title: "Upload your file and make changes", text: "Add your file, adjust the available settings, and preview the result where supported." },
  { title: "Download your result", text: "Save the processed file and check it in your preferred video editor or media player." },
];

// (g) Practical Guides — no individual URLs were given, so these are plain cards.
const guides: { title: string; text: string }[] = [
  { title: "SRT vs VTT: Which Subtitle Format Should You Use?", text: "Understand the differences between subtitle formats and choose the right one for your project." },
  { title: "How to Fix Subtitles That Are Out of Sync", text: "Learn how to correct subtitle timing without rewriting the dialogue." },
  { title: "How to Convert Audio to Text Online for Free", text: "Turn audio recordings into searchable text and timed subtitle files." },
];

// (h) Frequently Asked Questions — nine questions, exact wording.
const faqs: [string, string[]][] = [
  ["Is AENural free to use?", ["Yes. AENural's online tools are free to use without payment. You can edit subtitles without signing in. Source Window is also free but requires a free AENural account."]],
  ["What is Source Window for Premiere Pro?", ["Source Window is a Windows extension for Adobe Premiere Pro that provides AI dialogue captioning, silence removal, and MKV-to-MP4 conversion without re-encoding."]],
  ["Can I use Source Window on Mac?", ["Source Window is currently available for Windows and supports Adobe Premiere Pro 14.0 or later."]],
  ["Can I use AENural as a video to text converter?", ["You can transcribe the audio from a video using AENural's Audio to Text Converter. First, export the video's soundtrack as an MP3, WAV, or M4A file. Upload that audio file to generate a transcript in TXT, SRT, or VTT format.", "For direct dialogue captioning inside Premiere Pro, use Source Window."]],
  ["Does AENural have an online subtitle editor?", ["Yes. The online subtitle editor supports SRT and VTT files. You can edit subtitle text, adjust timing, and work with subtitle files without manually rewriting the entire transcript."]],
  ["Can I convert SRT to VTT online?", ["Yes. Use the SRT to VTT converter to change your subtitle file into a format commonly used by web video players. You can also convert VTT files back to SRT."]],
  ["What audio formats does the Audio to Text Converter support?", ["The audio transcription workflow supports MP3, WAV, and M4A recordings. You can choose the spoken language and export your transcript as TXT, SRT, or VTT."]],
  ["Can I generate captions in Adobe Premiere Pro?", ["Yes. Source Window provides AI-powered dialogue captioning inside Adobe Premiere Pro on Windows. Speech recognition runs on your computer."]],
  ["Do I need to install software to use AENural's online tools?", ["No. The online tools work through your browser. Source Window is a separate Windows extension for Adobe Premiere Pro."]],
];

export function LowerHomepage() {
  return <div className={styles.lower} data-home-refinement>
    {/* (a) Free Online Subtitle Editor and SRT Tools */}
    <section className={`${styles.section} ${styles.proseSection}`} aria-labelledby="home-subtitle-heading">
      <div className={styles.wrap}>
        <h2 id="home-subtitle-heading">Free Online Subtitle Editor and SRT Tools</h2>
        <p>Fix subtitle timing, edit dialogue, and prepare subtitle files without retyping everything.</p>
        <p>Use the online subtitle editor to open SRT or VTT files, correct spelling, rewrite dialogue, and adjust when subtitles appear. If an entire subtitle track is out of sync, shift all its timestamps together.</p>
        <p>Working with longer projects? Split a large SRT file into smaller sections or merge separate subtitle files into one.</p>
        <p>With AENural&apos;s subtitle tools, you can:</p>
        <ul className={styles.checkList}>
          <li>Edit SRT and VTT subtitle files.</li>
          <li>Adjust subtitle timing.</li>
          <li>Fix subtitles that appear too early or too late.</li>
          <li>Merge multiple SRT files.</li>
          <li>Split long subtitle files.</li>
          <li>Convert SRT to VTT and VTT to SRT.</li>
        </ul>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/tools/srt-editor">Open Online Subtitle Editor <span aria-hidden="true">→</span></Link>
          <Link className={styles.secondary} href="/tools/subtitle-tools">Explore All Subtitle Tools <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>

    {/* (b) Free Audio to Text Converter for MP3, WAV and M4A */}
    <section className={`${styles.section} ${styles.proseSection} ${styles.tintedSection}`} aria-labelledby="home-audio-heading">
      <div className={styles.wrap}>
        <h2 id="home-audio-heading">Free Audio to Text Converter for MP3, WAV and M4A</h2>
        <p>Turn interviews, voice recordings, and other audio files into editable text.</p>
        <p>Upload an MP3, WAV, or M4A recording to the free audio to text converter and choose the spoken language. Review the generated transcript while listening to the recording, especially when checking names, numbers, and technical terms.</p>
        <p>Download your transcript in the format that fits your workflow:</p>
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
    </section>

    {/* (c) Free Online Video Tools for Everyday Editing */}
    <section className={styles.section} aria-labelledby="home-video-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <h2 id="home-video-heading">Free Online Video Tools for Everyday Editing</h2>
          <p>Prepare videos for different platforms, reduce file sizes, and adjust footage before sharing or editing.</p>
        </header>
        <div className={styles.toolGrid}>
          {videoTools.map(tool => (
            <article key={tool.href} className={styles.toolCard}>
              <h3>{tool.title}</h3>
              {tool.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              <Link className={styles.cardLink} href={tool.href}>{tool.button} <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* (d) Source Window: Your Premiere Pro Editing Assistant */}
    <section className={`${styles.section} ${styles.tintedSection}`} aria-labelledby="home-assistant-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <h2 id="home-assistant-heading">Source Window: Your Premiere Pro Editing Assistant</h2>
          <p>Spend less time handling repetitive editing tasks and more time working on your timeline.</p>
          <p>Source Window brings three practical tools into your Adobe Premiere Pro workspace on Windows.</p>
        </header>
        <div className={styles.featureGrid}>
          {assistantFeatures.map(feature => (
            <article key={feature.title} className={styles.featureCard}>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
        <p className={styles.centerNote}>Source Window is free for Windows and supports Premiere Pro 14.0 or later. A free AENural account is required.</p>
        <div className={`${styles.actions} ${styles.centerActions}`}>
          <Link className={styles.primary} href="/source-window">Download Source Window for Windows <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>

    {/* (e) Find the Right Free Tool for Your Next Edit */}
    <section className={styles.section} aria-labelledby="home-right-tool-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <h2 id="home-right-tool-heading">Find the Right Free Tool for Your Next Edit</h2>
        </header>
        <div className={styles.quoteGrid}>
          {quoteCards.map(card => (
            <article key={card.href} className={styles.quoteCard}>
              <p className={styles.quote}>{card.quote}</p>
              <p>{card.text}</p>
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
          <h2 id="home-how-heading">How to Use AENural&apos;s Free Online Tools</h2>
          <p>Getting started is simple.</p>
        </header>
        <ol className={styles.steps}>
          {howSteps.map((step, index) => (
            <li key={step.title} className={styles.stepCard}>
              <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* (g) Practical Guides for Video Editors and Content Creators */}
    <section className={styles.section} aria-labelledby="home-guides-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <h2 id="home-guides-heading">Practical Guides for Video Editors and Content Creators</h2>
          <p>Learn how to solve common editing problems with straightforward tutorials and practical workflows.</p>
        </header>
        <div className={styles.guideGrid}>
          {guides.map(guide => (
            <article key={guide.title} className={styles.guideCard}>
              <h3>{guide.title}</h3>
              <p>{guide.text}</p>
            </article>
          ))}
        </div>
        <div className={`${styles.actions} ${styles.centerActions}`}>
          <Link className={styles.primary} href="/blog">Explore All Editing Guides <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>

    {/* (h) Frequently Asked Questions */}
    <section className={`${styles.section} ${styles.faq}`} id="faq" aria-labelledby="home-faq-heading">
      <div className={styles.wrap}>
        <header className={styles.centerHead}>
          <h2 id="home-faq-heading">Frequently Asked Questions</h2>
        </header>
        <div className={styles.faqList}>
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<span aria-hidden="true">+</span></summary>
              {answer.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </details>
          ))}
        </div>
      </div>
    </section>

    {/* (i) Find the Right Tool for Your Next Edit — final CTA */}
    <section className={styles.finalCta} aria-labelledby="home-final-heading">
      <h2 id="home-final-heading">Find the Right Tool for Your Next Edit</h2>
      <p>Spend less time fixing files and handling repetitive editing tasks.</p>
      <p>Download Source Window for Premiere Pro or explore AENural&apos;s free online subtitle, audio transcription, and video editing tools.</p>
      <div className={styles.actions}>
        <Link className={styles.primary} href="/source-window">Download Source Window <span aria-hidden="true">→</span></Link>
        <Link className={styles.secondary} href="/tools">Explore All Free Tools <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  </div>;
}
