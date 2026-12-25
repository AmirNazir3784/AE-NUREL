"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { JsonLd } from "@/components/site/json-ld";
import { faqJsonLd, type FaqItem } from "@/lib/structured-data";
import styles from "./page.module.css";

// The FAQ questions, word for word from the supplied content. The same
// list renders the visible accordion and the FAQPage structured data.
const faqItems: readonly FaqItem[] = [
  { q: "Can I shift by milliseconds?", a: "Yes. AENural accepts three decimal places, down to one millisecond. Use it to adjust SRT file timing when every cue is early or late by the same amount." },
  { q: "Positive or negative?", a: "Use positive when subtitles appear too early; use negative when they appear too late." },
  { q: "Why are subtitles correct at the start but wrong at the end?", a: "That suggests gradual drift, often linked to a different frame rate. Use synchronization or frame-rate correction, not another fixed shift." },
  { q: "How do I fix subtitle delay online?", a: "Compare a spoken line with its SRT timestamp, enter the difference, preview, and download the corrected file." },
  { q: "Can I resync subs that are all early or late by the same amount?", a: "Yes. That constant offset is exactly what this page fixes: enter one SRT time shift and every cue moves by the same amount. A single subtitle shift works when the gap stays steady from the first line to the last; if the gap keeps growing, use the Subtitle Sync Fixer instead." },
  { q: "Why does the file structure matter when I shift timings?", a: "The SubRip srt format sequence number timecode blank line pattern is what players read to know when each cue appears. Shifting the timecodes while keeping that structure intact means the downloaded srt file stays readable in the same players as the original." },
  { q: "Where does this fit among subtitle tools?", a: "Among subtitle tools, a timing adjuster is the quick fix for a track that is consistently ahead of or behind the dialogue. Correct the offset here first, then check individual lines in the editor if a few cues still feel wrong." },
  { q: "What is an SRT file, and how does it differ from a VTT file?", a: "If you are asking what is srt file structure, what are srt files used for, or what is srt format in practice: an srt file is plain text with numbered cues, start and end times, and the words to display. A vtt file does a similar job for web players and begins with WEBVTT. Here you shift every cue by the same offset, then download the corrected file and check it against the video." },
];

