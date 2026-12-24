"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/site/page-link";
import { MenuToolTile } from "@/components/site/free-tools-menu";
import styles from "./home-design-sections.module.css";
import { SUBTITLE_LANGUAGES } from "@/features/local-asr/translation-core";
import { FLAG_SVG, LANGUAGE_FLAG_COUNTRY } from "@/features/srt-translator/language-flags";
import { IMG_09ccc7cc, IMG_eyeBefore, IMG_eyeAfter, IMG_63488541, IMG_6660f2f9, IMG_7cc3e034, IMG_a856ef8e, IMG_ca6e87f0, IMG_d60375ed, IMG_f14163b8 } from "./home-v4-images";

const cats = [
 { id:"video", label:"Video", tools:[["Video Compressor","/video-compressor"],["Video Cropper","/video-cropper"],["Compress Video to 10MB","/compress-video-to-10mb"],["Compress MP4","/compress-mp4"],["Reduce Video File Size","/reduce-video-file-size"],["Compress Video for WhatsApp","/compress-video-for-whatsapp"],["MOV Compressor","/mov-compressor"]] },
 { id:"audio", label:"Audio & AI", tools:[["Audio to Text","/free-audio-to-text-converter-online"],["AI Caption Generator Studio","/auto-caption-generator"],["AI Eye Contact","/ai-eye-contact"],["Podcast to Captions","/podcast-to-captions"],["Lyrics to Captions","/lyrics-to-captions"]] },
 { id:"subtitle", label:"Subtitle editing", tools:[["SRT Editor","/srt-editor-online"],["SRT Timing Adjuster","/srt-timing-adjuster"],["SRT Merger","/srt-merger"],["SRT Splitter","/srt-splitter"],["Subtitle Sync Fixer","/subtitle-sync-fixer"],["Subtitle Overlap Fixer","/subtitle-overlap-fixer"]] },
 { id:"convert", label:"Convert formats", tools:[["SRT to VTT","/srt-to-vtt"],["VTT to SRT","/vtt-to-srt"],["SRT to TXT","/srt-to-txt"],["ASS to SRT","/ass-to-srt"],["SRT to ASS","/srt-to-ass"],["SBV to SRT","/sbv-to-srt"],["SRT to SBV","/srt-to-sbv"],["SRT to MP4","/srt-to-mp4"],["SRT to JSON","/srt-to-json"],["VTT to TXT","/vtt-to-txt"]] },
 { id:"images", label:"Images & backgrounds", tools:[["Compress Image to 20KB","/compress-image-to-20kb"],["Green Screen Remover","/free-green-screen-remover"]] },
] as const;

const faqGroups = [
 { id:"files", n:"01", title:"Files & limits", meta:"MP4 / MOV / WEBM", items:[["Is AENural free?","Online tools marked free have no paid plan requirement; each page lists its current limits."],["Which formats work?","The caption tool accepts MP4, MOV and WebM files your browser can decode."],["How long can a clip be?","Up to 2 minutes, 200 MiB and 4K."]] },
 { id:"captions", n:"02", title:"Captions & text", meta:"SPEECH · SUBTITLES", items:[["Can I make plain text from a video?","The browser tool creates timed captions. For plain text, extract the audio and use Audio to Text."],["Does it read text inside the picture?","No. It transcribes speech, not words embedded in frames."],["Will the transcript be perfect?","Yes. But we still recommend to review names, numbers, accents, overlapping voices and technical terms against the recording."]] },
 { id:"export", n:"03", title:"Export & Premiere", meta:"SRT / VTT / WINDOWS", items:[["Can I paste a YouTube link?","The current caption tool lists file upload, not URL import."],["Can I download subtitles?","Yes. Export SRT or VTT, or render a captioned video where browser encoding is supported."]] },
] as const;

function Eyebrow({children}:{children:React.ReactNode}){return <span className={styles.eyebrow}>{children}</span>}

