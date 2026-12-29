"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/site/page-link";
import { MenuToolTile } from "@/components/site/free-tools-menu";
import styles from "./home-design-sections.module.css";
import { CaptionStyleShowcase } from "@/features/caption-studio/caption-entry";
import { SUBTITLE_LANGUAGES } from "@/features/local-asr/translation-core";
import { FLAG_SVG, LANGUAGE_FLAG_COUNTRY } from "@/features/srt-translator/language-flags";

const cats = [
 { id:"video", label:"Video", tools:[["Video Compressor","/video-compressor"],["Video Cropper","/video-cropper"],["Compress Video to 10MB","/compress-video-to-10mb"],["Compress MP4","/compress-mp4"],["Reduce Video File Size","/reduce-video-file-size"],["Compress Video for WhatsApp","/compress-video-for-whatsapp"],["MOV Compressor","/mov-compressor"]] },
 { id:"audio", label:"Audio & AI", tools:[["Audio to Text","/free-audio-to-text-converter-online"],["AI Caption Generator Studio","/auto-caption-generator"],["AI Eye Contact","/ai-eye-contact"],["Podcast to Captions","/podcast-to-captions"],["Lyrics to Captions","/lyrics-to-captions"]] },
 { id:"subtitle", label:"Subtitle editing", tools:[["SRT Editor","/srt-editor-online"],["SRT Timing Adjuster","/srt-timing-adjuster"],["SRT Merger","/srt-merger"],["SRT Splitter","/srt-splitter"],["Subtitle Sync Fixer","/subtitle-sync-fixer"],["Subtitle Overlap Fixer","/subtitle-overlap-fixer"]] },
 { id:"convert", label:"Convert formats", tools:[["SRT to VTT","/srt-to-vtt"],["VTT to SRT","/vtt-to-srt"],["SRT to TXT","/srt-to-txt"],["ASS to SRT","/ass-to-srt"],["SRT to ASS","/srt-to-ass"],["SBV to SRT","/sbv-to-srt"],["SRT to SBV","/srt-to-sbv"],["SRT to MP4","/srt-to-mp4"],["SRT to JSON","/srt-to-json"],["VTT to TXT","/vtt-to-txt"]] },
 { id:"images", label:"Images & backgrounds", tools:[["Compress Image to 20KB","/compress-image-to-20kb"],["Green Screen Remover","/free-green-screen-remover"]] },
] as const;

const faqGroups = [
 { id:"files", n:"01", title:"Files & limits", meta:"MP4 / MOV / WEBM", items:[["What is AENural?","AENural makes captions, subtitles and transcripts for video in 101 languages, with no install and no account required to start."],["Which video and audio formats are supported?","MP4, MKV, MOV, WebM, MP3, WAV and other common formats are supported in the browser."],["Can I paste a YouTube link to transcribe it?","No. Download the video or audio first, then upload the file to AENural."]] },
 { id:"captions", n:"02", title:"Captions & text", meta:"SPEECH · SUBTITLES", items:[["How do I transcribe a video to text for free?","Upload your video to the AI Caption Generator Studio, generate word-timed captions, review the transcript, then download it as TXT, SRT or VTT."],["Can I convert MP3 audio to text online?","Yes. Upload an MP3 or other audio file and AENural turns the speech into editable, word-timed text."],["Can I generate subtitles from a video automatically?","Yes. AENural creates styled, word-timed auto captions that you can edit, translate and export with your video or download as SRT and VTT."],["How accurate is the AI transcription?","AENural uses advanced AI speech recognition to create word-timed transcripts. Clear audio gives the best results, and names, numbers and technical terms can be reviewed and edited before download."]] },
 { id:"export", n:"03", title:"Export", meta:"SRT / VTT / TXT", items:[["Can I translate the transcript or subtitles?","Yes. Translate captions inside the Studio, or download the SRT file and translate it with the Subtitle Translator."],["Do I need to install software or create an account?","No. AENural works in your browser, and you can start without an account."]] },
] as const;

