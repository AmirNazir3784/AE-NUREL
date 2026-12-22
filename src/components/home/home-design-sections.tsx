"use client";
import { useMemo, useState } from "react";
import Link from "@/components/site/page-link";
import { MenuToolTile } from "@/components/site/free-tools-menu";
import styles from "./home-design-sections.module.css";
import { IMG_09ccc7cc, IMG_eyeBefore, IMG_eyeAfter, IMG_63488541, IMG_6660f2f9, IMG_7cc3e034, IMG_a856ef8e, IMG_ca6e87f0, IMG_caec6ca6, IMG_d60375ed, IMG_f14163b8 } from "./home-v4-images";

const cats = [
 { id:"video", label:"Video", tools:[["Video Compressor","/video-compressor"],["Video Cropper","/video-cropper"],["Compress Video to 10MB","/compress-video-to-10mb"],["Compress MP4","/compress-mp4"],["Reduce Video File Size","/reduce-video-file-size"],["Compress Video for WhatsApp","/compress-video-for-whatsapp"],["MOV Compressor","/mov-compressor"]] },
 { id:"audio", label:"Audio & AI", tools:[["Audio to Text","/free-audio-to-text-converter-online"],["Auto Caption Generator","/auto-caption-generator"],["AI Eye Contact","/ai-eye-contact"],["Podcast to Captions","/podcast-to-captions"],["Lyrics to Captions","/lyrics-to-captions"]] },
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
   <div className={styles.split}><div><Eyebrow>AENural Caption Studio</Eyebrow><h2>What does AENural's Auto Caption Generator Studio Do?</h2><p>AENural brings free auto caption generator studio that helps video editors around the world with video to text, captions and free online video editing right to your browser, no sign-up required. Drop in your video and use the studio as a video transcript generator to turn spoken audio into editable captions. Fix wording and timing, style captions, preview, translate subtitles and export SRT, VTT, or captioned video.</p><Link className={`${styles.btn} ${styles.btnSpace}`} href="/auto-caption-generator">Try Auto Caption Generator →</Link></div>
   <div className={styles.shot}><img src={IMG_caec6ca6} alt="Person speaking to camera in a studio"/><div className={styles.txRows} aria-hidden="true" data-nosnippet><span><i className={styles.vt1} aria-hidden="true"/></span><b><i className={styles.vt2} aria-hidden="true"/></b><span><i className={styles.vt3} aria-hidden="true"/></span><b><i className={styles.vt4} aria-hidden="true"/></b><span><i className={styles.vt5} aria-hidden="true"/></span><b><i className={styles.vt6} aria-hidden="true"/></b><span><i className={styles.vt7} aria-hidden="true"/></span><b><i className={styles.vt8} aria-hidden="true"/></b></div></div></div>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.headSplit}><div><h2>Free Online Video Editing Tools</h2></div>
   <p>Beyond video to text, use Video Cropper for vertical framing, Green Screen Remover for background swaps, and Video Compressor or Compress MP4 for smaller exports. Try the video compressor for Discord and keep your original file until you check the copy.</p></div>
   <div className={styles.grid2}>
    <article className={styles.card}><div className={styles.cardHead}><span>VIDEO CROPPER</span><h3>Create clips from a video for Instagram, YouTube &amp; TikTok?</h3><p>Reframe a landscape shot without stretching the subject.</p></div>
     <div className={styles.pair}><figure><img src={IMG_a856ef8e} alt="Humpback whale in deep blue water"/><figcaption>BEFORE · 16:9</figcaption></figure><figure className={styles.vertical}><img src={IMG_a856ef8e} alt="Humpback whale cropped vertical"/><figcaption>AFTER · 9:16</figcaption></figure></div>
