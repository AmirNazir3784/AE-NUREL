"use client";
import { useMemo, useRef, useState } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import type { EditorDocument } from "@/lib/subtitle-editor";
import { chaptersText, formatChapterTime, parseChapterTime, suggestChapters, validateChapters, type Chapter } from "./chapter-tools-core";
import css from "./publishing-tools.module.css";

type Row=Omit<Chapter,"start">&{time:string};
export function ChapterTools({document,durationMs,busy}:{document:EditorDocument;durationMs:number;busy:boolean}){
  const [count,setCount]=useState(3), [rows,setRows]=useState<Row[]>([]), [error,setError]=useState("");
  const [signature,setSignature]=useState(""), [notice,setNotice]=useState(""), [generated,setGenerated]=useState(false);
  const seq=useRef(0);
  const current=useMemo(()=>JSON.stringify([durationMs,document.filename,document.cues.map(c=>[c.start,c.end,c.text])]),[document,durationMs]);
  const chapters=rows.map(({time,...row})=>({...row,start:parseChapterTime(time)??NaN}));
  const stale=!!signature&&signature!==current;
  const validation=rows.length?validateChapters(chapters,durationMs):"";
  const name=(document.filename.replace(/\.[^.]+$/u,"")||"video")+"-chapters.txt";
  function generate(){
    setError("");setNotice("");
    try{
      const suggestions=suggestChapters(document,durationMs,count);
      setRows(suggestions.map(({start,...row})=>({...row,time:formatChapterTime(start)})));
      setSignature(current);setGenerated(true);
      setNotice(`${suggestions.length} chapters suggested from the actual captions. Check the titles before publishing.`);
    }catch(failure){setError(failure instanceof Error?failure.message:"The transcript could not be analyzed.");}
  }
  function add(){
    const last=chapters.at(-1);
    const time=last&&Number.isFinite(last.start)?Math.min(Math.floor(durationMs/1000),last.start+10):0;
    if(!signature)setSignature(current);
    setRows(previous=>[...previous,{id:`manual-chapter-${++seq.current}`,time:formatChapterTime(time),title:""}]);setNotice("");
  }
  function change(id:string,part:Partial<Row>){setRows(previous=>previous.map(row=>row.id===id?{...row,...part}:row));setNotice("");}
  async function copy(){
    try{
      if(!navigator.clipboard)throw new Error("Clipboard unavailable.");
      await navigator.clipboard.writeText(chaptersText(chapters,durationMs));
      setError("");setNotice("Chapter lines copied to the clipboard.");
    }catch{setError("Clipboard access was unavailable. Download the TXT file instead.");}
  }
  return <details className={css.panel}>
    <summary><strong>YouTube chapters</strong><small>Editable titles and timestamps from the transcript</small></summary>
    <div className={css.body}>
      <p>Suggest chapter breaks from timed captions, or add your own description timestamps. YouTube needs at least three chapters of 10 seconds each, starting at 00:00.</p>
      <div className={css.fields}><label>Maximum suggested chapters<select value={count} onChange={e=>setCount(Number(e.target.value))} disabled={busy}>{Array.from({length:10},(_,i)=>i+3).map(n=><option value={n} key={n}>{n}</option>)}</select></label></div>
      <div className={css.actions}><button type="button" className="button button-primary" disabled={busy||document.cues.length<3||durationMs<30000} onClick={generate}>{generated?"Regenerate chapters":"Suggest chapters"}</button><button type="button" className="button button-secondary" disabled={busy||rows.length>=24} onClick={add}>Add chapter</button></div>
      {durationMs<30000?<p>This edit is shorter than YouTube’s 30-second minimum for three chapters.</p>:document.cues.length<3?<p>Generate at least three timed captions to suggest topics automatically.</p>:null}
      {!!rows.length&&<ol className={css.chapterList}>{rows.map((row,i)=><li key={row.id}>
        <label>Time {i+1}<input aria-label={`Chapter ${i+1} time`} value={row.time} onChange={e=>change(row.id,{time:e.target.value})} disabled={busy} placeholder="00:00"/></label>
        <label>Title {i+1}<input dir="auto" value={row.title} onChange={e=>change(row.id,{title:e.target.value})} disabled={busy} maxLength={100} placeholder="Chapter title"/></label>
        <button type="button" disabled={busy} aria-label={`Remove chapter ${i+1}`} onClick={()=>setRows(rows.filter(c=>c.id!==row.id))}>Remove</button>
      </li>)}</ol>}
      {stale&&<div className={css.status}><p>Your transcript or cut timing changed. Regenerate before exporting, or review and confirm your manual chapter times.</p><button type="button" className="button button-secondary" disabled={busy} onClick={()=>setSignature(current)}>Confirm reviewed times</button></div>}
      {error&&<p className={css.error} role="alert">{error}</p>}{validation&&<p>{validation}</p>}{notice&&<p role="status">{notice}</p>}
      {!!rows.length&&<div className={css.actions}>
        <DownloadButton label="Download chapters TXT" filename={name} content={()=>chaptersText(chapters,durationMs)} onDownloaded={()=>setNotice("YouTube chapter text downloaded.")} onError={setError} disabled={busy||stale||!!validation} variant="secondary"/>
        <button type="button" className="button button-secondary" disabled={busy||stale||!!validation} onClick={()=>void copy()}>Copy chapters</button>
      </div>}
    </div>
  </details>;
}