function Eyebrow({children}:{children:React.ReactNode}){return <span className={styles.eyebrow}>{children}</span>}

const marqueeTools = [
 ...cats.flatMap(c=>c.tools.map(([title,href])=>({title,href,cat:c.label}))),
 {title:"Subtitle Translator",href:"/subtitle-translator-online-free",cat:"Subtitle editing"},
];
const marqueeTags: Record<string,string> = {
 "/video-compressor":"MP4 · MOV","/video-cropper":"9:16 · 1:1","/compress-video-to-10mb":"10MB · MP4","/compress-mp4":"MP4 · HD","/reduce-video-file-size":"MP4 · MOV","/compress-video-for-whatsapp":"MP4 · WA","/mov-compressor":"MOV · MP4",
 "/free-audio-to-text-converter-online":"MP3 · TXT","/auto-caption-generator":"SRT · VTT","/ai-eye-contact":"AI · 60FPS","/podcast-to-captions":"MP3 · SRT","/lyrics-to-captions":"LRC · SRT",
 "/srt-editor-online":"SRT · EDIT","/srt-timing-adjuster":"SRT · SYNC","/srt-merger":"SRT · MERGE","/srt-splitter":"SRT · SPLIT","/subtitle-sync-fixer":"SRT · SYNC","/subtitle-overlap-fixer":"SRT · FIX",
 "/srt-to-vtt":"SRT · VTT","/vtt-to-srt":"VTT · SRT","/srt-to-txt":"SRT · TXT","/ass-to-srt":"ASS · SRT","/srt-to-ass":"SRT · ASS","/sbv-to-srt":"SBV · SRT","/srt-to-sbv":"SRT · SBV","/srt-to-mp4":"SRT · MP4","/srt-to-json":"SRT · JSON","/vtt-to-txt":"VTT · TXT",
 "/compress-image-to-20kb":"JPG · 20KB","/free-green-screen-remover":"AI · MP4","/subtitle-translator-online-free":"SRT · 100 LANGS",
};
function ToolsMarquee(){
 const viewportRef=useRef<HTMLDivElement>(null);
 const trackRef=useRef<HTMLDivElement>(null);
 const suppressClickUntil=useRef(0);
 useEffect(()=>{
  const viewport=viewportRef.current, track=trackRef.current;
  if(!viewport||!track) return;
  const group=track.children[0] as HTMLElement|undefined;
  const duplicateGroup=track.children[1] as HTMLElement|undefined;
  if(!group) return;
  // Loop distance is the exact distance between the two copies, not a
  // guessed group width: if the copies ever sit closer than one full
  // set, wrapping by group width would overlay duplicate cards on the
  // first set (overlapping text/buttons). offsetLeft is layout px in
  // the same space as the translate3d offset.
  const measureLoop=()=>{const a=group.getBoundingClientRect();if(!duplicateGroup)return Math.max(1,a.width);const b=duplicateGroup.getBoundingClientRect();return Math.max(1,b.left-a.left);};
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let loop=measureLoop();
  // Offset always kept in [-loop, 0): increasing = cards move left-to-right,
  // wrapping by one full set is invisible because the set is duplicated.
  let offset=-loop;
  let velocity=0; // px/s, eases back to auto speed after a drag (momentum)
  let dragging=false, hoverPaused=false, focusPaused=false, suppressHover=false, suppressFocus=false;
  let startX=0, startOffset=0, moved=0, lastX=0, lastT=0, dragVelocity=0;
  let activePointerId:number|null=null, pointerCaptured=false;
  let raf=0, lastFrame=performance.now();
  const wrap=(x:number)=>{ const m=((x%loop)+loop)%loop; return m===0?-loop:m-loop; };
  const autoSpeed=()=>reduced.matches?0:loop/75; // same pace as old 75s CSS loop
  const apply=()=>{ track.style.transform=`translate3d(${offset.toFixed(2)}px,0,0)`; };
  const frame=(now:number)=>{
   const dt=Math.min(50,now-lastFrame)/1000; lastFrame=now;
   if(!dragging){
    const target=(hoverPaused||focusPaused)?0:autoSpeed();
    // Gentle momentum: velocity decays smoothly toward the auto speed,
    // so release never jumps and direction eases back to left-to-right.
    velocity+=(target-velocity)*(1-Math.exp(-dt/0.55));
    if(Math.abs(velocity)>0.01){ offset=wrap(offset+velocity*dt); apply(); }
   }
   raf=requestAnimationFrame(frame);
  };
  const measure=()=>{ const next=measureLoop(); if(next>0&&next!==loop){ offset=wrap(offset*(next/loop)); loop=next; offset=wrap(offset); apply(); } };
  const ro=new ResizeObserver(measure); ro.observe(group); if(duplicateGroup) ro.observe(duplicateGroup); ro.observe(track);
  const onDown=(e:PointerEvent)=>{
   if(e.pointerType==="mouse"&&e.button!==0) return;
   dragging=true; moved=0; startX=lastX=e.clientX; startOffset=offset;
   lastT=performance.now(); dragVelocity=0; velocity=0;
   activePointerId=e.pointerId; pointerCaptured=false;
   // Do NOT capture the pointer yet: capturing on pointerdown retargets
   // the following click to the viewport, so the card <a href> (including
   // its Open Tool button) never receives it and the tool page does not
   // open. Capture only once this turns into a real drag (see onMove).
  };
  const onMove=(e:PointerEvent)=>{
   if(!dragging||e.pointerId!==activePointerId) return;
   const dx=e.clientX-startX; moved=Math.max(moved,Math.abs(dx));
   if(moved>6&&!pointerCaptured){
    try{ viewport.setPointerCapture(e.pointerId); pointerCaptured=true; }catch{ /* pointer already gone */ }
    viewport.dataset.dragging="true";
   }
   // Keep the card still under the pointer until the drag threshold, so a
   // plain click lands on the same link it started on; after that, drag
   // follows the pointer (minus the threshold, so there is no jump).
   if(moved>6) offset=wrap(startOffset+dx-Math.sign(dx)*6);
   apply();
   const now=performance.now(), dt=(now-lastT)/1000;
   if(dt>0){ dragVelocity=0.75*dragVelocity+0.25*((e.clientX-lastX)/dt); lastX=e.clientX; lastT=now; }
  };
  const endDrag=(cancelled:boolean)=>{
   if(!dragging) return;
   dragging=false; delete viewport.dataset.dragging;
   if(pointerCaptured&&activePointerId!==null&&viewport.hasPointerCapture(activePointerId)){
    viewport.releasePointerCapture(activePointerId);
   }
   activePointerId=null; pointerCaptured=false;
   if(moved>6) suppressClickUntil.current=performance.now()+350;
   // Resume on release even while still hovering (Faisal, 23 Dec 2026);
   // hover-pause only reapplies after the pointer leaves and re-enters.
   suppressHover=true; hoverPaused=false; suppressFocus=true; focusPaused=false;
   velocity=cancelled||reduced.matches?0:Math.max(-1400,Math.min(1400,dragVelocity));
  };
  const onUp=(e:PointerEvent)=>{ if(e.pointerId===activePointerId) endDrag(false); };
  const onCancel=(e:PointerEvent)=>{ if(e.pointerId===activePointerId) endDrag(true); };
  const onEnter=(e:PointerEvent)=>{ if(e.pointerType==="mouse"&&!dragging&&!suppressHover) hoverPaused=true; };
  const onLeave=()=>{ hoverPaused=false; suppressHover=false; };
  const onFocusIn=()=>{ if(!suppressFocus) focusPaused=true; };
  const onFocusOut=()=>{ focusPaused=false; suppressFocus=false; };
  apply();
  requestAnimationFrame(measure);
  if(document.fonts?.ready)document.fonts.ready.then(()=>measure()).catch(()=>{});
  raf=requestAnimationFrame(frame);
  viewport.addEventListener("pointerdown",onDown);
  viewport.addEventListener("pointermove",onMove);
  viewport.addEventListener("pointerup",onUp);
  viewport.addEventListener("pointercancel",onCancel);
  viewport.addEventListener("pointerenter",onEnter);
  viewport.addEventListener("pointerleave",onLeave);
  viewport.addEventListener("focusin",onFocusIn);
  viewport.addEventListener("focusout",onFocusOut);
  return ()=>{
   cancelAnimationFrame(raf); ro.disconnect();
   viewport.removeEventListener("pointerdown",onDown);
   viewport.removeEventListener("pointermove",onMove);
   viewport.removeEventListener("pointerup",onUp);
   viewport.removeEventListener("pointercancel",onCancel);
   viewport.removeEventListener("pointerenter",onEnter);
   viewport.removeEventListener("pointerleave",onLeave);
   viewport.removeEventListener("focusin",onFocusIn);
   viewport.removeEventListener("focusout",onFocusOut);
  };
 },[]);
 const onClickCapture=(e:React.MouseEvent)=>{
  if(performance.now()<suppressClickUntil.current){ e.preventDefault(); e.stopPropagation(); }
 };
 return <section className={`${styles.section} ${styles.marqueeSection}`} aria-label="All AENural tools"><div className={styles.wrap}><div className={styles.marqueePanel}>
  <div className={styles.marqueeHead}><span className={styles.marqueePill}>ALL TOOLS</span><h2>Every AENural tool, ready for your next edit</h2><p>Captions, subtitles, video, audio and image tools — free in your browser.</p></div>
  <div className={styles.marqueeViewport} ref={viewportRef} onClickCapture={onClickCapture} onDragStart={e=>e.preventDefault()}><div className={styles.marqueeTrack} ref={trackRef}>
   {[0,1].map(copy=>{const duplicate=copy===1; return <div key={copy} className={styles.marqueeGroup} aria-hidden={duplicate?true:undefined}>
    {marqueeTools.map(t=><Link key={copy+t.href} className={styles.marqueeCard} href={t.href} tabIndex={duplicate?-1:undefined} draggable={false}><span className={styles.marqueeIcon}><MenuToolTile href={t.href}/></span><span className={styles.marqueeTag} aria-hidden="true">★ {marqueeTags[t.href]}</span><span className={styles.marqueeCat}>{t.cat}</span><strong>{t.title}</strong><span className={styles.marqueeArrow} aria-hidden="true">Open Tool →</span></Link>)}
   </div>;})}
  </div></div>
 </div></div></section>;
}