function GetStyledSectionBackup(){
 return (
  <section className={`${styles.section} ${styles.swSection}`}><div className={`${styles.wrap} ${styles.center}`}>
   <span className={styles.swPill}>AENURAL AI CAPTION GENERATOR STUDIO</span>
   <h2>Get Styled Captions on Raw Video Footage</h2>
   <p className={styles.swDesc}>AI captions, silence removal, and filler word cleanup right in your browser — no Premiere Pro, plugins, or sign-up required.</p>
   <Link className={styles.swBtn} href="/auto-caption-generator">Open AI Caption Generator Studio →</Link>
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
 );
}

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
  if(!group) return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let loop=group.offsetWidth||1;
  // Offset always kept in [-loop, 0): increasing = cards move left-to-right,
  // wrapping by one full set is invisible because the set is duplicated.
  let offset=-loop;
  let velocity=0; // px/s, eases back to auto speed after a drag (momentum)
  let dragging=false, hoverPaused=false, focusPaused=false, suppressHover=false, suppressFocus=false;
  let startX=0, startOffset=0, moved=0, lastX=0, lastT=0, dragVelocity=0;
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
  const measure=()=>{ const next=group.offsetWidth; if(next>0&&next!==loop){ offset=wrap(offset*(next/loop)); loop=next; offset=wrap(offset); apply(); } };
  const ro=new ResizeObserver(measure); ro.observe(group);
  const onDown=(e:PointerEvent)=>{
   if(e.pointerType==="mouse"&&e.button!==0) return;
   dragging=true; moved=0; startX=lastX=e.clientX; startOffset=offset;
   lastT=performance.now(); dragVelocity=0; velocity=0;
   viewport.setPointerCapture(e.pointerId);
   viewport.dataset.dragging="true";
  };
  const onMove=(e:PointerEvent)=>{
   if(!dragging) return;
   const dx=e.clientX-startX; moved=Math.max(moved,Math.abs(dx));
   offset=wrap(startOffset+dx); apply();
   const now=performance.now(), dt=(now-lastT)/1000;
   if(dt>0){ dragVelocity=0.75*dragVelocity+0.25*((e.clientX-lastX)/dt); lastX=e.clientX; lastT=now; }
  };
  const endDrag=(cancelled:boolean)=>{
   if(!dragging) return;
   dragging=false; delete viewport.dataset.dragging;
   if(moved>6) suppressClickUntil.current=performance.now()+350;
   // Resume on release even while still hovering (Faisal, 23 Dec 2026);
   // hover-pause only reapplies after the pointer leaves and re-enters.
   suppressHover=true; hoverPaused=false; suppressFocus=true; focusPaused=false;
   velocity=cancelled||reduced.matches?0:Math.max(-1400,Math.min(1400,dragVelocity));
  };
  const onUp=()=>endDrag(false);
  const onCancel=()=>endDrag(true);
  const onEnter=(e:PointerEvent)=>{ if(e.pointerType==="mouse"&&!dragging&&!suppressHover) hoverPaused=true; };
  const onLeave=()=>{ hoverPaused=false; suppressHover=false; };
  const onFocusIn=()=>{ if(!suppressFocus) focusPaused=true; };
  const onFocusOut=()=>{ focusPaused=false; suppressFocus=false; };
  apply();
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
   {[0,1].map(copy=><div key={copy} className={styles.marqueeGroup} aria-hidden={copy===1||undefined}>
    {marqueeTools.map(t=><Link key={copy+t.href} className={styles.marqueeCard} href={t.href} tabIndex={copy?-1:undefined} draggable={false}><span className={styles.marqueeIcon}><MenuToolTile href={t.href}/></span><span className={styles.marqueeTag} aria-hidden="true">★ {marqueeTags[t.href]}</span><span className={styles.marqueeCat}>{t.cat}</span><strong>{t.title}</strong><span className={styles.marqueeArrow} aria-hidden="true">Open Tool →</span></Link>)}
   </div>)}
  </div></div>
 </div></div></section>;
}

function ToolDirectorySectionBackup(){
 const [cat,setCat]=useState("video"); const [q,setQ]=useState("");
 const active=cats.find(c=>c.id===cat) ?? cats[0];
 const shown=useMemo(()=>active.tools.filter(([t])=>t.toLowerCase().includes(q.toLowerCase())),[active,q]);
 return (
  <section className={`${styles.section} ${styles.dirSection}`}><div className={styles.wrap}>
   <div className={styles.headSplit}><div><Eyebrow>Free Video Editing Toolkit</Eyebrow><h2>Search a Tool for your Next Edit</h2><p>AENural’s free tools grouped by task:</p></div>
   <label className={styles.search}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a tool..."/></label></div>
   <div className={styles.directory}><div className={styles.tabs}>{cats.map(c=><button key={c.id} className={cat===c.id?styles.tabOn:""} onClick={()=>setCat(c.id)}>{c.label}</button>)}</div>
    <div className={styles.dirBody}><div className={styles.dirFeature}><img src={IMG_a856ef8e} alt="Humpback whale in deep blue water"/><span className={styles.cropBox}/><Eyebrow>EXAMPLE</Eyebrow><h3>Reframe or shrink a clip</h3><p>The same coastal shot becomes a vertical cut or a smaller shareable file.</p><Link href="/video-cropper">Try Video Cropper ↗</Link></div>
    <div><h3>{active.label}</h3><div className={styles.toolGrid}>{shown.map(([t,h])=><Link key={h} href={h}>{t}<span>↗</span></Link>)}</div></div></div></div>
  </div></section>
 );
}