<Link className={styles.btnWide} href="/video-cropper">Try Video Cropper →</Link></article>
    <article className={styles.card}><div className={styles.cardHead}><span className={styles.labelGreen}>GREEN SCREEN REMOVER</span><h3>Want to remove or replace a green screen background?</h3><p>Keep the buoy and replace only the green background.</p></div>
     <div className={styles.pair}><figure className={styles.green}><img className={styles.buoy} src={IMG_7cc3e034} alt="Orange buoy against a green screen"/><figcaption>BEFORE · GREEN SCREEN</figcaption></figure><figure><img src={IMG_f14163b8} alt="Mountain lake replacement background"/><img className={styles.buoyOver} src={IMG_7cc3e034} alt="Orange buoy over lake"/><figcaption>AFTER · NEW BACKGROUND</figcaption></figure></div>
<Link className={`${styles.btnWide} ${styles.btnWide}`} href="/free-green-screen-remover">Try Green Screen Remover →</Link></article>
    <article className={styles.card}><div className={styles.cardHead}><span>VIDEO COMPRESSOR</span><h3>Video file too large to upload, share, or send online?</h3><p>Compare the same sample at the same resolution, with a smaller file.</p></div>
     <div className={styles.pair}><figure><img src={IMG_d60375ed} alt="Waterfall sample frame"/><em>915.3 KiB</em><figcaption>BEFORE · SOURCE MP4</figcaption></figure><figure><img src={IMG_ca6e87f0} alt="Waterfall compressed frame"/><em>217.6 KiB</em><figcaption>AFTER · BALANCED MP4</figcaption></figure></div>
<Link className={styles.btnWide} href="/video-compressor">Try Video Compressor →</Link></article>
    <article className={styles.card}><div className={styles.cardHead}><span>AI EYE CORRECTION</span><h3>Reading from a script while recording a talking-head video?</h3><p>Redirect off-camera eye gaze straight into the lens naturally.</p></div>
     <div className={styles.pair}><figure><img src={IMG_eyeBefore} alt="Man looking down at a script off-camera"/><figcaption>BEFORE · OFF-CAMERA GAZE</figcaption></figure><figure><img src={IMG_eyeAfter} alt="Man looking directly into the camera"/><figcaption>AFTER · EYE CONTACT FIXED</figcaption></figure></div>
