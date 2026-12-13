"use client";

import { useId, useState } from "react";
import { FILLERS, keptDuration, makeKept, type Cut, type CutKind } from "./studio-cleanup";
import css from "./cleanup.module.css";

type Result = Cut[] | null;
export type SilenceOptions = { threshold: number; minimum: number; pad: number };
function seconds(ms: number) { return (ms/1000).toFixed(2) + " s"; }
function cueTime(ms: number) { return `${Math.floor(ms/60000)}:${(ms%60000/1000).toFixed(2).padStart(5,"0")}`; }
export function CleanupControls(props: {
  duration: number; hasAudio: boolean; hasWords: boolean; busy: boolean; scanProgress: number | null;
  pauses: Result; fillers: Result; manual: Cut[]; sourceTime: number; selected: ReadonlySet<string>; preview: boolean;
  onScan: (options: SilenceOptions)=>void; onFind: (query:string)=>void; onToggle: (cuts: Cut[], enabled: boolean)=>void;
  onManual: (start:number,end:number)=>void; onDelete: (cut:Cut)=>void; onReset: ()=>void; onPreview: (enabled:boolean)=>void; onSeek: (ms:number)=>void; onCancel:()=>void;
  captionWarning: boolean;
}) {
  const id=useId();
  const [mode,setMode]=useState<CutKind>("silence");
  const [threshold,setThreshold]=useState(-40), [minimum,setMinimum]=useState(.5), [pad,setPad]=useState(.08), [terms,setTerms]=useState(FILLERS);
  const [first,setFirst]=useState("0"), [last,setLast]=useState("");
  const all=[...(props.pauses??[]),...(props.fillers??[]),...props.manual].filter(c=>props.selected.has(c.id));
  const remaining=keptDuration(makeKept(all,props.duration)), saved=props.duration-remaining;
  const visible=mode==="silence"?props.pauses:mode==="filler"?props.fillers:props.manual;
  const group=visible??[], checked=group.filter(c=>props.selected.has(c.id)).length;
  return <details className={css.cleanup}>
    <summary><div><strong>Clean up video</strong><small>Silence, filler words and manual cuts</small></div>{saved>0&&<span>{seconds(saved)} removed</span>}</summary>
    <div className={css.body}>
      <div className={css.mode} role="group" aria-label="Cleanup tool">
        <button type="button" aria-pressed={mode==="silence"} onClick={()=>setMode("silence")}>Silence remover</button>
        <button type="button" aria-pressed={mode==="filler"} onClick={()=>setMode("filler")}>Filler words</button>
        <button type="button" aria-pressed={mode==="manual"} onClick={()=>setMode("manual")}>Manual cuts</button>
      </div>
      {mode==="manual" ? <>
        <p>Remove a retake, trim the ends, or cut any section. Use source time in seconds.</p>
        <div className={css.settings}>
          <label>In (seconds)<input type="number" min={0} max={props.duration/1000} step=".001" value={first} disabled={props.busy} onChange={e=>setFirst(e.target.value)}/></label>
          <label>Out (seconds)<input type="number" min={0} max={props.duration/1000} step=".001" value={last} disabled={props.busy} onChange={e=>setLast(e.target.value)}/></label>
        </div>
        <div className={css.selection}>
          <button type="button" disabled={props.busy} onClick={()=>setFirst((props.sourceTime/1000).toFixed(3))}>Mark in at playhead</button>
          <button type="button" disabled={props.busy} onClick={()=>setLast((props.sourceTime/1000).toFixed(3))}>Mark out at playhead</button>
        </div>
        <button type="button" className="button button-secondary" disabled={props.busy||!first.trim()||!last.trim()} onClick={()=>props.onManual(Number(first)*1000,Number(last)*1000)}>Add cut</button>
      </> : !props.hasAudio ? <p>This video has no audio track to analyze.</p> : mode==="silence" ? <>
        <p>Find quiet stretches, then choose which pauses to cut. No change is made until you select a cut.</p>
        <div className={css.settings}>
          <label>Threshold <output>{threshold} dB</output><input aria-label="Silence threshold" type="range" min="-65" max="-22" step="1" value={threshold} disabled={props.busy} onChange={e=>setThreshold(Number(e.target.value))}/></label>
          <label>Minimum pause<select value={minimum} disabled={props.busy} onChange={e=>setMinimum(Number(e.target.value))}><option value={.3}>0.3 seconds</option><option value={.5}>0.5 seconds</option><option value={.8}>0.8 seconds</option><option value={1}>1 second</option><option value={1.5}>1.5 seconds</option></select></label>
          <label>Keep at edges<select value={pad} disabled={props.busy} onChange={e=>setPad(Number(e.target.value))}><option value={0}>None</option><option value={.04}>40 ms</option><option value={.08}>80 ms</option><option value={.12}>120 ms</option><option value={.18}>180 ms</option></select></label>
        </div>
        <button type="button" className="button button-secondary" disabled={props.busy} onClick={()=>props.onScan({threshold,minimum:minimum*1000,pad:pad*1000})}>{props.pauses ? "Scan again" : "Scan for pauses"}</button>
      </> : <>
        <p>{props.hasWords?"Review every match. Words such as “like” can be intentional and are never selected automatically. The speech model can miss short sounds.":"Generate captions from the video first. Imported subtitles alone don’t contain word timings."}</p>
        <label htmlFor={id}>Words or phrases, separated by commas</label>
        <input id={id} type="text" value={terms} maxLength={300} onChange={e=>setTerms(e.target.value)} disabled={props.busy}/>
        <button type="button" className="button button-secondary" disabled={!props.hasWords||!terms.trim()||props.busy} onClick={()=>props.onFind(terms)}>Find filler words</button>
      </>}
      {props.scanProgress!==null&&<div className={css.selection} role="status"><progress max={100} value={props.scanProgress}/><span>Scanning audio · {props.scanProgress}%</span><button type="button" onClick={props.onCancel}>Cancel scan</button></div>}
      {visible!==null&&<div className={css.matches}>
        <div className={css.selection}><strong>{group.length} {mode==="silence"?(group.length===1?"pause":"pauses"):mode==="filler"?(group.length===1?"match":"matches"):(group.length===1?"manual cut":"manual cuts")}</strong>
          {group.length>0&&<><span>{checked} selected · {seconds(props.duration-keptDuration(makeKept(group.filter(c=>props.selected.has(c.id)),props.duration)))}</span><button type="button" disabled={props.busy} onClick={()=>props.onToggle(group,checked!==group.length)}>{checked===group.length?"Clear list selection":"Select all in list"}</button></>}
        </div>
        {!group.length&&<p>{mode==="silence"?"No pauses match these settings.":mode==="filler"?"No matching timed words were found.":"No manual cuts yet."}</p>}
        {group.length>0&&<ul aria-label={mode==="silence"?"Detected pauses":mode==="filler"?"Detected filler words":"Manual cuts"}>{group.map(c=><li key={c.id}>
          <label><input type="checkbox" checked={props.selected.has(c.id)} onChange={e=>props.onToggle([c],e.target.checked)} disabled={props.busy}/><span><b dir="auto">{c.label}</b><small>{cueTime(c.start)} – {cueTime(c.end)} · {seconds(c.end-c.start)}</small></span></label>
          <button type="button" disabled={props.busy} onClick={()=>props.onSeek(c.start)} aria-label={`Go to ${c.label} at ${cueTime(c.start)}`}>Go to</button>{mode==="manual"&&<button type="button" disabled={props.busy} onClick={()=>props.onDelete(c)} aria-label={`Delete manual cut at ${cueTime(c.start)}`}>Delete</button>}
        </li>)}</ul>}
      </div>}
      {saved>0&&<div className={css.footer}>
        <p aria-live="polite"><strong>{seconds(saved)} removed</strong> · Edited duration {seconds(remaining)}</p>
        <label><input type="checkbox" checked={props.preview} onChange={e=>props.onPreview(e.target.checked)} disabled={props.busy}/>Skip cuts during preview</label>
        <button type="button" onClick={props.onReset} disabled={props.busy}>Clear cut selections</button>
        <small>Timeline controls show source time. Video and subtitle downloads use the shorter, edited timeline.</small>
        {props.captionWarning&&<small>Edited or imported caption text is kept where possible. Review those cues for filler words before exporting.</small>}
      </div>}
    </div>
  </details>;
}
