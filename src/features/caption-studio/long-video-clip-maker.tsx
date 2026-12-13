"use client";

import { useEffect, useRef, useState } from "react";
import { CLIP_FRAMING, type VideoFraming } from "./studio-framing";
import { FramingControls } from "./framing-controls";
import { inspectLongClip, extractLongClip, MAX_CLIP_DURATION, type LongClipMedia } from "./studio-clip";
import classes from "./framing.module.css";

type LongSource = { file: File; url: string; media: LongClipMedia };
export function LongVideoClipMaker({ disabled=false,onClip }: { disabled?: boolean; onClip: (file:File,framing:VideoFraming)=>void|Promise<void> }) {
  const [source,setSource]=useState<LongSource|null>(null);
  const [job,setJob]=useState<"loading"|"processing"|null>(null), [error,setError]=useState(""), [progress,setProgress]=useState(0);
  const [first,setFirst]=useState("0"), [last,setLast]=useState("");
  const [format,setFormat]=useState<"mp4"|"webm">("mp4");
  const [framing,setFraming]=useState<VideoFraming>(CLIP_FRAMING);
  const controller=useRef<AbortController|null>(null), player=useRef<HTMLVideoElement|null>(null), input=useRef<HTMLInputElement|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  useEffect(()=>()=>{if(source)URL.revokeObjectURL(source.url);},[source]);
  async function open(file:File) {
    if(job||disabled)return;
    const abort=new AbortController();controller.current=abort;setJob("loading");setError("");
    try {
      const media=await inspectLongClip(file,abort.signal);
      abort.signal.throwIfAborted();
      setFirst("0");setLast(String(Math.floor(Math.min(media.duration,30)*1000)/1000));
      setSource({file,media,url:URL.createObjectURL(file)});
    } catch(failure) { if(!abort.signal.aborted)setError(failure instanceof Error?failure.message:"The long source could not be opened."); }
    finally { if(controller.current===abort){controller.current=null;setJob(null);} }
  }
  function mark(set:(value:string)=>void){ if(player.current) set(String(Math.floor(player.current.currentTime*1000)/1000)); }
  async function extract() {
    if(!source||job||disabled)return;
    const abort=new AbortController();controller.current=abort;setJob("processing");setProgress(0);setError("");player.current?.pause();
    try {
      const file=await extractLongClip(source.file,Number(first),Number(last),source.media,format,abort.signal,setProgress);
      abort.signal.throwIfAborted();
      await onClip(file,framing);
    } catch(failure) { if(!abort.signal.aborted)setError(failure instanceof Error?failure.message:"The source could not be clipped."); }
    finally { if(controller.current===abort){controller.current=null;setJob(null);} }
  }
  const busy=disabled||!!job;
  return <details className={classes.clip}>
    <summary>Clip maker <span>Start from a longer video</span></summary>
    <div className={classes.body}>
      <p>Choose a section, then open it in Caption Studio to generate captions and export a short. Your footage stays on this device.</p>
      <label>Long source video<input ref={input} type="file" accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" disabled={busy} onChange={event=>{const file=event.target.files?.[0];event.target.value="";if(file)void open(file);}} /></label>
      <p>Source limit: 30 minutes, 512 MiB, 4K. Each clip can be up to {MAX_CLIP_DURATION} seconds.</p>
      {source&&<>
        <video ref={player} src={source.url} aria-label="Long video clip preview" controls playsInline preload="metadata" onError={()=>setError("Your browser cannot preview this source. You can still type in the start and end times.")}/>
        <div className={classes.range}>
          <label>Clip start (seconds)<input type="number" min="0" max={source.media.duration} step=".001" value={first} disabled={busy} onChange={event=>setFirst(event.target.value)}/></label>
          <label>Clip end (seconds)<input type="number" min="0" max={source.media.duration} step=".001" value={last} disabled={busy} onChange={event=>setLast(event.target.value)}/></label>
          <button type="button" disabled={busy} onClick={()=>mark(setFirst)}>Mark clip start</button>
          <button type="button" disabled={busy} onClick={()=>mark(setLast)}>Mark clip end</button>
        </div>
        <FramingControls disabled={busy} value={framing} onChange={setFraming}/>
        <label>Intermediate format<select value={format} disabled={busy} onChange={event=>setFormat(event.target.value as "mp4"|"webm")}><option value="mp4">MP4</option><option value="webm">WebM</option></select></label>
        <p>The aspect ratio applies inside Caption Studio. The source clip stays uncropped, so you can change the layout later.</p>
        <div className={classes.actions}><button type="button" className="button button-primary" disabled={busy||!first.trim()||!last.trim()} onClick={()=>void extract()}>Open clip in studio</button></div>
      </>}
      {job&&<div className={classes.actions} role="status">{job==="processing"&&<progress max={100} value={progress}/>}<span>{job==="loading"?"Checking long source…":`Preparing clip · ${progress}%`}</span><button type="button" className="text-button" onClick={()=>controller.current?.abort()}>Cancel</button></div>}
      {error&&<p role="alert" className={classes.error}>{error}</p>}
    </div>
  </details>;
}