<Link className={styles.btnWide} href="/ai-eye-contact">Try AI Eye Correction →</Link></article>
   </div>
   <p className={styles.disclaimer}>These are visual demos, not file uploaders. File sizes are measured from a short example encode; your results will vary.</p>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}><div className={styles.headSplit}><div><Eyebrow>AUDIO &amp; SUBTITLE TOOLS</Eyebrow><h2>Free Audio to Text &amp; Online Subtitle Tools</h2></div>
   <p>Transcribe voice recordings, sync song lyrics, shift out-of-sync timestamps, and convert SRT to VTT right in your browser—no sign-up required. Choose a dedicated audio or subtitle utility below to fix and export clean caption files in seconds.</p></div>
   <div className={styles.taskGrid}>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/free-audio-to-text-converter-online" /></div><span>AUDIO TO TEXT</span><h3>Free Audio to Text Converter Online</h3><p>Transcribe MP3, WAV, M4A, or voice recordings into editable text, SRT, or VTT files.</p><Link className={styles.btnWide} href="/free-audio-to-text-converter-online">Convert Audio to Text →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/lyrics-to-captions" /></div><span>LYRICS GENERATOR</span><h3>Song Lyrics to Timed Captions (SRT/VTT)</h3><p>Sync MP3 or WAV song lyrics into timed subtitle cues for lyric videos and social clips.</p><Link className={styles.btnWide} href="/lyrics-to-captions">Sync Lyrics to Captions →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/srt-timing-adjuster" /></div><span>SUBTITLE SHIFTER</span><h3>SRT Timing Adjuster &amp; Sync Fixer</h3><p>Shift subtitle delay forward or backward in milliseconds to fix out-of-sync captions.</p><Link className={styles.btnWide} href="/srt-timing-adjuster">Fix SRT Timing →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/srt-to-vtt" /></div><span>SUBTITLE CONVERTER</span><h3>Free SRT to VTT Converter Online</h3><p>Convert SubRip (.srt) subtitle files into WebVTT (.vtt) format for HTML5 web players.</p><Link className={styles.btnWide} href="/srt-to-vtt">Convert SRT to VTT →</Link></article>
   </div></div></section>

  <section className={`${styles.section} ${styles.swSection}`}><div className={`${styles.wrap} ${styles.center}`}>
   <span className={styles.swPill}>⚡ AENURAL AUTO CAPTION STUDIO</span>
   <h2>From Raw Video to Styled Captions in 3 Simple Steps</h2>
   <p className={styles.swDesc}>AI captions, silence removal, and filler word cleanup right in your browser — no Premiere Pro, plugins, or sign-up required.</p>
   <Link className={styles.swBtn} href="/auto-caption-generator">Open Auto Caption Studio →</Link>
   <div className={styles.swMock} data-nosnippet>
    <div className={styles.swTopBar} aria-hidden="true"><span className={styles.swSpark}><i className={styles.vt9} aria-hidden="true"/></span><div><strong><i className={styles.vt10} aria-hidden="true"/></strong></div></div>
    <div className={styles.swCols}>
     <div className={styles.swTranscript} aria-hidden="true">
      <div className={styles.swColHead}><span className={styles.swDocIcon}><i className={styles.vt11} aria-hidden="true"/></span><strong><i className={styles.vt12} aria-hidden="true"/></strong><span><i className={styles.vt13} aria-hidden="true"/></span><span><i className={styles.vt14} aria-hidden="true"/></span></div>
      <ul className={styles.swLines}><li><span><i className={styles.vt15} aria-hidden="true"/></span><i className={styles.vt16} aria-hidden="true"/></li><li><span><i className={styles.vt17} aria-hidden="true"/></span><i className={styles.vt18} aria-hidden="true"/></li><li><span><i className={styles.vt19} aria-hidden="true"/></span><i className={styles.vt20} aria-hidden="true"/></li><li className={styles.swLineOn}><span><i className={styles.vt21} aria-hidden="true"/></span><i className={styles.vt22} aria-hidden="true"/></li><li><span><i className={styles.vt23} aria-hidden="true"/></span><i className={styles.vt24} aria-hidden="true"/></li><li><span><i className={styles.vt25} aria-hidden="true"/></span><i className={styles.vt26} aria-hidden="true"/></li><li><span><i className={styles.vt27} aria-hidden="true"/></span><i className={styles.vt28} aria-hidden="true"/></li><li><span><i className={styles.vt29} aria-hidden="true"/></span><i className={styles.vt30} aria-hidden="true"/></li><li><span><i className={styles.vt31} aria-hidden="true"/></span><i className={styles.vt32} aria-hidden="true"/></li><li><span><i className={styles.vt33} aria-hidden="true"/></span><i className={styles.vt34} aria-hidden="true"/></li><li><span><i className={styles.vt35} aria-hidden="true"/></span><i className={styles.vt36} aria-hidden="true"/></li><li><span><i className={styles.vt37} aria-hidden="true"/></span><i className={styles.vt38} aria-hidden="true"/></li><li><span><i className={styles.vt39} aria-hidden="true"/></span><i className={styles.vt40} aria-hidden="true"/></li><li><span><i className={styles.vt41} aria-hidden="true"/></span><i className={styles.vt42} aria-hidden="true"/></li><li><span><i className={styles.vt43} aria-hidden="true"/></span><i className={styles.vt44} aria-hidden="true"/></li></ul>
      <p className={styles.swHint}><i className={styles.vt45} aria-hidden="true"/></p>
     </div>
     <div className={styles.swCenter} aria-hidden="true">
      <div className={styles.swPortrait}><img src={IMG_63488541} alt=""/><b className={styles.swWordPill}><i className={styles.vt46} aria-hidden="true"/><mark><i className={styles.vt47} aria-hidden="true"/></mark></b>
       <div className={styles.swPlayer}><span><i className={styles.vt48} aria-hidden="true"/></span><i className={styles.swTrack}><em/></i><span><i className={styles.vt49} aria-hidden="true"/></span></div>
      </div>
     </div>
     <aside className={styles.swPanel}>
      <div className={styles.swFeat} aria-hidden="true"><div className={styles.swFeatTop}><strong><svg className={styles.swCrown} viewBox="0 0 24 24" width="18" height="18" fill="#f5b301" aria-hidden="true"><path d="M3 18h18l-1.5-9L14 13l-2-6-2 6-5.5-4L3 18Zm0 2h18v2H3v-2Z"/></svg><span className={styles.swFeatTitle}><i className={styles.vt50} aria-hidden="true"/></span></strong></div><p><i className={styles.vt51} aria-hidden="true"/></p><div className={styles.swSegment}><span className={styles.swSegOn}><i className={styles.vt52} aria-hidden="true"/></span><span><i className={styles.vt53} aria-hidden="true"/></span><span><i className={styles.vt54} aria-hidden="true"/></span></div><div className={styles.swPreset}><span><i className={styles.vt55} aria-hidden="true"/></span><span className={styles.swDots2}><i className={styles.swDotW}/><i className={styles.swDotY}/><i className={styles.swDotB}/></span></div></div>
      <div className={styles.swStyles} aria-hidden="true"><div className={styles.swStylesHead}><strong><i className={styles.vt56} aria-hidden="true"/></strong><em><i className={styles.vt57} aria-hidden="true"/></em></div>
       <div className={styles.swStyleCard}><div className={`${styles.swStylePreview} ${styles.swStylePop}`}><mark><i className={styles.vt58} aria-hidden="true"/></mark></div><div className={styles.swStyleMeta}><strong><i className={styles.vt59} aria-hidden="true"/></strong><em><i className={styles.vt60} aria-hidden="true"/></em></div></div>
      </div>
      <div className={styles.swFeat} aria-hidden="true"><div className={styles.swFeatTop}><strong><span className={styles.swFeatIcon}><i className={styles.vt61} aria-hidden="true"/></span><i className={styles.vt62} aria-hidden="true"/></strong></div><em className={`${styles.swBadge} ${styles.swBadgeBlue}`}><i className={styles.vt63} aria-hidden="true"/></em><p><i className={styles.vt64} aria-hidden="true"/></p></div>
      <div className={styles.swFeat} aria-hidden="true"><div className={styles.swFeatTop}><strong><span className={styles.swFeatIcon}><i className={styles.vt65} aria-hidden="true"/></span><i className={styles.vt66} aria-hidden="true"/></strong></div><div className={styles.swFillers}><span><i className={styles.vt67} aria-hidden="true"/></span><span><i className={styles.vt68} aria-hidden="true"/></span><span><i className={styles.vt69} aria-hidden="true"/></span></div><p><i className={styles.vt70} aria-hidden="true"/></p></div>
      <Link className={styles.swApply} href="/auto-caption-generator">Try Free in Browser →</Link>
     </aside>
    </div>
   </div>
   <ol className={styles.swSteps}><li><b>01</b><div><strong>Upload or Drop Your Clip</strong><p>Supports MP4, MOV, and WebM with local browser processing.</p></div></li>
   <li><b>02</b><div><strong>Edit Transcript &amp; Clean Audio</strong><p>Fix wording live, adjust font/stroke/safe zones, and cut dead air or filler words on a dedicated CC track.</p></div></li>
   <li><b>03</b><div><strong>Export Video or Subtitles</strong><p>Render burned-in captioned videos (MP4/WebM) or download clean SRT, VTT, and TXT files in one click.</p></div></li></ol>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.ctaBand}><div><Eyebrow>CHOOSE YOUR WORKFLOW</Eyebrow><h2>Ready for the next edit?</h2>
   <p>Choose the browser workflow for a short clip, or use Source Window when you are already editing in Premiere Pro. Start with the task you need to finish.</p></div>
   <div className={styles.actions}><Link className={styles.btn} href="/source-window">Premiere Captions →</Link><Link className={styles.btnGhost} href="/auto-caption-generator">Browser Captions →</Link></div></div>
   <div className={styles.bestHead}><Eyebrow>QUICK START</Eyebrow><h2>Best tools to start with</h2></div>
   <div className={styles.grid3}>
    <article className={styles.bestCard}><div className={styles.bestIcon}><MenuToolTile href="/auto-caption-generator" /></div><span className={styles.bestCat}>BROWSER CAPTIONS</span><h3>Need captions for short videos?</h3><p>Turn spoken speech into styled captioned video, SRT, or VTT exports right in your browser.</p><span className={`${styles.bestPill} ${styles.pillGreen}`}>MP4 · SRT · VTT</span><Link className={styles.btnWide} href="/auto-caption-generator">Try Auto Caption Generator →</Link></article>
    <article className={styles.bestCard}><div className={styles.bestIcon}><MenuToolTile href="/free-audio-to-text-converter-online" /></div><span className={styles.bestCat}>AUDIO TOOLS</span><h3>Transcribing an audio recording?</h3><p>Convert interviews and voice recordings into editable TXT, SRT, or VTT transcripts fast.</p><span className={`${styles.bestPill} ${styles.pillAmber}`}>TXT · SRT · VTT</span><Link className={styles.btnWide} href="/free-audio-to-text-converter-online">Try Audio to Text →</Link></article>
    <article className={styles.bestCard}><div className={styles.bestIcon}><MenuToolTile href="/subtitle-translator-online-free" /></div><span className={styles.bestCat}>SUBTITLE TRANSLATOR</span><h3>Need subtitles in another language?</h3><p>Translate SRT subtitle files into 100 languages, timings unchanged, free in your browser.</p><span className={`${styles.bestPill} ${styles.pillPurple}`}>SRT · 100 LANGUAGES</span><Link className={styles.btnWide} href="/subtitle-translator-online-free">Try Subtitle Translator →</Link></article>
   </div>
   <p className={styles.bestNote}>Also explore Video Compressor, Video Cropper, AI Eye Contact, and Green Screen Remover.<br/>An AI video transcriber saves typing time—always review names, wording, and timing.</p>
  </div></section>

  <section className={styles.section}><div className={styles.wrap}>
   <div className={styles.headSplit}><div><Eyebrow>Free Video Editing Toolkit</Eyebrow><h2>Explore the AENural tools directory</h2><p>AENural’s free tools grouped by task:</p></div>
   <label className={styles.search}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a tool..."/></label></div>
   <div className={styles.directory}><div className={styles.tabs}>{cats.map(c=><button key={c.id} className={cat===c.id?styles.tabOn:""} onClick={()=>setCat(c.id)}>{c.label}</button>)}</div>
    <div className={styles.dirBody}><div className={styles.dirFeature}><img src={IMG_a856ef8e} alt="Humpback whale in deep blue water"/><span className={styles.cropBox}/><Eyebrow>EXAMPLE</Eyebrow><h3>Reframe or shrink a clip</h3><p>The same coastal shot becomes a vertical cut or a smaller shareable file.</p><Link href="/video-cropper">Try Video Cropper ↗</Link></div>
    <div><h3>{active.label}</h3><div className={styles.toolGrid}>{shown.map(([t,h])=><Link key={h} href={h}>{t}<span>↗</span></Link>)}</div></div></div></div>
   <div className={styles.toolkit}><div><Eyebrow>THE AENURAL EDITING TOOLKIT</Eyebrow><h2>A toolkit for the next edit</h2>
   <p>AENural brings caption generation, audio transcription, subtitle editing, video preparation and image utilities together. Check the directory for tools available now; development plans do not imply a release date.</p></div>
   <Link className={styles.btn} href="/tools">See All Free Tools →</Link></div>
  </div></section>

  <section className={`${styles.section} ${styles.faqSection}`}><div className={`${styles.wrap} ${styles.center}`}>
   <Eyebrow>HELP DESK</Eyebrow><h2>Frequently asked questions</h2>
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