export function HomeDesignSections(){
 const [faq,setFaq]=useState("all"); const [openFaq,setOpenFaq]=useState("What is AENural?");
 return <div className={styles.root}>
  <section className={`${styles.section} ${styles.videoSection}`}><div className={styles.wrap}>
   <div className={styles.headSplit}><div><Eyebrow>VIDEO EDITING TOOLS</Eyebrow><h2>Free Online Video Editing Tools</h2></div>
   </div>
   <div className={styles.taskGrid}>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/video-cropper" /></div><span>VIDEO CROPPER</span><h3>Crop Video for Reels &amp; TikTok</h3><p>Reframe horizontal clips to 9:16 or 1:1 online without stretching or quality loss.</p><Link className={styles.openTool} href="/video-cropper">Crop Video Online →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/free-green-screen-remover" /></div><span>GREEN SCREEN REMOVER</span><h3>Remove Green Screen Background Free</h3><p>Key out green or blue backgrounds in your browser with clean, sharp edges.</p><Link className={styles.openTool} href="/free-green-screen-remover">Remove Green Screen →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/video-compressor" /></div><span>VIDEO COMPRESSOR</span><h3>Compress Video File Size Online</h3><p>Shrink MP4 and MOV videos for Discord, WhatsApp, and email while keeping HD clarity.</p><Link className={styles.openTool} href="/video-compressor">Compress Video Free →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/ai-eye-contact" /></div><span>AI EYE CONTACT</span><h3>Fix Eye Contact in Videos with AI</h3><p>Redirect off-camera script reading into natural, direct lens gaze in seconds.</p><Link className={styles.openTool} href="/ai-eye-contact">Fix Eye Contact →</Link></article>
   </div>
  </div></section>
  <ToolsMarquee/>

  <section className={`${styles.section} ${styles.audioHeadSection}`}><div className={styles.wrap}><div className={styles.headSplit}><div><Eyebrow>AUDIO &amp; SUBTITLE TOOLS</Eyebrow><h2>Free Audio to Text &amp; Subtitle Tools</h2></div>
   </div>
   <div className={styles.taskGrid}>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/free-audio-to-text-converter-online" /></div><span>AUDIO TO TEXT</span><h3>Free Audio to Text Converter Online</h3><p>Transcribe MP3, WAV, M4A, or voice recordings into editable text, SRT, or VTT files.</p><Link className={styles.openTool} href="/free-audio-to-text-converter-online">Convert Audio to Text →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/lyrics-to-captions" /></div><span>LYRICS GENERATOR</span><h3>Song Lyrics to Timed Captions (SRT/VTT)</h3><p>Sync MP3 or WAV song lyrics into timed subtitle cues for lyric videos and social clips.</p><Link className={styles.openTool} href="/lyrics-to-captions">Sync Lyrics to Captions →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/srt-timing-adjuster" /></div><span>SUBTITLE SHIFTER</span><h3>SRT Timing Adjuster &amp; Sync Fixer</h3><p>Shift subtitle delay forward or backward in milliseconds to fix out-of-sync captions.</p><Link className={styles.openTool} href="/srt-timing-adjuster">Fix SRT Timing →</Link></article>
     <article className={styles.task}><div className={styles.taskIcon}><MenuToolTile href="/srt-to-vtt" /></div><span>SUBTITLE CONVERTER</span><h3>Free SRT to VTT Converter Online</h3><p>Convert SubRip (.srt) subtitle files into WebVTT (.vtt) format for HTML5 web players.</p><Link className={styles.openTool} href="/srt-to-vtt">Convert SRT to VTT →</Link></article>
   </div></div></section>

  <section className={`${styles.section} ${styles.whatSection}`}><div className={styles.wrap}>
   <div className={`${styles.split} ${styles.whatSplit}`}><div><span className={styles.whatPill}><i aria-hidden="true"/>AENURAL CAPTION STUDIO</span><h2>What does AENural's <span className={styles.whatBlue}>AI Caption</span> Generator Studio Do?</h2><p>AENural brings free auto caption generator studio that helps video editors around the world with video to text, captions and free online video editing right to your browser, no sign-up required. Drop in your video and use the studio as a video transcript generator to turn spoken audio into editable captions. Fix wording and timing, style captions, preview, translate subtitles and export SRT, VTT, or captioned video.</p><Link className={styles.whatBtn} href="/auto-caption-generator">Try AI Caption Generator Studio →</Link></div>
   <div className={styles.whatShowcase}><CaptionStyleShowcase /></div>
</div>
  </div></section>

  <section className={`${styles.section} ${styles.bestSection}`}><div className={styles.wrap}>
   <div className={styles.bestHead}><Eyebrow>QUICK START</Eyebrow><h2>Best tools to start with</h2></div>
   <div className={styles.grid3}>
    <article className={styles.bestCard}><div className={styles.bestTop}><div className={styles.bestIcon}><MenuToolTile href="/auto-caption-generator" /></div><span className={`${styles.bestPill} ${styles.pillGreen}`}>MP4 · SRT · VTT</span></div><span className={styles.bestCat}>VIDEO CAPTIONS</span><h3>AI Caption Generator Studio</h3><p>Turn spoken speech into styled captioned video, SRT, or VTT exports automatically in your browser.</p><Link className={styles.openTool} href="/auto-caption-generator">Open Tool →</Link></article>
    <article className={styles.bestCard}><div className={styles.bestTop}><div className={styles.bestIcon}><MenuToolTile href="/free-audio-to-text-converter-online" /></div><span className={`${styles.bestPill} ${styles.pillAmber}`}>TXT · SRT · VTT</span></div><span className={styles.bestCat}>AUDIO TRANSCRIPTION</span><h3>Audio to Text Converter</h3><p>Transcribe interviews and voice recordings into editable text and subtitle files.</p><Link className={styles.openTool} href="/free-audio-to-text-converter-online">Open Tool →</Link></article>
    <article className={styles.bestCard}><div className={styles.bestTop}><div className={styles.bestIcon}><MenuToolTile href="/subtitle-translator-online-free" /></div><span className={`${styles.bestPill} ${styles.pillPurple}`}>SRT · 100 LANGS</span></div><span className={styles.bestCat}>SUBTITLE TRANSLATOR</span><h3>Subtitle Translator</h3><p>Translate SRT subtitle files into 100+ languages while keeping exact timing.</p><Link className={styles.openTool} href="/subtitle-translator-online-free">Open Tool →</Link></article>
   </div>
  </div></section>



  <section className={`${styles.section} ${styles.flagsSection}`}><div className={`${styles.wrap} ${styles.center}`}>
   <Eyebrow>SUBTITLE TRANSLATOR</Eyebrow><h2>Translate subtitles into 100+ languages</h2>
   <p className={styles.flagsSub}>Upload an SRT file and translate it into any of these languages — timings stay exactly the same. Pick a flag to start.</p>
   <div className={styles.flagsGrid}>
    {SUBTITLE_LANGUAGES.map((lang)=>{const svg=FLAG_SVG[LANGUAGE_FLAG_COUNTRY[lang.code]??""];return <Link key={lang.code} className={styles.flagLink} href={`/subtitle-translator-online-free?lang=${lang.code}`} title={lang.name} aria-label={`Translate subtitles into ${lang.name}`}>{svg?<span className={styles.flagImg} aria-hidden="true" dangerouslySetInnerHTML={{__html:svg}}/>:<span className={styles.flagFallback} aria-hidden="true">{lang.code.toUpperCase()}</span>}</Link>})}
   </div>
  </div></section>

  <section className={`${styles.section} ${styles.faqSection}`}><div className={`${styles.wrap} ${styles.center}`}>
   <Eyebrow>HELP DESK</Eyebrow><h2>Frequently asked questions</h2>
   <div className={styles.faqTabs} role="group" aria-label="FAQ categories">
    {[["all","All"],["files","Files"],["captions","Captions"],["export","Export"]].map(([id,label])=><button key={id} type="button" aria-pressed={faq===id} className={faq===id?styles.faqTabOn:""} onClick={()=>setFaq(id)}>{label}</button>)}
   </div>
   <div className={styles.faqCard}>
    {faqGroups.filter(g=>faq==="all"||faq===g.id).flatMap(g=>g.items.map(([qq,a])=>(
     <div key={qq} className={styles.faqItem}>
      <button className={styles.faqQ} aria-expanded={openFaq===qq} onClick={()=>setOpenFaq(openFaq===qq?"":qq)}>
       <span className={styles.faqQText}>{qq}</span>
       <span className={`${styles.faqToggle} ${openFaq===qq?styles.faqToggleOpen:""}`} aria-hidden="true">{openFaq===qq?"−":"+"}</span>
      </button>
      <div className={`${styles.faqAnswerWrap} ${openFaq===qq?styles.faqAnswerWrapOpen:""}`} aria-hidden={openFaq!==qq}><div className={styles.faqAnswerInner}><p className={styles.faqA}>{a}</p></div></div>
     </div>)))}
   </div>
  </div></section>

  <section className={`${styles.section} ${styles.helpSection}`}><div className={styles.wrap}>
   <div className={styles.closing}><div><Eyebrow>AENURAL</Eyebrow><h2>Get help with your next edit</h2>
   <p>For file-format questions, subtitle problems and download guidance, use the Help Center.</p></div>
   <div className={styles.actions}><Link className={styles.btn} href="/help">Visit the Help Center →</Link><Link className={styles.btnGhost} href="/tools">Explore all tools →</Link></div></div>
  </div></section>
 </div>;
}
