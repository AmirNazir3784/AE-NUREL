"use client";

import { useEffect,useRef,useState } from "react";
import type { EditorDocument } from "@/lib/subtitle-editor";
import { extractStudioSamples } from "./studio-audio";
import { addStudioSpeaker,applySpeakerGroups,cleanSpeakerName,groupSpeakers,MAX_SPEAKERS,speakerForCue,type SpeakerState } from "./studio-speakers";
import css from "./speakers.module.css";

const PAGE=8;
export function SpeakerControls({file,duration,document,state,onChange,disabled,selectedCueId}:{file:File;duration:number;document:EditorDocument;state:SpeakerState;onChange:(state:SpeakerState)=>void;disabled?:boolean;selectedCueId?:string}) {
  const [count,setCount]=useState(0), [stage,setStage]=useState<string|null>(null), [notice,setNotice]=useState(""), [error,setError]=useState(""), [page,setPage]=useState(0);
  const job=useRef<AbortController|null>(null);
  useEffect(()=>()=>{job.current?.abort();job.current=null;},[file]);
  const cues=document.cues.filter(cue=>cue.start!==null&&cue.end!==null&&cue.end>cue.start);
  const total=Math.max(1,Math.ceil(cues.length/PAGE));
  const current=Math.min(page,total-1);
  const visible=cues.slice(current*PAGE,(current+1)*PAGE);
  const picked=selectedCueId?cues.find(cue=>cue.id===selectedCueId):undefined;
  const busy=!!stage;
  async function analyze() {
    if(disabled||job.current||!cues.length)return;
    const controller=new AbortController();job.current=controller;
    setNotice("");setError("");setStage("Decoding audio…");
    try {
      const samples=await extractStudioSamples(file,duration,controller.signal);
      const groups=await groupSpeakers(samples,cues,count,controller.signal,value=>setStage("Grouping voices · "+value+"%"));
      controller.signal.throwIfAborted();
      if(!groups.length){setNotice("No clear voiced cues were found. You can still assign names manually.");return;}
      const result=applySpeakerGroups(state,groups);
      onChange(result);
      const added=cues.filter(cue=>!speakerForCue(state,cue.id)&&speakerForCue(result,cue.id)).length;
      setNotice(added?added+" cue"+(added===1?"":"s")+" labeled. Review the speaker changes and names.":"No unlabeled cues were assigned. Existing assignments were kept.");
    } catch(failure) {
      if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:"Speaker analysis did not complete. Assign speakers manually.");
    } finally {
      if(job.current===controller){job.current=null;setStage(null);}
    }
  }
  return <details className={css.panel}>
    <summary><strong>Speaker labels</strong><small>Identify voices, rename speakers and assign colors</small></summary>
    <div className={css.content}>
      <p>Group voices from your video on this device, or label cues yourself. Suggestions only label unassigned cues and are approximate, especially with overlapping speech. Split cues where the speaker changes mid-caption.</p>
      <div className={css.actions}>
        <label>Expected speakers
          <select value={count} onChange={event=>setCount(Number(event.target.value))} disabled={busy||disabled}>
            <option value={0}>Auto detect (up to 4)</option>
            {Array.from({length:MAX_SPEAKERS},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </label>
        <button type="button" className="button button-secondary" onClick={()=>void analyze()} disabled={busy||disabled||!cues.length}>Suggest speakers</button>
        <button type="button" className="button button-secondary" onClick={()=>onChange(addStudioSpeaker(state))} disabled={busy||disabled||state.speakers.length>=MAX_SPEAKERS}>Add speaker</button>
        {busy&&<button type="button" className="text-button" onClick={()=>{job.current?.abort();setNotice("Speaker analysis cancelled.");}}>Cancel analysis</button>}
      </div>
      {!cues.length&&<p>Generate, import or add timed captions before assigning speakers.</p>}
      {!!stage&&<p role="status">{stage}</p>}{notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
      {!!state.speakers.length&&<>
        <label className={css.check}><input type="checkbox" checked={state.showLabels} disabled={busy||disabled} onChange={event=>onChange({...state,showLabels:event.target.checked})}/> Show speaker names and colors</label>
        <ul aria-label="Speaker names and colors" className={css.people}>
          {state.speakers.map((speaker,index)=><li key={speaker.id}>
            <label className={css.line}>Speaker {index+1} name
              <input type="text" value={speaker.name} maxLength={28} disabled={busy||disabled} onBlur={()=>{const name=cleanSpeakerName(speaker.name)||"Speaker "+(index+1);if(name!==speaker.name)onChange({...state,speakers:state.speakers.map(item=>item.id===speaker.id?{...item,name}:item)});}} onChange={event=>{const name=event.target.value;onChange({...state,speakers:state.speakers.map(item=>item.id===speaker.id?{...item,name}:item)});}}/>
            </label>
            <label className={css.line}>Color <input aria-label={`Speaker ${index+1} color`} type="color" value={speaker.color} disabled={busy||disabled} onChange={event=>{const color=event.target.value;onChange({...state,speakers:state.speakers.map(item=>item.id===speaker.id?{...item,color}:item)});}}/></label>
          </li>)}
        </ul>
        {picked&&!visible.some(cue=>cue.id===picked.id)&&<button type="button" className="text-button" onClick={()=>setPage(Math.floor(cues.findIndex(cue=>cue.id===picked.id)/PAGE))}>Show selected cue</button>}
        {!!visible.length&&<ol className={css.cues} start={current*PAGE+1} aria-label="Assign speakers to captions">
          {visible.map((cue,index)=><li key={cue.id} data-selected={cue.id===picked?.id||undefined}>
            <span>{((cue.start??0)/1000).toFixed(2)}s · <span dir="auto">{cue.text}</span></span>
            <select aria-label={`Speaker for caption ${current*PAGE+index+1}`} value={speakerForCue(state,cue.id)?.id??""} disabled={busy||disabled} onChange={event=>{const assignments={...state.assignments};if(event.target.value)Object.defineProperty(assignments,cue.id,{value:event.target.value,enumerable:true,writable:true,configurable:true});else delete assignments[cue.id];onChange({...state,assignments});}}>
              <option value="">Unassigned</option>{state.speakers.map(speaker=><option key={speaker.id} value={speaker.id}>{speaker.name||"Unnamed speaker"}</option>)}
            </select>
          </li>)}
        </ol>}
        {total>1&&<div className={css.paging}><button type="button" className="text-button" disabled={!current} onClick={()=>setPage(current-1)}>Previous</button><span>{current+1} / {total}</span><button type="button" className="text-button" disabled={current+1===total} onClick={()=>setPage(current+1)}>Next</button></div>}
      </>}
    </div>
  </details>;
}