export function HomeDesignSections(){
 const [faq,setFaq]=useState("all"); const [openFaq,setOpenFaq]=useState("Is AENural free?");
 const whatVideoRef=useRef<HTMLVideoElement>(null);
 useEffect(()=>{const v=whatVideoRef.current;if(v&&window.matchMedia("(prefers-reduced-motion: reduce)").matches){v.removeAttribute("autoplay");v.pause();}},[]);
 return <div className={styles.root}>
  {/* Get Styled Captions section removed temporarily; code kept in GetStyledSectionBackup above for restore */}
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
   <div className={styles.animEditor} aria-hidden="true" data-nosnippet>
    <div className={styles.animScene}><video ref={whatVideoRef} className={styles.animVideo} src="/home/caption-studio-demo.mp4" autoPlay muted loop playsInline preload="metadata" tabIndex={-1}/>
     <div className={styles.animCaption}><span className={`${styles.capLine} ${styles.capLine1} ${styles.presetBeast}`}><i>Create</i> <i>effortless</i> <i>captions</i> <i>in</i> <i>seconds</i></span><span className={`${styles.capLine} ${styles.capLine2} ${styles.presetWarm}`}><i>Style</i> <i>every</i> <i>word</i> <i>your</i> <i>way</i></span><span className={`${styles.capLine} ${styles.capLine3} ${styles.presetBold}`}><i>Export</i> <i>SRT,</i> <i>VTT</i> <i>or</i> <i>video</i> <i>instantly</i></span><span className={`${styles.capLine} ${styles.capLine4} ${styles.presetPodcast}`}><i>Create</i> <i>effortless</i> <i>captions</i> <i>in</i> <i>seconds</i></span><span className={`${styles.capLine} ${styles.capLine5} ${styles.presetMarker}`}><i>Style</i> <i>every</i> <i>word</i> <i>your</i> <i>way</i></span><span className={`${styles.capLine} ${styles.capLine6} ${styles.presetTypewriter}`}><i>Export</i> <i>SRT,</i> <i>VTT</i> <i>or</i> <i>video</i> <i>instantly</i></span><span className={`${styles.capLine} ${styles.capLine7} ${styles.presetPop}`}><i>Create</i> <i>effortless</i> <i>captions</i> <i>in</i> <i>seconds</i></span></div>
    </div>
   </div></div>
  </div></section>

  <section className={`${styles.section} ${styles.bestSection}`}><div className={styles.wrap}>
   <div className={styles.bestHead}><Eyebrow>QUICK START</Eyebrow><h2>Best tools to start with</h2></div>
   <div className={styles.grid3}>
    <article className={styles.bestCard}><div className={styles.bestTop}><div className={styles.bestIcon}><MenuToolTile href="/auto-caption-generator" /></div><span className={`${styles.bestPill} ${styles.pillGreen}`}>MP4 · SRT · VTT</span></div><span className={styles.bestCat}>VIDEO CAPTIONS</span><h3>AI Caption Generator Studio</h3><p>Turn spoken speech into styled captioned video, SRT, or VTT exports automatically in your browser.</p><Link className={styles.openTool} href="/auto-caption-generator">Open Tool →</Link></article>
    <article className={styles.bestCard}><div className={styles.bestTop}><div className={styles.bestIcon}><MenuToolTile href="/free-audio-to-text-converter-online" /></div><span className={`${styles.bestPill} ${styles.pillAmber}`}>TXT · SRT · VTT</span></div><span className={styles.bestCat}>AUDIO TRANSCRIPTION</span><h3>Audio to Text Converter</h3><p>Transcribe interviews and voice recordings into editable text and subtitle files.</p><Link className={styles.openTool} href="/free-audio-to-text-converter-online">Open Tool →</Link></article>
    <article className={styles.bestCard}><div className={styles.bestTop}><div className={styles.bestIcon}><MenuToolTile href="/subtitle-translator-online-free" /></div><span className={`${styles.bestPill} ${styles.pillPurple}`}>SRT · 100 LANGS</span></div><span className={styles.bestCat}>SUBTITLE TRANSLATOR</span><h3>Subtitle Translator</h3><p>Translate SRT subtitle files into 100+ languages while keeping exact timing.</p><Link className={styles.openTool} href="/subtitle-translator-online-free">Open Tool →</Link></article>
   </div>
  </div></section>

  {/* Search a Tool directory section removed; code kept in ToolDirectorySectionBackup above for restore */}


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
