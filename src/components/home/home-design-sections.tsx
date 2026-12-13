"use client";
import { useMemo, useState } from "react";
import Link from "@/components/site/page-link";
import styles from "./home-design-sections.module.css";
import { IMG_09ccc7cc, IMG_eyeBefore, IMG_eyeAfter, IMG_63488541, IMG_6660f2f9, IMG_7cc3e034, IMG_a856ef8e, IMG_ca6e87f0, IMG_caec6ca6, IMG_d60375ed, IMG_f14163b8 } from "./home-v4-images";

const cats = [
 { id:"video", label:"Video", tools:[["Video Compressor","/video-compressor"],["Video Cropper","/video-cropper"],["Compress Video to 10MB","/compress-video-to-10mb"],["Compress MP4","/compress-mp4"],["Reduce Video File Size","/reduce-video-file-size"],["Compress Video for WhatsApp","/compress-video-for-whatsapp"],["MOV Compressor","/mov-compressor"]] },
 { id:"audio", label:"Audio & AI", tools:[["Audio to Text","/free-audio-to-text-converter-online"],["Auto Caption Generator","/auto-caption-generator"],["AI Eye Contact","/ai-eye-contact"],["Lyrics to Captions","/lyrics-to-captions"]] },
 { id:"subtitle", label:"Subtitle editing", tools:[["SRT Editor","/srt-editor-online"],["SRT Timing Adjuster","/srt-timing-adjuster"],["SRT Merger","/srt-merger"],["SRT Splitter","/srt-splitter"],["Subtitle Sync Fixer","/subtitle-sync-fixer"],["Subtitle Overlap Fixer","/subtitle-overlap-fixer"]] },
 { id:"convert", label:"Convert formats", tools:[["SRT to VTT","/srt-to-vtt"],["VTT to SRT","/vtt-to-srt"],["SRT to TXT","/srt-to-txt"],["ASS to SRT","/ass-to-srt"],["SRT to ASS","/srt-to-ass"],["SBV to SRT","/sbv-to-srt"],["SRT to SBV","/srt-to-sbv"],["SRT to MP4","/srt-to-mp4"],["SRT to JSON","/srt-to-json"],["VTT to TXT","/vtt-to-txt"]] },
 { id:"images", label:"Images & backgrounds", tools:[["Compress Image to 20KB","/compress-image-to-20kb"],["Green Screen Remover","/free-green-screen-remover"]] },
] as const;

const faqGroups = [
 { id:"files", n:"01", title:"Files & limits", meta:"MP4 / MOV / WEBM", items:[["Is AENural free?","Online tools marked free have no paid plan requirement; each page lists its current limits."],["Which formats work?","The caption tool accepts MP4, MOV and WebM files your browser can decode."],["How long can a clip be?","Up to 2 minutes, 200 MiB and 4K."]] },
 { id:"captions", n:"02", title:"Captions & text", meta:"SPEECH · SUBTITLES", items:[["Can I make plain text from a video?","The browser tool creates timed captions. For plain text, extract the audio and use Audio to Text."],["Does it read text inside the picture?","No. It transcribes speech, not words embedded in frames."],["Will the transcript be perfect?","No. Review names, numbers, accents, overlapping voices and technical terms against the recording."]] },
 { id:"export", n:"03", title:"Export & Premiere", meta:"SRT / VTT / WINDOWS", items:[["Can I paste a YouTube link?","The current caption tool lists file upload, not URL import."],["Can I download subtitles?","Yes. Export SRT or VTT, or render a captioned video where browser encoding is supported."],["Does Source Window work on Mac?","No. It is for Windows and supports Premiere Pro 14.0 or later."]] },
] as const;

function Eyebrow({children}:{children:React.ReactNode}){return <span className={styles.eyebrow}>{children}</span>}

