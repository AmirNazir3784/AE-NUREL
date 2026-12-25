"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { JsonLd } from "@/components/site/json-ld";
import { faqJsonLd, type FaqItem } from "@/lib/structured-data";
import styles from "./page.module.css";

// The FAQ questions, word for word from the supplied content. The same
// list renders the visible accordion and the FAQPage structured data.
const faqItems: readonly FaqItem[] = [
  { q: "Can I edit an SRT file without installing software?", a: "Yes. AENural runs in the browser, so you can correct cues and download a copy without installing software or creating an account. This subtitle editor tool is an online subtitle editor and subtitle editor online workspace: use the SRT editor online to edit SRT file cues, or edit subtitles online when you are learning how to edit SRT files. The SRT editor keeps text and timing together while you edit SRT entries." },
  { q: "Can I edit VTT files too?", a: "Yes. AENural lists both SRT and VTT as supported formats. Keep the output format appropriate for the player or platform where you will use the captions." },
  { q: "Can I create a subtitle file from scratch?", a: "Yes. Choose the start-from-scratch option, then add subtitle text and timing in the empty file. Review the exported cues before pairing the file with your video." },
  { q: "Does the editor translate subtitles or generate captions from audio?", a: "Those features are not listed on AENural's current SRT editor page. The tool focuses on editing existing SRT or VTT text and timing, with an option to start a file from scratch." },
  { q: "Are my changes saved automatically?", a: "No. AENural says editor changes are held in memory during the session and cleared when you close or refresh the page. Download the edited file before leaving." },
  { q: "Can I edit an SRT file in Notepad or VLC?", a: "Notepad or TextEdit can open an SRT because it is plain text, but preserve its cue numbers, timestamps, and blank-line separators. VLC is a media player for displaying subtitles, not a dedicated subtitle-file editor." },
  { q: "Does editing an SRT file burn captions into the video?", a: "No. An SRT file stores subtitle text and timing separately from the video. A player displays SRT beside the video; hardcoding requires a video export that embeds the captions." },
  { q: "What is an SRT file?", a: "An SRT caption file is a plain-text caption file that stores numbered subtitle cues, each with a start time, an end time, and the words to display. A short SRT format example is a cue number, a time range such as 00:00:01,000 --> 00:00:03,000, the subtitle text, and then a blank line before the next cue." },
  { q: "How do I open an SRT file and use it with a video?", a: "You can open SRT file contents here in the browser to check the cues before playback. Knowing how to use a srt file with a video is simple: keep the subtitle file beside the video or upload it to the player or platform, then confirm the first and last lines appear at the right moments." },
  { q: "How to make a srt file from scratch?", a: "Choose the start-from-scratch option when you want to create SRT file cues yourself instead of editing an existing track. Add each line with its timing, review the order, and download the result; the same steps let you create a srt file for a short clip or create subtitle file tracks for a longer video." },
  { q: "Is this also a caption editor?", a: "Yes, in the sense that you can edit captions cue by cue: fix wording, split a long line, or correct a timestamp. That caption editing work happens on the subtitle text and timing, not on the video picture itself." },
  { q: "What subtitle editing jobs can I do here?", a: "Common subtitle editing jobs include fixing typos, repairing line breaks, and retiming a cue that appears too early. SRT editing is easiest when you work through the cues in order, and editing srt files in the browser means you can download a corrected copy without installing desktop software." },
  { q: "Which subtitle tools do I need for small fixes?", a: "For a small correction you usually need only one of the subtitle tools on this page: load the track, change the line, and export it again. Whether you think of it as a subtitles editor for a quick subtitles edit, or you simply want to edit subtitle online before publishing, keep an untouched copy of the original so you can compare the result. The same subtitle edit online workflow works for a single mistyped word or a whole scene of dialogue." },
  { q: "What are SRT files, and what is SRT format?", a: "If you are asking what is srt file structure or what is srt format in practice: an srt file is plain text with numbered cues, a start and end time for each cue, the subtitle words, and a blank line between cues. A vtt file is the WebVTT version used by many web players. In this editor you can correct the wording or timing in either file, then download a clean copy for your player or editor." },
];

function Icon({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className ?? styles.icon} style={style} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  );
}