function Icon({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) {
  // The outline is set here as presentation attributes as well as in the
  // .icon CSS rule, so an icon can never render as a filled black shape
  // even if the stylesheet class is lost (Faisal's Dec 11 screenshot
  // showed the step icons as black discs — the old code without .icon).
  return (
    <svg className={className ?? styles.icon} style={style} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <use href={`#${id}`} />
    </svg>
  );
}

// Content sections below the SRT Timing Adjuster tool. The page hero (H1)
// and the working tool stay above this block. The reveal animation mirrors
// the supplied design: elements stay visible without JavaScript, and the
// jsReady class is added only when this effect runs.
// Design mapping (Faisal, Dec 10, 2026 — blue/white only): the design
// file's teal accent maps to the site blue, section 04 (dark in the design
// file) and the section 05 code panels (dark in the design file) are LIGHT
// here, and the cream warning strip is a light-blue tint. The section 04
// related-link box from the design file is dropped: the Subtitle Sync Fixer
// link already appears once in the section's own paragraph (one link per
// destination per section). The section 06 guides row keeps only the
// Invalid SRT guide link — the overlapping-subtitles link already appears
// once in the section's final paragraph.
// Dec 11, 2026 fixes (Faisal's local check): the five workflow step icons
// use the base .icon class too — with .stepIcon alone they rendered as
// huge black blobs (no size, no stroke). All cards are solid white with a
// light shadow on hover. The FAQ waveform mark ("M" icon) is removed.
// Dec 11, 2026 fix 3 (his screenshot vs the original image): the step
// icons are set as outlines on the <svg> itself too, so they can never
// render filled black again; step 02's mini has the blue waveform bars and
// step 03's mini has the blue time slider from his image; the note bar is
// light blue with a blue (i) disc, as in his image.
export function SrtContent() {
  const ref = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
    <div id="aenural-srt-timing-content" ref={ref} className={styles.content}>
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", overflow: "hidden" }}>
        <symbol id="srt-i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></symbol>
        <symbol id="srt-i-upload" viewBox="0 0 24 24"><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></symbol>
        <symbol id="srt-i-file" viewBox="0 0 24 24"><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Z" /><path d="M13 3v7h7M8 14h8M8 17h6" /></symbol>
        <symbol id="srt-i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></symbol>
        <symbol id="srt-i-sliders" viewBox="0 0 24 24"><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4" /></symbol>
        <symbol id="srt-i-download" viewBox="0 0 24 24"><path d="M12 4v12m-5-5 5 5 5-5" /><path d="M4 19h16" /></symbol>
        <symbol id="srt-i-check" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></symbol>
        <symbol id="srt-i-alert" viewBox="0 0 24 24"><path d="m10.3 4.5-8 14A1.7 1.7 0 0 0 3.8 21h16.4a1.7 1.7 0 0 0 1.5-2.5l-8-14a1.9 1.9 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></symbol>
        <symbol id="srt-i-info" viewBox="0 0 24 24"><path d="M12 11v5m0-8h.01" /></symbol>
        <symbol id="srt-i-play" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4z" /></symbol>
        <symbol id="srt-i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></symbol>
        <symbol id="srt-i-wave" viewBox="0 0 24 24"><path d="M2 12h2l2-7 4 14 4-14 4 14 2-7h2" /></symbol>
      </svg>

      {/* Intro — Faisal's idea image (Dec 11, 2026): light two-column
          section replacing the solid blue band. Kicker, heading and feature
          cards from the idea image; the two paragraphs are the original
          text, kept word for word. */}
      <section className={`${styles.section} ${styles.intro}`}>
        <div className={`${styles.container} ${styles.introGrid} ${styles.reveal}`}>
          <div className={styles.introCopy}>
            <span className={styles.introKicker}>✦ About the tool</span>
            <h2>Precise, instant subtitle timing adjustment</h2>
            <p>Our SRT timing adjuster corrects a subtitle file when every caption appears too early or too late by roughly the same amount. AENural SRT Timing adjuster moves all SRT timestamps together, so you can correct a fixed offset without editing each cue. Our subtitle shifter is designed for one consistent offset, not growing drift.</p>
            <p>To use it, <a href="#how-to-use-the-srt-timing-adjuster">open the tool steps</a>, enter the offset in seconds, review the preview, and download the adjusted file. Use a positive shift to move subtitles later and a negative shift to move them earlier.</p>
          </div>
          <div className={styles.introCards}>
            <article className={styles.introCard}>
              <span className={styles.introCardIcon}><Icon id="srt-i-clock" className={styles.icon} /></span>
              <div>
                <h3>Consistent Fixed Offset</h3>
                <p>Adjusts all timestamps by the exact same duration across the entire file—no progressive drift.</p>
              </div>
            </article>
            <article className={styles.introCard}>
              <span className={styles.introCardIcon}><Icon id="srt-i-sliders" className={styles.icon} /></span>
              <div>
                <h3>Positive &amp; Negative Shifts</h3>
                <p>Use a positive shift to move subtitles later, or a negative shift to move them earlier in seconds.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 01: How to use the SRT timing adjuster */}
      <section className={`${styles.section} ${styles.sectionSoft}`} id="how-to-use-the-srt-timing-adjuster" aria-labelledby="srt-timing-how-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>01</span> The workflow</div>
            <h2 id="srt-timing-how-title">How to use the SRT timing adjuster</h2>
            <p>Follow the five steps to measure a constant subtitle delay, apply the offset, and check the corrected file.</p>
          </header>

          <div className={`${styles.workflow} ${styles.stagger}`}>
            <article className={`${styles.step} ${styles.reveal}`} style={{ "--i": 0 } as CSSProperties}>
              <div className={styles.stepTop}><span className={styles.stepNumber}>01</span><Icon id="srt-i-upload" className={`${styles.icon} ${styles.stepIcon}`} /></div>
              <h3>Choose the original SRT file</h3>
              <p>Select the file made for the exact video version. AENural accepts SRT files up to 10 MB without signup.</p>
              <div className={styles.stepMini}><span className={styles.miniFile}><Icon id="srt-i-file" className={`${styles.icon} ${styles.iconSm}`} /></span><span className={styles.miniLines}><i></i><i></i></span><span className={styles.miniPill}>.SRT</span></div>
            </article>
            <article className={`${styles.step} ${styles.reveal}`} style={{ "--i": 1 } as CSSProperties}>
              <div className={styles.stepTop}><span className={styles.stepNumber}>02</span><Icon id="srt-i-wave" className={`${styles.icon} ${styles.stepIcon}`} /></div>
              <h3>Find a clear line</h3>
              <p>Choose a short spoken phrase, not music, silence, or overlapping dialogue.</p>
              <div className={styles.stepMini}><span className={styles.miniWave}><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span className={styles.miniPill}>Spoken line</span></div>
            </article>
            <article className={`${styles.step} ${styles.reveal}`} style={{ "--i": 2 } as CSSProperties}>
              <div className={styles.stepTop}><span className={styles.stepNumber}>03</span><Icon id="srt-i-clock" className={`${styles.icon} ${styles.stepIcon}`} /></div>
              <h3>Measure the difference</h3>
              <p>Compare the spoken time with the matching subtitle&apos;s start timestamp.</p>
              <div className={styles.stepMini}><span className={styles.miniSlider}><i></i></span><span className={styles.miniPill}>Timecode</span></div>
            </article>
            <article className={`${styles.step} ${styles.reveal}`} style={{ "--i": 3 } as CSSProperties}>
              <div className={styles.stepTop}><span className={styles.stepNumber}>04</span><Icon id="srt-i-sliders" className={`${styles.icon} ${styles.stepIcon}`} /></div>
              <h3>Enter the offset</h3>
              <p>Type seconds, using up to three decimal places for 0.001-second precision. The available time units are seconds, with decimal fractions representing milliseconds.</p>
              <div className={styles.stepMini}><span className={styles.miniPill}>+ / −</span><strong style={{ fontSize: 15, fontVariantNumeric: "tabular-nums" }}>1.500 s</strong></div>
            </article>
            <article className={`${styles.step} ${styles.reveal}`} style={{ "--i": 4 } as CSSProperties}>
              <div className={styles.stepTop}><span className={styles.stepNumber}>05</span><Icon id="srt-i-download" className={`${styles.icon} ${styles.stepIcon}`} /></div>
              <h3>Preview and download</h3>
              <p>Review the timestamps, download the corrected SRT, and keep the original until playback is checked.</p>
              <div className={styles.stepMini}><span className={styles.miniFile}><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /></span><span className={styles.miniLines}><i></i><i></i></span><span className={styles.miniPill}>Ready</span></div>
            </article>
          </div>

          <div className={`${styles.workflowNote} ${styles.reveal}`}><span className={styles.noteIcon}><Icon id="srt-i-info" /></span><span>An added logo, recap, or trimmed opening can create a constant offset even when the subtitle text is correct. Match the exact video release, then test a small adjustment first.</span></div>
        </div>
      </section>

      {/* 02: Choose the correct shift direction */}
      <section className={styles.section} aria-labelledby="srt-timing-direction-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>02</span> Shift direction</div>
            <h2 id="srt-timing-direction-title">Choose the correct shift direction</h2>
            <p>Subtitle shifting adds or subtracts the same amount from every cue. Positive values move subtitles later; negative values move them earlier. The cue spacing and text remain unchanged.</p>
          </header>

          <div className={`${styles.directionGrid} ${styles.reveal}`}>
            <article className={`${styles.directionCard} ${styles.directionPositive}`}>
              <span className={styles.directionLabel}>Positive shift · Move later</span>
              <div className={styles.directionValue}>+1.500s</div>
              <h3>Text appears before the speaker talks</h3>
              <p>Use a positive value to move the entire subtitle track later.</p>
              <div className={styles.timeTransform}>
                <div className={styles.timeBox}><small>Original</small><strong>00:00:10,000</strong></div>
                <Icon id="srt-i-arrow" />
                <div className={styles.timeBox}><small>Adjusted</small><strong>00:00:11,500</strong></div>
              </div>
            </article>
            <article className={`${styles.directionCard} ${styles.directionNegative}`}>
              <span className={styles.directionLabel}>Negative shift · Move earlier</span>
              <div className={styles.directionValue}>−0.800s</div>
              <h3>Text appears after the speaker talks</h3>
              <p>Use a negative value to move the entire subtitle track earlier.</p>
              <div className={styles.timeTransform}>
                <div className={styles.timeBox}><small>Original</small><strong>00:00:10,000</strong></div>
                <Icon id="srt-i-arrow" />
                <div className={styles.timeBox}><small>Adjusted</small><strong>00:00:09,200</strong></div>
              </div>
            </article>
          </div>

          <div className={`${styles.tableWrap} ${styles.reveal}`}>
            <table className={styles.table}>
              <thead><tr><th>What you see</th><th>Offset</th><th>Result</th></tr></thead>
              <tbody>
                <tr><td>Text appears before the speaker talks</td><td>Positive, such as <code>+1.500</code></td><td>Captions appear later</td></tr>
                <tr><td>Text appears after the speaker talks</td><td>Negative, such as <code>-1.500</code></td><td>Captions appear earlier</td></tr>
                <tr><td>Timing is slightly early</td><td>Small positive value</td><td>Moves the track later</td></tr>
                <tr><td>Timing is slightly late</td><td>Small negative value</td><td>Moves the track earlier</td></tr>
              </tbody>
            </table>
          </div>

          <p className={`${styles.afterTable} ${styles.reveal}`}>For example, <code>+1.500</code> seconds changes <code>00:00:10,000</code> to <code>00:00:11,500</code>; <code>-0.800</code> seconds changes it to <code>00:00:09,200</code>. Positive values add time and negative values subtract it. Preview a small test offset before applying a larger correction.</p>
        </div>
      </section>

      {/* 03: Calculate the offset from a spoken line */}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="srt-timing-calc-title">
        <div className={`${styles.container} ${styles.calcLayout}`}>
          <div className={`${styles.calcCopy} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>03</span> Calculate the offset</div>
            <h2 id="srt-timing-calc-title">Calculate the offset from a spoken line</h2>
            <div className={styles.copy}>
              <p>Pause on a clearly spoken word and compare its video time with the matching cue timestamp. Subtract the subtitle time from the spoken time to calculate the offset. Confirm the result with a second line later in the video to ensure the error is constant.</p>
              <p>For example, a word is spoken at 01:05.500, but its subtitle starts at 01:03.000. The subtitle appears 2.5 seconds too early, so enter <code>+2.500</code> seconds to move it later. If the word is heard at 01:03.000 but the subtitle starts at 01:05.500, enter <code>-2.500</code> seconds.</p>
              <p>SRT timestamps use hours, minutes, seconds, and milliseconds. The National Archives describes the format as <code>HH:MM:SS,mmm</code>, with a comma before the three-digit millisecond value. <code>00:01:05,500</code> means one minute, five seconds, and 500 milliseconds.</p>
              <p>To adjust subtitle timing online reliably, compare the same spoken word at a second point later in the video. If the offset is unchanged, one global time shift online is suitable; if it changes, diagnose drift first.</p>
            </div>
          </div>

          <div className={`${styles.calcPanel} ${styles.reveal}`} aria-label="Illustrative offset calculation">
            <div className={styles.panelTop}><span className={styles.panelTitle}>Offset calculation</span><span className={styles.tag}>Example cue</span></div>
            <div className={styles.equation}>
              <div className={styles.equationCell}><small>Spoken time</small><strong>01:05.500</strong></div>
              <span className={styles.equationSymbol}>−</span>
              <div className={styles.equationCell}><small>Subtitle time</small><strong>01:03.000</strong></div>
              <span className={styles.equationSymbol}>=</span>
              <div className={`${styles.equationCell} ${styles.equationResult}`}><small>Offset</small><strong>+2.500s</strong></div>
            </div>
            <div className={styles.ruler} aria-hidden="true">
              <div className={styles.rulerLine}></div><div className={styles.rulerGap}></div>
              <span className={`${styles.rulerPoint} ${styles.rulerPointOne}`}></span><span className={`${styles.rulerPoint} ${styles.rulerPointTwo}`}></span>
              <span className={`${styles.rulerCaption} ${styles.rulerCaptionOne}`}>Subtitle time</span><span className={`${styles.rulerCaption} ${styles.rulerCaptionTwo}`}>Spoken time</span>
            </div>
            <div className={styles.calcResult}>
              <Icon id="srt-i-check" />
              <div><strong>Move subtitles 2.5 seconds later.</strong><p>A subtitle starting at 01:03.000 should be shifted to 01:05.500.</p></div>
            </div>
            <div className={styles.exampleReverse}><strong>Reverse example:</strong> If the subtitle starts at 01:05.500 but the word is heard at 01:03.000, enter <code>-2.500</code> seconds.</div>
          </div>
        </div>
      </section>

      {/* 04: Fixed delay or gradual subtitle drift? — LIGHT here: the design
          file renders this section dark, but the blue/white-only rule
          (Faisal, Dec 10, 2026) makes it a white section with light cards
          and blue accents. */}
      <section className={styles.section} aria-labelledby="srt-timing-drift-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>04</span> Diagnose synchronization</div>
            <h2 id="srt-timing-drift-title">Fixed delay or gradual subtitle drift?</h2>
            <p>A fixed delay stays about the same from beginning to end. Gradual drift starts small but grows during playback, so the two problems need different corrections.</p>
          </header>

          <div className={`${styles.syncGrid} ${styles.reveal}`}>
            <article className={styles.syncCard}>
              <span className={`${styles.syncPill} ${styles.syncPillGood}`}>Constant offset</span>
              <h3>Fixed delay</h3>
              <p>The timing gap remains approximately the same throughout playback.</p>
              <div className={styles.syncRow}><small>BEGINNING</small><div className={styles.trackPair}><div className={styles.track}><span style={{ width: "72%", marginLeft: "12%" }}></span></div><div className={`${styles.track} ${styles.trackSecond}`}><span style={{ width: "72%", marginLeft: "18%" }}></span></div></div></div>
              <div className={styles.syncRow}><small>MIDDLE</small><div className={styles.trackPair}><div className={styles.track}><span style={{ width: "72%", marginLeft: "12%" }}></span></div><div className={`${styles.track} ${styles.trackSecond}`}><span style={{ width: "72%", marginLeft: "18%" }}></span></div></div></div>
              <div className={styles.syncRow}><small>END</small><div className={styles.trackPair}><div className={styles.track}><span style={{ width: "72%", marginLeft: "12%" }}></span></div><div className={`${styles.track} ${styles.trackSecond}`}><span style={{ width: "72%", marginLeft: "18%" }}></span></div></div></div>
              <div className={styles.syncStatus}><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /> One global time shift</div>
            </article>
            <article className={styles.syncCard}>
              <span className={`${styles.syncPill} ${styles.syncPillWarn}`}>Growing difference</span>
              <h3>Gradual drift</h3>
              <p>The timing gap increases as playback progresses.</p>
              <div className={styles.syncRow}><small>BEGINNING</small><div className={styles.trackPair}><div className={styles.track}><span style={{ width: "72%", marginLeft: "5%" }}></span></div><div className={`${styles.track} ${styles.trackSecond}`}><span style={{ width: "72%", marginLeft: "8%" }}></span></div></div></div>
              <div className={styles.syncRow}><small>MIDDLE</small><div className={styles.trackPair}><div className={styles.track}><span style={{ width: "72%", marginLeft: "5%" }}></span></div><div className={`${styles.track} ${styles.trackSecond}`}><span style={{ width: "72%", marginLeft: "16%" }}></span></div></div></div>
              <div className={styles.syncRow}><small>END</small><div className={styles.trackPair}><div className={styles.track}><span style={{ width: "72%", marginLeft: "5%" }}></span></div><div className={`${styles.track} ${styles.trackSecond}`}><span style={{ width: "72%", marginLeft: "27%" }}></span></div></div></div>
              <div className={styles.syncStatus}><Icon id="srt-i-alert" className={`${styles.icon} ${styles.iconSm}`} /> Synchronization or frame-rate correction</div>
            </article>
          </div>

          <div className={`${styles.tableWrap} ${styles.reveal}`}>
            <table className={styles.table}>
              <thead><tr><th>Timing symptom</th><th>Likely cause</th><th>Better next step</th></tr></thead>
              <tbody>
                <tr><td>Same gap near the beginning and end</td><td>Constant offset, often a different cut or intro</td><td>Shift the whole file</td></tr>
                <tr><td>Correct near the start, increasingly wrong later</td><td>Frame-rate or playback-speed mismatch</td><td>Use two reference points or frame-rate correction</td></tr>
                <tr><td>Only one scene or section is wrong</td><td>Edited, removed, or inserted footage</td><td>Adjust that section separately</td></tr>
                <tr><td>One or two captions are wrong</td><td>Individual cue timing issue</td><td>Edit those cues instead</td></tr>
              </tbody>
            </table>
          </div>

          <p className={`${styles.syncNote} ${styles.reveal}`}>SRT timing adjuster is a subtitle shifter for a constant delay. For growing drift, use AENural&apos;s <a href="https://aenural.com/subtitle-sync-fixer">Subtitle Sync Fixer</a> instead of repeating a global offset.</p>
          <p className={`${styles.syncNote} ${styles.reveal}`}>Compare the beginning and end: the same gap means a constant offset, while a growing gap means drift. Linear correction or frame-rate adjustment may be needed; a fixed shift cannot correct a changing timing scale. For one faulty scene, adjust that section only.</p>
        </div>
      </section>

      {/* 05: What changes in an SRT file? — code panels are LIGHT here: the
          design file renders them dark, but the blue/white-only rule
          (Faisal, Dec 10, 2026) makes them white panels with dark text and
          blue changed times. The monospace font stays. */}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="srt-timing-file-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>05</span> File structure</div>
            <h2 id="srt-timing-file-title">What changes in an SRT file?</h2>
            <p>A global time shift changes cue timestamps while leaving the subtitle text and cue order intact.</p>
          </header>

          <p className={`${styles.copy} ${styles.reveal}`} style={{ margin: "0 0 24px" }}>An SRT file contains numbered blocks with a cue number, start and end times, subtitle text, and a blank line between cues. A global shift changes times, not words or cue order.</p>

          <div className={`${styles.codeGrid} ${styles.reveal}`}>
            <div className={styles.codePanel}>
              <div className={styles.codeHead}><span>ORIGINAL SRT</span><span>Before</span></div>
              <div className={styles.codeLine}><span className={styles.codeNum}>1</span><span className={styles.codeTime}>00:00:10,000 --&gt; 00:00:12,000</span></div>
              <div className={styles.codeLine}><span className={styles.codeNum}></span><span className={styles.codeText}>Hello, welcome back.</span></div>
              <div className={styles.codeSeparator}></div>
              <div className={styles.codeLine}><span className={styles.codeNum}>2</span><span className={styles.codeTime}>00:00:14,000 --&gt; 00:00:16,000</span></div>
              <div className={styles.codeLine}><span className={styles.codeNum}></span><span className={styles.codeText}>Let&apos;s get started.</span></div>
              <p className={styles.codeCaption}>Original cue times and subtitle text.</p>
            </div>
            <div className={styles.codePanel}>
              <div className={styles.codeHead}><span>SHIFTED SRT</span><span>+2.000 seconds</span></div>
              <div className={styles.codeLine}><span className={styles.codeNum}>1</span><span className={`${styles.codeTime} ${styles.codeTimeChanged}`}>00:00:12,000 --&gt; 00:00:14,000</span></div>
              <div className={styles.codeLine}><span className={styles.codeNum}></span><span className={styles.codeText}>Hello, welcome back.</span></div>
              <div className={styles.codeSeparator}></div>
              <div className={styles.codeLine}><span className={styles.codeNum}>2</span><span className={`${styles.codeTime} ${styles.codeTimeChanged}`}>00:00:16,000 --&gt; 00:00:18,000</span></div>
              <div className={styles.codeLine}><span className={styles.codeNum}></span><span className={styles.codeText}>Let&apos;s get started.</span></div>
              <p className={styles.codeCaption}>Timestamps move; text and cue order stay the same.</p>
            </div>
          </div>

          <p className={`${styles.copy} ${styles.reveal}`} style={{ marginTop: 24 }}>The same offset applied to both cue boundaries preserves its display duration. A two-second cue remains two seconds long, and the relative spacing stays the same unless a boundary is reached.</p>

          <div className={`${styles.codeExplain} ${styles.stagger}`}>
            <article className={styles.reveal} style={{ "--i": 0 } as CSSProperties}><h3>Cue structure remains</h3><p>Numbers, words and cue order stay the same.</p></article>
            <article className={styles.reveal} style={{ "--i": 1 } as CSSProperties}><h3>Duration remains</h3><p>A two-second cue remains two seconds long, and the relative spacing stays the same unless a boundary is reached.</p></article>
            <article className={styles.reveal} style={{ "--i": 2 } as CSSProperties}><h3>Boundary protection</h3><p>A negative shift that crosses zero stops at zero and triggers a warning.</p></article>
          </div>

          <p className={`${styles.afterWarning} ${styles.reveal}`}>AENural supports 0.001-second adjustments and previews the result. If an early shift would cross zero, the timestamp stops at zero and a warning appears. Review opening cues after a large negative shift.</p>
          <div className={`${styles.warningStrip} ${styles.reveal}`}>
            <Icon id="srt-i-alert" />
            <div><strong>Review opening cues after a large negative shift.</strong><p>A timestamp that would move before zero stops at zero and triggers a warning.</p></div>
          </div>
          <p className={`${styles.afterWarning} ${styles.reveal}`}>AENural accepts SRT; some competitors also list VTT, ASS, or SBV. File handling varies, so check each tool&apos;s privacy information before using confidential captions. For malformed timestamps or separators, read the <a href="https://aenural.com/blog/fix-invalid-srt-file">invalid SRT guide</a>; shifting does not repair file structure.</p>
        </div>
      </section>

      {/* 06: Check the corrected subtitle file */}
      <section className={styles.section} aria-labelledby="srt-timing-check-title">
        <div className={styles.container}>
          <header className={`${styles.sectionHead} ${styles.reveal}`}>
            <div className={styles.eyebrow}><span className={styles.eyebrowNumber}>06</span> Final verification</div>
            <h2 id="srt-timing-check-title">Check the corrected subtitle file</h2>
            <p>After downloading, test the corrected file with the same video at the beginning, middle, and end.</p>
          </header>

          <div className={styles.checkLayout}>
            <div className={styles.checkpoints}>
              <article className={`${styles.checkpoint} ${styles.reveal}`}>
                <span className={styles.checkpointIcon}><Icon id="srt-i-play" /></span>
                <div><h3>Beginning of the video</h3><p>Confirm that the first spoken line appears at the right moment.</p></div>
              </article>
              <article className={`${styles.checkpoint} ${styles.reveal}`}>
                <span className={styles.checkpointIcon}><Icon id="srt-i-play" /></span>
                <div><h3>Middle of the video</h3><p>Test the corrected file with the same video in the middle.</p></div>
              </article>
              <article className={`${styles.checkpoint} ${styles.reveal}`}>
                <span className={styles.checkpointIcon}><Icon id="srt-i-play" /></span>
                <div><h3>End of the video</h3><p>Check that the last section remains synchronized.</p></div>
              </article>
            </div>
            <aside className={`${styles.checklist} ${styles.reveal}`}>
              <h3>Final playback checklist</h3>
              <p>Use this final checklist:</p>
              <ul>
                <li><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /><span>Confirm that the first spoken line appears at the right moment.</span></li>
                <li><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /><span>Check that the last section remains synchronized.</span></li>
                <li><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /><span>Review opening cues affected by the zero-time limit.</span></li>
                <li><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /><span>Make sure the subtitle text and cue order are still present.</span></li>
                <li><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /><span>Look for overlaps or unreadable captions that were already in the original.</span></li>
                <li><Icon id="srt-i-check" className={`${styles.icon} ${styles.iconSm}`} /><span>Keep the original SRT until the corrected copy passes playback checks.</span></li>
              </ul>
              <div className={styles.checklistNote}>Check it in your player, such as VLC, or in the workflow where you will use it, including YouTube Studio or Premiere Pro.</div>
            </aside>
          </div>

          <p className={`${styles.afterTable} ${styles.reveal}`}>A whole-file shift cannot repair malformed cues or one edited scene. If captions collide, use the <a href="https://aenural.com/blog/fix-overlapping-subtitles">overlapping subtitles guide</a>.</p>
          <div className={`${styles.guides} ${styles.reveal}`}>
            <span>Related guides:</span>
            <a href="https://aenural.com/blog/fix-invalid-srt-file">Invalid SRT guide</a>
          </div>
        </div>
      </section>

      {/* 07: FAQs — one open at a time, as in the supplied design file. */}
      <section className={`${styles.section} ${styles.sectionSoft} ${styles.compact}`} aria-labelledby="srt-timing-faq-title">
        <div className={`${styles.container} ${styles.faqLayout}`}>
          <div className={`${styles.faqAside} ${styles.reveal}`}>
            <span className={styles.faqEyebrow}>07 / Help center</span>
            <h2 id="srt-timing-faq-title">Frequently asked questions</h2>
            <p>Quick answers about shifting subtitle timing, choosing an offset, and correcting subtitle delay.</p>
          </div>

          <div className={`${styles.faqList} ${styles.reveal}`}>
            {faqItems.map((item, index) => {
              const open = openFaq === index;
              return (
                <article className={`${styles.faqItem} ${open ? styles.open : ""}`} key={item.q}>
                  <h3>
                    <button className={styles.faqQuestion} type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : index)}>
                      <strong>{item.q}</strong><span className={styles.faqPlus} aria-hidden="true" />
                    </button>
                  </h3>
                  <div className={styles.faqAnswer}><div className={styles.faqAnswerInner}><p>{item.a}</p></div></div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <JsonLd data={faqJsonLd("/srt-timing-adjuster", faqItems)} />
    </div>
  );
}