export function HomeDesignSections(){
 const [cat,setCat]=useState("video"); const [q,setQ]=useState(""); const [faq,setFaq]=useState("all");
 const active=cats.find(c=>c.id===cat) ?? cats[0];
 const shown=useMemo(()=>active.tools.filter(([t])=>t.toLowerCase().includes(q.toLowerCase())),[active,q]);
 return <div className={styles.root}>
  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.split}><div><Eyebrow>01 / BROWSER CAPTIONS</Eyebrow><h2>Video to text, captions and editing tools</h2><p><Link href="/auto-caption-generator">Auto Caption Generator</Link> turns a supported video’s spoken audio into editable captions, with captioned-video, SRT and VTT exports.</p>
   <p>Use the browser caption tool as a video transcript generator for short clips. It accepts MP4, MOV and WebM files up to 2 minutes, 200 MiB and 4K. Review the transcription, correct wording and timing, style captions, then preview. It transcribes spoken audio, not text baked into frames.</p>
   <p>AENural’s auto caption generator, free of account requirements, includes caption styles and SRT/VTT or captioned-video export where browser encoding is supported. Get transcription free of sign-up steps for short clips. A free caption generator still needs a human review: clear speech helps, but check names, accents and specialist terms.</p>
   <Link className={`${styles.btn} ${styles.btnSpace}`} href="/auto-caption-generator">Open Auto Caption Generator →</Link></div>
   <div className={styles.shot}><img src={IMG_caec6ca6} alt="Person speaking to camera in a studio"/><span className={styles.captionLine}>Morning light reaches the peaks.</span><div className={styles.txRows}><span>00:04</span><b>Morning light reaches the peaks.</b><span>00:08</span><b>Review, style, then export SRT or VTT.</b><span>00:12</span><b>Export the captioned video for sharing.</b><span>00:16</span><b>Share it anywhere with captions included.</b></div></div></div>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.headSplit}><div><Eyebrow>02 / VIDEO PREP</Eyebrow><h2>Prepare videos for sharing and editing</h2></div>
   <p>Video to text is one part of the workflow; the file may need a different frame or smaller size. Use Video Cropper for vertical framing, Green Screen Remover for backgrounds, and Video Compressor or Compress MP4 for a smaller copy. A video compressor for Discord can help, but check Discord’s upload limit before sending. Compression creates a separate copy, so keep the original until you check the export.</p></div>
   <div className={styles.grid2}>
    <article className={styles.card}><div className={styles.cardHead}><span>VIDEO CROPPER</span><h3>Create clips from a video for Instagram, YouTube &amp; TikTok?</h3><p>Reframe a landscape shot without stretching the subject.</p></div>
     <div className={styles.pair}><figure><img src={IMG_a856ef8e} alt="Humpback whale in deep blue water"/><figcaption>BEFORE · 16:9</figcaption></figure><figure className={styles.vertical}><img src={IMG_a856ef8e} alt="Humpback whale cropped vertical"/><figcaption>AFTER · 9:16</figcaption></figure></div>
     <div className={styles.chips}><b>9:16 Vertical</b><span>1:1 Square</span></div><p className={styles.note}>The center of the shot becomes a vertical clip.</p><Link className={styles.btnWide} href="/video-cropper">Try Video Cropper →</Link></article>
    <article className={styles.card}><div className={styles.cardHead}><span className={styles.labelGreen}>GREEN SCREEN REMOVER</span><h3>Want to remove or replace a green screen background?</h3><p>Keep the buoy and replace only the green background.</p></div>
     <div className={styles.pair}><figure className={styles.green}><img className={styles.buoy} src={IMG_7cc3e034} alt="Orange buoy against a green screen"/><figcaption>BEFORE · GREEN SCREEN</figcaption></figure><figure><img src={IMG_f14163b8} alt="Mountain lake replacement background"/><img className={styles.buoyOver} src={IMG_7cc3e034} alt="Orange buoy over lake"/><figcaption>AFTER · NEW BACKGROUND</figcaption></figure></div>
     <div className={styles.chips}><b className={styles.greenChip}>New background</b><span>Transparent</span></div><p className={styles.note}>The buoy stays in place while the background changes.</p><Link className={`${styles.btnWide} ${styles.btnGreen}`} href="/free-green-screen-remover">Try Green Screen Remover →</Link></article>
    <article className={styles.card}><div className={styles.cardHead}><span>VIDEO COMPRESSOR</span><h3>Video file too large to upload, share, or send online?</h3><p>Compare the same sample at the same resolution, with a smaller file.</p></div>
     <div className={styles.pair}><figure><img src={IMG_d60375ed} alt="Waterfall sample frame"/><em>915.3 KiB</em><figcaption>BEFORE · SOURCE MP4</figcaption></figure><figure><img src={IMG_ca6e87f0} alt="Waterfall compressed frame"/><em>217.6 KiB</em><figcaption>AFTER · BALANCED MP4</figcaption></figure></div>
     <div className={styles.chips}><b className={styles.darkChip}>Balanced</b><span>Smaller</span></div><p className={styles.note}>▶ Play both clips&nbsp;&nbsp;|&nbsp;&nbsp;Measured sample: 915.3 KiB → 217.6 KiB</p><Link className={styles.btnWide} href="/video-compressor">Try Video Compressor →</Link></article>
    <article className={styles.card}><div className={styles.cardHead}><span>AI EYE CORRECTION</span><h3>Reading from a script while recording a talking-head video?</h3><p>Redirect off-camera eye gaze straight into the lens naturally.</p></div>
     <div className={styles.pair}><figure><img src={IMG_eyeBefore} alt="Man looking down at a script off-camera"/><figcaption>BEFORE · OFF-CAMERA GAZE</figcaption></figure><figure><img src={IMG_eyeAfter} alt="Man looking directly into the camera"/><figcaption>AFTER · EYE CONTACT FIXED</figcaption></figure></div>
     <div className={styles.chips}><b>Natural Gaze</b><span>Strong Lock</span></div><p className={styles.note}>Subtle eye alignment keeps expressions natural without looking robotic.</p><Link className={styles.btnWide} href="/ai-eye-contact">Try AI Eye Correction →</Link></article>
   </div>
   <p className={styles.disclaimer}>These are visual demos, not file uploaders. File sizes are measured from a short example encode; your results will vary.</p>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}><div className={styles.headSplit}><div><Eyebrow>03 / FIND THE RIGHT TOOL</Eyebrow><h2>Match common editing tasks with a tool</h2></div>
   <p>For interviews and lessons, transcribe extracted audio to find quotes or create notes. Use the transcript in a video to script converter workflow, then rewrite it. For music, try Lyrics to Captions; for subtitle delay, SRT Timing Adjuster; for web playback, SRT to VTT. VTT is the timed text format used by HTML video tracks.</p></div>
   <div className={styles.taskGrid}>
    {[["VOICE → TRANSCRIPT","“The river bends east.”","Audio to Text","/free-audio-to-text-converter-online"],["LYRICS → TIMED CUE","00:07.420  Follow the river home ♪","Lyrics to Captions","/lyrics-to-captions"],["DELAY → SYNC","00:04.600 +0.5 s → 00:05.100","SRT Timing Adjuster","/srt-timing-adjuster"],["SRT → WEBVTT","00:04.600  SRT → VTT","SRT to VTT","/srt-to-vtt"]].map(([k,v,t,h])=>(
     <article key={t} className={styles.task}><span>{k}</span><div className={styles.taskDemo}>{v}</div><h3>{t}</h3><Link className={styles.btnWide} href={h}>Try tool →</Link></article>))}
   </div></div></section>

  <section className={`${styles.section} ${styles.swSection}`}><div className={`${styles.wrap} ${styles.center}`}>
   <span className={styles.swPill}>⚡ PREMIERE PRO EXTENSION</span>
   <h2>Auto Caption Generator in Premiere Pro</h2>
   <p className={styles.swDesc}>On-device AI captions, silence removal, filler word cleanup, and instant MKV-to-MP4 remuxing right inside your Premiere Pro workspace.</p>
   <Link className={styles.swBtn} href="/source-window">Explore Auto Caption Generator in Premiere Pro →</Link>
   <div className={styles.swMock}>
    <div className={styles.swBody}>
     <div className={styles.swLeft}>
      <div className={styles.swFrame}><img src={IMG_63488541} alt="River through evergreen forest"/><span className={styles.swTime}>00:04 / 00:32</span><b className={styles.swCaption}>The river winds through the pines.</b></div>
      <div className={styles.swWaveRow}><span className={styles.swPlay}>▶ <b>00:04</b> / 00:32</span><div className={styles.swWave}><i className={styles.swPlayhead}/><span className={`${styles.swPause} ${styles.swPause1}`}>✕ 0.8s pause</span><span className={`${styles.swPause} ${styles.swPause2}`}>✕ 1.2s silence</span></div><span className={styles.swVol}>🔊</span></div>
     </div>
     <aside className={styles.swPanel}>
      <div className={styles.swPanelHead}><span className={styles.swSpark}>✦</span><div><strong>AENural Auto Caption Generator in Premiere Pro</strong><small><i className={styles.swReadyDot}/>On-Device AI · Ready</small></div></div>
      <div className={styles.swFeat}><div className={styles.swFeatTop}><strong><span className={styles.swFeatIcon}>▣</span>Auto Captions &amp; Styling</strong></div><p>Transcribe spoken audio &amp; style captions</p><div className={styles.swSegment}><span className={styles.swSegOn}>✓ Clean</span><span>Bold</span><span>Highlight</span></div><div className={styles.swPreset}><span>Preset / Typography</span><span className={styles.swDots2}><i className={styles.swDotW}/><i className={styles.swDotY}/><i className={styles.swDotB}/></span></div></div>
      <div className={styles.swFeat}><div className={styles.swFeatTop}><strong><span className={styles.swFeatIcon}>✂</span>Silence &amp; Pause Remover</strong></div><em className={`${styles.swBadge} ${styles.swBadgeBlue}`}><i/>14 pauses detected · 1.8s saved</em><p>Auto-trim dead air and conversational pauses</p></div>
      <div className={styles.swFeat}><div className={styles.swFeatTop}><strong><span className={styles.swFeatIcon}>💬</span>Filler Words Cleanup</strong></div><div className={styles.swFillers}><span>um ×</span><span>uh ×</span><span>like ×</span></div><p>Ready to remove 6 filler words</p></div>
      <div className={styles.swFeat}><div className={styles.swFeatTop}><strong><span className={styles.swFeatIcon}>⇄</span>Lossless MKV → MP4 Remux</strong></div><em className={`${styles.swBadge} ${styles.swBadgeGreen}`}><i/>Instant · Lossless · 0.2s</em><p>Fast OBS recording re-wrapper</p></div>
      <span className={styles.swApply}>Apply Edits to Timeline →</span>
     </aside>
    </div>
   </div>
   <ol className={styles.swSteps}><li><b>01</b><div><strong>Install on Windows</strong><p>Install the Auto Caption Generator extension for Windows and close Premiere Pro during setup.</p></div></li>
   <li><b>02</b><div><strong>Open the panel</strong><p>Reopen Premiere Pro and launch AENural from Window &gt; Extensions.</p></div></li>
   <li><b>03</b><div><strong>Prep the timeline</strong><p>Generate captions, remove silent gaps or remux an OBS MKV recording, then review the result.</p></div></li></ol>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.ctaBand}><div><Eyebrow>CHOOSE YOUR WORKFLOW</Eyebrow><h2>Ready for the next edit?</h2>
   <p>Choose the browser workflow for a short clip, or use Source Window when you are already editing in Premiere Pro. Start with the task you need to finish.</p></div>
   <div className={styles.actions}><Link className={styles.btn} href="/auto-caption-generator">Browser captions →</Link><Link className={styles.btnGhost} href="/source-window">Source Window →</Link></div></div>
   <Eyebrow>05 / QUICK START</Eyebrow><h2>Best tools to start with</h2>
   <div className={styles.grid3}>
    {[["WORKFLOW / 01","Short video speech","Captioned video, SRT or VTT","Auto Caption Generator","/auto-caption-generator"],["WORKFLOW / 02","Audio recording","TXT, SRT or VTT","Audio to Text converter","/free-audio-to-text-converter-online"],["WORKFLOW / 03","Premiere Pro prep","Captions, silence removal, MKV to MP4","Source Window","/source-window"]].map(([k,t,o,l,h])=>(
     <article key={t} className={styles.best}><span>{k}</span><h3>{t}</h3><div className={styles.output}><small>OUTPUT</small><p>{o}</p></div><Link href={h}>{l} <span>→</span></Link></article>))}
   </div>
   <p>Also try Video Compressor, Video Cropper, AI Eye Contact or Green Screen Remover.<br/>A video transcriber saves typing time, but a person should check the wording and timing.</p>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.headSplit}><div><Eyebrow>06 / 29 FREE TOOLS</Eyebrow><h2>Explore the AENural tools directory</h2><p>AENural’s 29 free tools are grouped by task:</p></div>
   <label className={styles.search}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a tool..."/><small>{shown.length} in this category · 29 total</small></label></div>
   <div className={styles.directory}><div className={styles.tabs}>{cats.map(c=><button key={c.id} className={cat===c.id?styles.tabOn:""} onClick={()=>setCat(c.id)}>{c.label} <span>{c.tools.length}</span></button>)}</div>
    <div className={styles.dirBody}><div className={styles.dirFeature}><img src={IMG_a856ef8e} alt="Humpback whale in deep blue water"/><span className={styles.cropBox}/><Eyebrow>EXAMPLE / 01</Eyebrow><h3>Reframe or shrink a clip</h3><p>The same coastal shot becomes a vertical cut or a smaller shareable file.</p><Link href="/video-cropper">Try Video Cropper ↗</Link></div>
    <div><h3>{active.label} <span className={styles.count}>{active.tools.length} tools</span></h3><div className={styles.toolGrid}>{shown.map(([t,h])=><Link key={h} href={h}>{t}<span>↗</span></Link>)}</div></div></div></div>
   <div className={styles.toolkit}><div><Eyebrow>THE AENURAL TOOLKIT</Eyebrow><h2>A toolkit for the next edit</h2>
   <p>AENural brings caption generation, audio transcription, subtitle editing, video preparation and image utilities together. Check the directory for tools available now; development plans do not imply a release date.</p></div>
   <Link className={styles.btn} href="/tools">Open live directory →</Link></div>
  </div></section>

  <section className={styles.section}><div className={`${styles.wrap} ${styles.center}`}>
   <Eyebrow>07 / HELP DESK</Eyebrow><h2>Frequently asked questions</h2>
   <div className={styles.filters}><button className={faq==="all"?styles.tabOn:""} onClick={()=>setFaq("all")}>All questions</button>
   {faqGroups.map(g=><button key={g.id} className={faq===g.id?styles.tabOn:""} onClick={()=>setFaq(g.id)}>{g.title}</button>)}</div>
   <div className={styles.faqList}>{faqGroups.filter(g=>faq==="all"||faq===g.id).map(g=>(
    <article key={g.id} className={styles.faqGroup}><div><span>{g.n} /</span><h3>{g.title}</h3><small>{g.meta}</small></div>
    <div>{g.items.map(([qq,a])=><div key={qq} className={styles.faqRow}><b>{qq}</b><p>{a}</p></div>)}</div></article>))}</div>
   <div className={styles.support}><div><h3>Get help with your next edit</h3><p>For file-format questions, subtitle problems and download guidance, use the Help Center.</p></div>
   <Link className={styles.btnGhost} href="/help">Visit the Help Center →</Link></div>
   <div className={styles.closing}><div><Eyebrow>AENURAL</Eyebrow><h2>Start your next edit with AENural</h2>
   <p>Create captions in the browser, prepare a Premiere Pro project or choose a focused utility. Review each export before publishing.</p></div>
   <div className={styles.actions}><Link className={styles.btn} href="/auto-caption-generator">Create captions →</Link><Link className={styles.btnGhost} href="/tools">Explore all tools →</Link></div></div>
  </div></section>
 </div>;
}