// Content sections below the SRT editor tool. The page hero (H1) and the
// working editor stay above this block. The reveal animation mirrors the
// supplied design: elements stay visible without JavaScript, and the
// jsReady class is added only when this effect runs.
export function SrtContent() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.classList.add(styles.jsReady);
    const items = Array.from(root.querySelectorAll(`.${styles.reveal}`));
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add(styles.visible));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return (
    <div id="aenural-srt-content" ref={ref} className={styles.content}>
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", overflow: "hidden" }}>
        <symbol id="srt-i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></symbol>
        <symbol id="srt-i-upload" viewBox="0 0 24 24"><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></symbol>
        <symbol id="srt-i-list" viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></symbol>
        <symbol id="srt-i-edit" viewBox="0 0 24 24"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /><path d="M13 20h7" /></symbol>
        <symbol id="srt-i-download" viewBox="0 0 24 24"><path d="M12 4v12m-5-5 5 5 5-5" /><path d="M4 19h16" /></symbol>
        <symbol id="srt-i-file" viewBox="0 0 24 24"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" /><path d="M13 3v7h7M8 14h8M8 17h6" /></symbol>
        <symbol id="srt-i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></symbol>
        <symbol id="srt-i-undo" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-2" /></symbol>
        <symbol id="srt-i-search" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></symbol>
        <symbol id="srt-i-check" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></symbol>
        <symbol id="srt-i-check-circle" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></symbol>
        <symbol id="srt-i-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></symbol>
        <symbol id="srt-i-alert" viewBox="0 0 24 24"><path d="m10.3 4.5-8 14A1.7 1.7 0 0 0 3.8 21h16.4a1.7 1.7 0 0 0 1.5-2.5l-8-14a1.9 1.9 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></symbol>
        <symbol id="srt-i-code" viewBox="0 0 24 24"><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2-11-4 14" /></symbol>
        <symbol id="srt-i-type" viewBox="0 0 24 24"><path d="M4 7V4h16v3M12 4v16m-4 0h8" /></symbol>
        <symbol id="srt-i-file-plus" viewBox="0 0 24 24"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" /><path d="M13 3v7h7M12 13v5m-2.5-2.5h5" /></symbol>
        <symbol id="srt-i-wave" viewBox="0 0 24 24"><path d="M2 12h2l2-7 4 14 4-14 4 14 2-7h2" /></symbol>
        <symbol id="srt-i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></symbol>
        <symbol id="srt-i-monitor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></symbol>
        <symbol id="srt-i-lock" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" /></symbol>
        <symbol id="srt-i-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.6 2.6 0 1 1 4.5 1.8c-1.2 1.1-2 1.4-2 3m0 3h.01" /></symbol>
        <symbol id="srt-i-encoding" viewBox="0 0 24 24"><path d="M4 5h16M4 12h16M4 19h16M8 3v4m8-4v4M8 10v4m8-4v4M8 17v4m8-4v4" /></symbol>
      </svg>

      {/* Intro — Faisal's idea image (Dec 11, 2026): light two-column
          section replacing the solid blue band. Kicker, heading and feature
          cards from the idea image; the two paragraphs are the original
          text, kept word for word. */}
      <section className={`${styles.section} ${styles.intro}`}>
        <div className={`${styles.container} ${styles.introGrid} ${styles.reveal}`}>
          <div className={styles.introCopy}>
            <span className={styles.introKicker}>✦ About the tool</span>
            <h2>Correct subtitle wording and timestamps</h2>
            <p>Use our SRT editor online to correct subtitle wording and individual timestamps in an existing SRT or VTT file. AENural’s free SRT editor tool also lets you start a subtitle file from scratch, undo or redo changes, and find and replace repeated text.</p>
            <p>To edit now, open the editor, choose an SRT or VTT file in the upload area, make the corrections, then download the edited file before leaving the page.</p>
          </div>
          <div className={styles.introCards}>
            <article className={styles.introCard}>
              <span className={styles.introCardIcon}><Icon id="srt-i-edit" className={styles.icon} /></span>
              <div>
                <h3>Wording &amp; Timestamps</h3>
                <p>Correct subtitle wording and individual timestamps in an existing SRT or VTT file.</p>
              </div>
            </article>
            <article className={styles.introCard}>
              <span className={styles.introCardIcon}><Icon id="srt-i-undo" className={styles.icon} /></span>
              <div>
                <h3>Undo, Redo &amp; Find/Replace</h3>
                <p>Start a subtitle file from scratch, undo or redo changes, and find and replace repeated text.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 01: How to edit an SRT file online */}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="srt-how-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>01</span> Editing workflow</div>
            <h2 id="srt-how-title">How to edit an SRT file online</h2>
          </header>

          <div className={`${styles.workflow} ${styles.reveal}`}>
            <article className={styles.step}>
              <div className={styles.stepTop}><span className={styles.stepIcon}><Icon id="srt-i-upload" className={`${styles.icon} ${styles.iconLg}`} /></span><span className={styles.stepNum}>STEP 01</span></div>
              <h3>Upload a file</h3>
              <p>Choose an existing <code>.srt</code> or <code>.vtt</code> subtitle file.</p>
            </article>
            <article className={styles.step}>
              <div className={styles.stepTop}><span className={styles.stepIcon}><Icon id="srt-i-list" className={`${styles.icon} ${styles.iconLg}`} /></span><span className={styles.stepNum}>STEP 02</span></div>
              <h3>Select a cue</h3>
              <p>Find the subtitle line that needs a wording or timing correction.</p>
            </article>
            <article className={styles.step}>
              <div className={styles.stepTop}><span className={styles.stepIcon}><Icon id="srt-i-edit" className={`${styles.icon} ${styles.iconLg}`} /></span><span className={styles.stepNum}>STEP 03</span></div>
              <h3>Make the edit</h3>
              <p>Change the text or that cue&apos;s start and end time.</p>
            </article>
            <article className={styles.step}>
              <div className={styles.stepTop}><span className={styles.stepIcon}><Icon id="srt-i-download" className={`${styles.icon} ${styles.iconLg}`} /></span><span className={styles.stepNum}>STEP 04</span></div>
              <h3>Review and download</h3>
              <p>Use undo or redo, apply find and replace for repeated terms, then save the corrected file to your device.</p>
            </article>
          </div>

          <div className={`${styles.editorPreview} ${styles.reveal} ${styles.delay1}`} aria-label="Illustrative subtitle editor interface">
            <div className={styles.editorPreviewBar}>
              <div className={styles.windowDots} aria-hidden="true"><i></i><i></i><i></i></div>
              <span className={`${styles.pill} ${styles.pillAccent}`}>Illustrative editor view</span>
            </div>
            <div className={styles.editorPreviewBody}>
              <div className={styles.editorPreviewRows}>
                <div className={styles.previewRow}><span className={styles.previewRowIndex}>12</span><span className={styles.previewRowTime}>00:00:16,200 → 00:00:18,500</span><span className={styles.previewRowText}>The next scene starts here.</span></div>
                <div className={styles.previewRow}><span className={styles.previewRowIndex}>13</span><span className={styles.previewRowTime}>00:00:18,700 → 00:00:20,100</span><span className={styles.previewRowText}>Check the timing against the audio.</span><span className={styles.previewRowPill}>Editing cue...</span></div>
                <div className={styles.previewRow}><span className={styles.previewRowIndex}>14</span><span className={styles.previewRowTime}>00:00:20,300 → 00:00:22,000</span><span className={styles.previewRowText}>Then download your corrected file.</span></div>
              </div>
              <aside className={styles.editorPreviewSide}>
                <div className={styles.previewFile}><Icon id="srt-i-file" /><span>subtitles.srt</span></div>
                <div className={styles.previewActions}><span>Undo</span><span>Redo</span><span>Find &amp; replace</span></div>
                <span className={styles.previewStatus}>Ready to review</span>
              </aside>
            </div>
          </div>

          <div className={`${styles.note} ${styles.reveal} ${styles.delay2}`} style={{ marginTop: 22 }}>
            <Icon id="srt-i-info" />
            <span>After exporting, play the file with its video once to confirm each correction appears at the intended moment.</span>
          </div>
        </div>
      </section>

      {/* 02: Capabilities */}
      <section className={styles.section} aria-labelledby="srt-capabilities-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>02</span> Tool capabilities</div>
            <h2 id="srt-capabilities-title">What the SRT editor online can do</h2>
            <p>Our SRT editor online is built for direct file corrections, not a complete video-production workflow. The table separates AENural&apos;s advertised functions from advanced competitor capabilities.</p>
          </header>

          <div className={`${styles.capabilityLayout} ${styles.reveal}`}>
            <div className={`${styles.panel} ${styles.capabilityMain}`}>
              <div className={styles.capabilityMainHead}>
                <h3>AENural support</h3>
                <span className={`${styles.pill} ${styles.pillAccent}`}><Icon id="srt-i-check-circle" className={`${styles.icon} ${styles.iconSm}`} /> Available</span>
              </div>
              <div className={styles.capabilityList}>
                <div className={styles.capabilityItem}><Icon id="srt-i-file" /><span>Open subtitle files · SRT and VTT</span><Icon id="srt-i-check" className={`${styles.icon} ${styles.capabilityItemCheck}`} /></div>
                <div className={styles.capabilityItem}><Icon id="srt-i-type" /><span>Edit text and individual timing</span><Icon id="srt-i-check" className={`${styles.icon} ${styles.capabilityItemCheck}`} /></div>
                <div className={styles.capabilityItem}><Icon id="srt-i-undo" /><span>Undo and redo</span><Icon id="srt-i-check" className={`${styles.icon} ${styles.capabilityItemCheck}`} /></div>
                <div className={styles.capabilityItem}><Icon id="srt-i-search" /><span>Find and replace</span><Icon id="srt-i-check" className={`${styles.icon} ${styles.capabilityItemCheck}`} /></div>
                <div className={styles.capabilityItem}><Icon id="srt-i-file-plus" /><span>Start from scratch</span><Icon id="srt-i-check" className={`${styles.icon} ${styles.capabilityItemCheck}`} /></div>
              </div>
            </div>
            <aside className={styles.capabilityLimit}>
              <div>
                <span className={styles.pill}>Advanced competitor capabilities</span>
                <h3>Not advertised on this page</h3>
                <p>These capabilities are not listed as AENural SRT Editor features.</p>
                <div className={styles.capabilityTags}>
                  <span>Video preview</span><span>Waveform</span><span>AI translation</span><span>Automatic transcription</span><span>Caption styling</span>
                </div>
              </div>
              <p className={styles.mutedLabel} style={{ margin: "20px 0 0" }}>Competitor capabilities are not promises about AENural.</p>
            </aside>
          </div>

          <div className={`${styles.copy} ${styles.capabilityAfter} ${styles.reveal}`}>
            <p>Use this tool when you already have captions and need to edit subtitles without installing software. Other editors may add video preview, waveform timing, split, merge, and delete controls, keyboard shortcuts, auto-saved drafts, CPS/CPL checks, multi-track editing, speaker labels, brand glossaries, AI transcription, translation, font size, color, background, caption positioning, animation styling, or exports such as ASS, STL, TXT, and CSV. These are competitor capabilities, not promises about AENural.</p>
          </div>
        </div>
      </section>

      {/* 03: SRT vs VTT */}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="srt-formats-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>03</span> Subtitle file formats</div>
            <h2 id="srt-formats-title">SRT and VTT: choose the right subtitle file</h2>
            <p>SRT and WebVTT both store timed text, but their structures differ. The <a href="https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml" target="_blank" rel="noopener noreferrer">Library of Congress SRT description</a> describes numbered caption blocks with start and end times, text, and blank-line separators. The <a href="https://www.w3.org/TR/webvtt1/" target="_blank" rel="noopener noreferrer">W3C WebVTT specification</a> defines a <code>WEBVTT</code> header, cue timing, and optional cue settings for browser text tracks.</p>
          </header>

          <div className={`${styles.formatGrid} ${styles.reveal}`}>
            <span className={`${styles.decoChip} ${styles.decoChipMono} ${styles.formatChipSrt}`} aria-hidden="true">.srt</span>
            <span className={`${styles.decoChip} ${styles.decoChipMono} ${styles.formatChipVtt}`} aria-hidden="true">.vtt</span>
            <article className={styles.codeCard}>
              <div className={styles.codeCardHead}><strong>SubRip Subtitle</strong><span>.srt</span></div>
              <div className={styles.codeCardBody} aria-label="Example SRT file syntax">
                <div className={styles.codeLine}><span className={styles.codeLineNo}>1</span><span className={styles.codeLineNumber}>1</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>2</span><span className={styles.codeLineTime}>00:00:02,500 --&gt; 00:00:04,000</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>3</span><span className={styles.codeLineText}>Hello there.</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>4</span><span>&nbsp;</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>5</span><span className={styles.codeLineNumber}>2</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>6</span><span className={styles.codeLineTime}>00:00:04,200 --&gt; 00:00:06,000</span></div>
              </div>
              <div className={styles.codeCardFoot}>Numbered caption blocks · Comma before milliseconds</div>
            </article>
            <article className={styles.codeCard}>
              <div className={styles.codeCardHead}><strong>Web Video Text Tracks</strong><span>.vtt</span></div>
              <div className={styles.codeCardBody} aria-label="Example WebVTT file syntax">
                <div className={styles.codeLine}><span className={styles.codeLineNo}>1</span><span className={styles.codeLineHeader}>WEBVTT</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>2</span><span>&nbsp;</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>3</span><span className={styles.codeLineTime}>00:00:02.500 --&gt; 00:00:04.000</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>4</span><span className={styles.codeLineText}>Hello there.</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>5</span><span>&nbsp;</span></div>
                <div className={styles.codeLine}><span className={styles.codeLineNo}>6</span><span className={styles.codeLineTime}>00:00:04.200 --&gt; 00:00:06.000</span></div>
              </div>
              <div className={styles.codeCardFoot}>WEBVTT header · Period before milliseconds</div>
            </article>
          </div>

          <div className={`${styles.tableWrap} ${styles.formatTable} ${styles.reveal}`}>
            <table className={styles.table}>
              <thead><tr><th>Detail</th><th>SRT</th><th>WebVTT</th></tr></thead>
              <tbody>
                <tr><td>Extension</td><td><code>.srt</code></td><td><code>.vtt</code></td></tr>
                <tr><td>Header</td><td>No required <code>WEBVTT</code> header</td><td>Starts with <code>WEBVTT</code></td></tr>
                <tr><td>Milliseconds</td><td>Comma: <code>00:00:02,500</code></td><td>Period: <code>00:00:02.500</code></td></tr>
                <tr><td>Cue numbers</td><td>Usually numbered in sequence</td><td>Cue identifiers are optional</td></tr>
                <tr><td>Typical use</td><td>Media players and video editors</td><td>HTML video and browser text tracks</td></tr>
              </tbody>
            </table>
          </div>

          <div className={`${styles.copy} ${styles.reveal}`}>
            <p>Choose the format requested by your platform. YouTube supports both SRT and VTT as basic caption formats, but does not recognize all styling markup in those files; see <a href="https://support.google.com/youtube/answer/2734698?hl=en" target="_blank" rel="noopener noreferrer">YouTube&apos;s supported caption formats</a>. See the <a href="https://aenural.com/blog/srt-vs-vtt-subtitle-formats">SRT vs VTT guide</a> for a closer format comparison.</p>
          </div>
          <div className={`${styles.sourceLinks} ${styles.reveal}`}>
            <a className={styles.inlineLink} href="https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml" target="_blank" rel="noopener noreferrer">Library of Congress SRT description <span aria-hidden="true">→</span></a>
            <a className={styles.inlineLink} href="https://www.w3.org/TR/webvtt1/" target="_blank" rel="noopener noreferrer">W3C WebVTT specification <span aria-hidden="true">→</span></a>
            <a className={styles.inlineLink} href="https://support.google.com/youtube/answer/2734698?hl=en" target="_blank" rel="noopener noreferrer">YouTube caption formats <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      {/* 04: Timing and readability */}
      <section className={styles.section} aria-labelledby="srt-timing-title">
        <div className={`${styles.container} ${styles.timingLayout}`}>
          <div className={`${styles.timingCopy} ${styles.reveal}`}>
            <div className={styles.sectionHead}>
              <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>04</span> Timing &amp; readability</div>
              <h2 id="srt-timing-title">Check subtitle timing and readability</h2>
            </div>
            <div className={styles.copy}>
              <p>SRT timestamps control when a caption appears and disappears. Compare each cue with the spoken audio, because a correct sentence can still be hard to follow if it appears too early, too late, or for too little time.</p>
              <p>Estimate reading speed by dividing visible characters, including spaces, by the number of seconds on screen. For example, 40 characters shown for 2 seconds equal 20 characters per second (CPS).</p>
              <p>Netflix&apos;s US English timed-text guide specifies up to 20 CPS for adult programs and 17 CPS for children&apos;s programs. It also recommends 42 characters per line and no more than two lines in many cases. These are Netflix delivery guidelines, not universal rules for every platform; follow the receiving service&apos;s own specification when available. If the entire track has one constant delay, use AENural&apos;s <a href="https://aenural.com/srt-timing-adjuster">SRT Timing Adjuster</a> instead of changing each cue separately.</p>
            </div>
            <a className={styles.timingCta} href="https://aenural.com/srt-timing-adjuster">Explore the SRT Timing Adjuster <Icon id="srt-i-arrow" className={`${styles.icon} ${styles.iconSm}`} /></a>
          </div>

          <aside className={`${styles.panel} ${styles.timingVisual} ${styles.reveal} ${styles.delay1}`} aria-label="Illustration of subtitle timing and characters per second">
            <span className={`${styles.decoChip} ${styles.timingChipCps}`} aria-hidden="true"><Icon id="srt-i-clock" />20 CPS</span>
            <span className={`${styles.decoChip} ${styles.timingChipCue}`} aria-hidden="true"><Icon id="srt-i-wave" />Cue 01:24</span>
            <div className={styles.visualHead}><strong>Subtitle timing example</strong><span className={`${styles.pill} ${styles.pillAccent}`}>Example cue</span></div>
            <div className={styles.ruler}><span>00:00:02</span><span>00:00:03</span><span>00:00:04</span></div>
            <div className={styles.track}><span className={styles.trackCue}></span><span className={styles.playhead}></span></div>
            <div className={styles.trackCaption}><span>Caption appears</span><span>Caption disappears</span></div>
            <div className={styles.cpsEquation}>
              <div><strong>40</strong><span>Characters</span></div>
              <div className={styles.cpsOperator}>÷</div>
              <div><strong>2s</strong><span>Duration</span></div>
              <div className={styles.cpsOperator}>=</div>
              <div className={styles.cpsResult}><strong>20</strong><span>Characters / second</span></div>
            </div>
            <div className={styles.guideline}>
              <div className={styles.visualHead} style={{ marginBottom: 8 }}><strong>Netflix US English guidance</strong><span className={styles.mutedLabel}>CPS</span></div>
              <div className={styles.guidelineRow}><span>Children&apos;s programs</span><strong>17 CPS</strong></div>
              <div className={`${styles.guidelineBar} ${styles.guidelineBar17}`}><span></span></div>
              <div className={styles.guidelineRow}><span>Adult programs</span><strong>20 CPS</strong></div>
              <div className={`${styles.guidelineBar} ${styles.guidelineBar20}`}><span></span></div>
            </div>
            <p className={styles.timingFoot}>Netflix delivery guidelines, not universal subtitle rules. Follow the receiving platform&apos;s own specification.</p>
          </aside>
        </div>
      </section>

      {/* 05: Common problems */}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="srt-problems-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>05</span> Troubleshooting</div>
            <h2 id="srt-problems-title">Fix common SRT file problems</h2>
            <p>SRT is plain text, but its cue structure must remain readable to the receiving player. Check these common issues before sharing the file.</p>
          </header>

          <div className={`${styles.diagnosticWrap} ${styles.reveal}`}>
            <span className={`${styles.decoChip} ${styles.decoChipMono} ${styles.diagnosticChip}`} aria-hidden="true">.srt</span>
            <div className={styles.diagnostic}>
              <div className={styles.diagnosticTop}><strong>Common file checks</strong><span className={styles.pill}>5 things to review</span></div>
              <div className={styles.diagnosticBody}>
                <div className={styles.issueList} aria-label="Common SRT issues">
                  <div className={styles.issue}><Icon id="srt-i-file" />File will not open</div>
                  <div className={`${styles.issue} ${styles.issueActive}`}><Icon id="srt-i-clock" />Timestamp error</div>
                  <div className={styles.issue}><Icon id="srt-i-list" />Cues run together</div>
                  <div className={styles.issue}><Icon id="srt-i-encoding" />Garbled characters</div>
                  <div className={styles.issue}><Icon id="srt-i-wave" />Overlapping or misplaced text</div>
                </div>
                <div className={styles.issueDetail}>
                  <h3>Timestamp format: SRT uses a comma before milliseconds</h3>
                  <div className={styles.issueExample}>
                    <div className={`${styles.issueExampleItem} ${styles.issueExampleBad}`}><small>Incorrect example</small><code>00:00:02.500 --&gt; 00:00:04.000</code></div>
                    <div className={`${styles.issueExampleItem} ${styles.issueExampleGood}`}><small>SRT timestamp pattern</small><code>00:00:02,500 --&gt; 00:00:04,000</code></div>
                  </div>
                  <p className={styles.mutedLabel} style={{ margin: "15px 0 0" }}>Illustrative format example. Check the complete file structure as well as individual timestamps.</p>
                </div>
              </div>
            </div>
          </div>

          <div className={`${styles.tableWrap} ${styles.diagnosticTable} ${styles.reveal}`}>
            <table className={styles.table}>
              <thead><tr><th>Problem</th><th>What to check or change</th></tr></thead>
              <tbody>
                <tr><td>File will not open</td><td>Confirm it is a real SRT file; renaming another format to <code>.srt</code> does not convert it.</td></tr>
                <tr><td>Timestamp error</td><td>Check the <code>HH:MM:SS,mmm --&gt; HH:MM:SS,mmm</code> pattern and comma before milliseconds.</td></tr>
                <tr><td>Cues run together</td><td>Add a blank line between subtitle blocks.</td></tr>
                <tr><td>Garbled characters</td><td>Save a UTF-8 copy when the destination requires UTF-8. YouTube requires plain UTF-8 for basic SRT and VTT captions.</td></tr>
                <tr><td>Overlapping or misplaced text</td><td>Compare the affected start and end times with the audio, then correct only the cues that are wrong.</td></tr>
              </tbody>
            </table>
          </div>
          <div className={`${styles.copy} ${styles.reveal}`} style={{ marginTop: 23 }}>
            <p>Changing a filename extension does not convert a file; its contents must still follow the SRT cue and timestamp structure. The <a href="https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml" target="_blank" rel="noopener noreferrer">Library of Congress format record</a> documents the SRT counter, timestamp, text, and blank-line structure. For a file that still fails, use AENural&apos;s invalid SRT repair guide to inspect its structure.</p>
          </div>
        </div>
      </section>

      {/* 06: File limits, privacy, unsaved changes */}
      <section className={styles.section} aria-labelledby="srt-privacy-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>06</span> File details &amp; privacy</div>
            <h2 id="srt-privacy-title">File limits, privacy, and unsaved changes</h2>
            <p>Check the upload panel before selecting a large file. AENural currently lists a 10 MB maximum file size and a 10,000-subtitle limit for this editor.</p>
          </header>

          <div className={`${styles.metrics} ${styles.reveal}`}>
            <div className={styles.metric}><strong>10 MB</strong><span>Maximum upload size</span></div>
            <div className={styles.metric}><strong>10,000</strong><span>Subtitle limit</span></div>
            <div className={styles.metric}><strong>Free</strong><span>No signup required</span></div>
          </div>

          <div className={`${styles.tableWrap} ${styles.reveal}`}>
            <table className={styles.table}>
              <thead><tr><th>Item</th><th>Current AENural information</th></tr></thead>
              <tbody>
                <tr><td>Supported formats</td><td>SRT and VTT</td></tr>
                <tr><td>Upload limit</td><td>10 MB and 10,000 subtitles</td></tr>
                <tr><td>Access</td><td>Free, no signup</td></tr>
                <tr><td>Edit storage</td><td>Changes remain in memory during the session</td></tr>
                <tr><td>Keep your work</td><td>Download the edited file before leaving</td></tr>
              </tbody>
            </table>
          </div>

          <div className={`${styles.privacyLayout} ${styles.reveal}`} style={{ marginTop: 24 }}>
            <div className={`${styles.panel} ${styles.session}`}>
              <h3>How your editing session works</h3>
              <div className={styles.sessionStep}><span className={styles.sessionStepNumber}>01</span><div><strong>Browser processing</strong><p>AENural’s free subtitle utilities process files in the browser and create downloads on your device.</p></div></div>
              <div className={styles.sessionStep}><span className={styles.sessionStepNumber}>02</span><div><strong>Temporary editing session</strong><p>Editor changes are held in memory during the session.</p></div></div>
              <div className={styles.sessionStep} style={{ paddingBottom: 0 }}><span className={styles.sessionStepNumber}>03</span><div><strong>Download your work</strong><p>Download the edited file before navigating away.</p></div></div>
            </div>
            <aside className={styles.unsaved}>
              <div>
                <span className={styles.unsavedIcon}><Icon id="srt-i-alert" className={`${styles.icon} ${styles.iconLg}`} /></span>
                <h3>Keep a copy before leaving</h3>
                <p>Its privacy information also says editor changes are cleared when the page is closed or refreshed, so do not rely on the open tab as a saved project. Download a copy before navigating away; a warning about unsaved edits cannot recover work after a browser crash.</p>
              </div>
              <div className={styles.unsavedFoot}><Icon id="srt-i-download" className={`${styles.icon} ${styles.iconSm}`} /> Download before closing or refreshing</div>
            </aside>
          </div>
        </div>
      </section>

      {/* 07: Online vs desktop */}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="srt-desktop-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.sectionHeadWide} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>07</span> Choosing an editor</div>
            <h2 id="srt-desktop-title">Online SRT editor vs desktop subtitle software</h2>
            <p>A browser editor is convenient for quick corrections to an existing file. Desktop software is more suitable when a project needs extensive format support, video playback, waveform work, frame-rate conversion, or specialist production controls.</p>
          </header>

          <div className={`${styles.tableWrap} ${styles.compareTable} ${styles.reveal}`}>
            <table className={styles.table}>
              <thead><tr><th>Need</th><th>AENural editor <span className={styles.compareHeadStar} aria-hidden="true">✦</span></th><th>Desktop Subtitle Edit</th></tr></thead>
              <tbody>
                <tr><td>SRT/VTT text and timing edits</td><td><span className={styles.badgeBlue}>✓ Yes</span></td><td><span className={styles.badgeGrey}>Yes</span></td></tr>
                <tr><td>Undo, redo, find and replace</td><td><span className={styles.badgeBlue}>✓ Available</span></td><td><span className={styles.badgeGrey}>Available</span></td></tr>
                <tr><td>Video and waveform workflow</td><td><span className={styles.badgeGrey}>Not advertised</span></td><td><span className={styles.badgeGrey}>Supported</span></td></tr>
                <tr><td>Large range of subtitle formats</td><td><span className={styles.badgeSoft}>SRT and VTT</span></td><td>300+ formats listed by its official site</td></tr>
                <tr><td>Frame-rate and advanced sync tools</td><td><span className={styles.badgeGrey}>Not advertised</span></td><td><span className={styles.badgeGrey}>Available</span></td></tr>
                <tr><td>Installation</td><td><span className={styles.badgeBlue}><Icon id="srt-i-download" className={`${styles.icon} ${styles.iconSm}`} /> Browser-based</span></td><td>Desktop version requires installation</td></tr>
              </tbody>
            </table>
          </div>

          <div className={`${styles.compareContext} ${styles.reveal}`}>
            <article className={`${styles.context} ${styles.contextTint}`}>
              <span className={styles.contextIcon}><Icon id="srt-i-globe" className={`${styles.icon} ${styles.iconLg}`} /></span>
              <div><h3>Browser-based editing</h3><p>Choose AENural for a direct SRT or VTT correction and a downloadable result.</p><span className={styles.contextPill}>Instant access</span></div>
            </article>
            <article className={styles.context}>
              <span className={styles.contextIcon}><Icon id="srt-i-monitor" className={`${styles.icon} ${styles.iconLg}`} /></span>
              <div><h3>Desktop production</h3><p>Choose desktop software for complex production work and advanced subtitle workflows.</p><span className={styles.contextPill}>Heavy workflows</span></div>
            </article>
          </div>
          <div className={`${styles.copy} ${styles.reveal}`} style={{ marginTop: 22 }}>
            <p>The official <a href="https://www.nikse.dk/subtitleedit" target="_blank" rel="noopener noreferrer">Subtitle Edit feature list</a> describes broader format conversion, synchronization, waveform, and translation features. Choose a desktop editor for complex production work; choose AENural for a direct SRT or VTT correction and a downloadable result.</p>
          </div>
        </div>
      </section>

      {/* 08: FAQs */}
      <section className={`${styles.section} ${styles.sectionBorder}`} aria-labelledby="srt-faq-title">
        <div className={`${styles.container} ${styles.faqLayout}`}>
          <aside className={`${styles.faqAside} ${styles.reveal}`}>
            <span className={styles.faqEyebrow}>08 / Help &amp; answers</span>
            <h2 id="srt-faq-title">Frequently asked questions</h2>
            <p>Find answers about editing SRT and VTT files, saving your changes, and working with subtitle formats.</p>
          </aside>

          <div className={`${styles.faqList} ${styles.reveal} ${styles.delay1}`}>
            {faqItems.map((item, index) => {
              const open = openFaq === index;
              return (
                <div className={`${styles.faqItem} ${open ? styles.faqItemOpen : ""}`} key={item.q}>
                  <button className={styles.faqQuestionButton} type="button" aria-expanded={open} aria-controls={`srt-editor-faq-panel-${index}`} onClick={() => setOpenFaq(open ? null : index)}>
                    <span className={styles.faqQuestion}>{item.q}</span>
                    <span className={styles.faqToggle} aria-hidden="true" />
                  </button>
                  <div className={`${styles.faqAnswerWrap} ${open ? styles.faqAnswerWrapOpen : ""}`} id={`srt-editor-faq-panel-${index}`} aria-hidden={!open} {...(!open ? { inert: true } : {})}>
                    <div className={styles.faqAnswerInner}>
                      <div className={styles.faqAnswer}><p>{item.a}</p></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <JsonLd data={faqJsonLd("/srt-editor-online", faqItems)} />
    </div>
  );
}
