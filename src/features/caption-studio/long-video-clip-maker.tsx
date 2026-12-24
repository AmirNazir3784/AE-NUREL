"use client";
import { Icon } from "@/components/ui/icon";
import ui from "./workbench.module.css";
import { ToolDisclosure } from "./inspector-ui";

import { useEffect, useRef, useState } from "react";
import { CLIP_FRAMING, type VideoFraming } from "./studio-framing";
import { FramingControls } from "./framing-controls";
import { inspectLongClip, extractLongClip, clipInterval, MAX_CLIP_DURATION, type LongClipMedia } from "./studio-clip";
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
  const busy = disabled || !!job;
  const length = Number(last) - Number(first);
  let rangeIssue = "";
  if (source) {
    try {
      if (!first.trim() || !last.trim()) throw new Error("Enter both clip times.");
      clipInterval(Number(first), Number(last), source.media.duration);
    } catch (failure) {
      rangeIssue = failure instanceof Error ? failure.message : "Choose a valid range.";
    }
  }
  return <ToolDisclosure className={ui.clipMaker} summary={
    <><span className={ui.toolIcon}><Icon name="scissors" size={16} /></span><span><strong>Clip Maker</strong><small>Extract a Clip From Video</small></span><Icon name="chevron" size={15} /></>
  }>
    <div className={ui.clipBody}>
      <input ref={input} type="file" className="sr-only" tabIndex={-1} aria-label="Long video file" accept=".mp4,.m4v,.mov,.mkv,.webm,.ts,.mts,.m2ts,.ogv,.3gp,video/*" disabled={busy}
        onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void open(file); }} />
      {!source ? <div className={ui.clipPick}>
        <p>Choose the part you want to caption without opening the whole video in the editor.</p>
        <button type="button" className="button button-secondary" disabled={busy} onClick={() => input.current?.click()}><Icon name="upload" size={15} />Choose longer video</button>
        <small>Source: up to 30 minutes · 512 MiB · 4K. Clip: up to {MAX_CLIP_DURATION} seconds.</small>
      </div> : <>
        <div className={ui.clipFile}><div><strong title={source.file.name}>{source.file.name}</strong><small>{source.media.duration.toFixed(1)} seconds</small></div>
          <button type="button" className={ui.quietButton} disabled={busy} onClick={() => input.current?.click()}>Change</button>
        </div>
        <video ref={player} src={source.url} aria-label="Long video clip preview" controls playsInline preload="metadata" onError={() => setError("This browser cannot preview the source. Start and end times can still be typed in.")} />
        <div className={ui.fieldPair}>
          <label>Start (seconds)<input type="number" min="0" max={source.media.duration} step=".001" value={first} disabled={busy} onChange={e => setFirst(e.target.value)} /></label>
          <label>End (seconds)<input type="number" min="0" max={source.media.duration} step=".001" value={last} disabled={busy} onChange={e => setLast(e.target.value)} /></label>
          <button type="button" className={ui.quietButton} disabled={busy} onClick={() => mark(setFirst)}>Mark start at playhead</button>
          <button type="button" className={ui.quietButton} disabled={busy} onClick={() => mark(setLast)}>Mark end at playhead</button>
        </div>
        <p className={ui.microcopy}>{rangeIssue || `Selected clip: ${length.toFixed(2)} seconds`}</p>
        <details className={ui.clipSettings}><summary>Canvas size &amp; clip format</summary><div className={ui.toolFields}><p className={ui.microcopy}>Framing for the clip when it opens in the studio, and the file format to create.</p>
          <FramingControls disabled={busy} value={framing} onChange={setFraming} />
          <label>Clip file format<select value={format} disabled={busy} onChange={e => setFormat(e.target.value as "mp4"|"webm")}><option value="mp4">MP4</option><option value="webm">WebM</option></select></label>
        </div></details>
        <button type="button" className="button button-primary" disabled={busy || !!rangeIssue} onClick={() => void extract()}><Icon name="arrow" size={15} />Open clip in studio</button>
      </>}
      {job && <div className={ui.clipProgress} role="status">
        <span>{job === "loading" ? "Checking the source…" : `Preparing clip · ${progress}%`}</span><button type="button" className={ui.quietButton} onClick={() => controller.current?.abort()}>Cancel</button>
        {job === "processing" && <progress aria-label="Clip preparation progress" max={100} value={progress} />}
      </div>}
      {error && <p role="alert" className={classes.error}>{error}</p>}
    </div>
  </ToolDisclosure>;
}
