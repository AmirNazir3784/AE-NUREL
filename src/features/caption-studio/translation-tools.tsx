"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DownloadButton } from "@/components/tools/download-button";
import { editorExportErrors, exportEditor, formatEditorTime, type EditorDocument } from "@/lib/subtitle-editor";
import { applyCueTranslations, selectTranslationModel, SUBTITLE_LANGUAGES } from "../local-asr/translation-core";
import type { TranslationClient } from "../local-asr/translation-client";
import type { AsrProgress } from "../local-asr/asr-core";
import { withProcessingLease } from "../local-asr/processing-lease";
import { translateStudioDocument } from "./translation-tools-core";
import css from "./publishing-tools.module.css";

type JobResult = {key:string; value:EditorDocument};
export function TranslationTools({document, durationMs: _durationMs, busy, onStart,onBusyChange}: {document:EditorDocument;durationMs:number;busy:boolean;onStart?:()=>void;onBusyChange?:(value:boolean)=>void}) {
  const id=useId();
  const [source,setSource]=useState("en"), [target,setTarget]=useState("ur");
  const [job,setJob]=useState<AbortController|null>(null);
  const [progress,setProgress]=useState<AsrProgress|null>(null), [completed,setCompleted]=useState(0);
  const [result,setResult]=useState<JobResult|null>(null), [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const engine=useRef<TranslationClient|null>(null), active=useRef<AbortController|null>(null);
  const cache=useRef<{key:string; values:Map<string,string>} | null>(null);
  const signature=useMemo(()=>JSON.stringify([document.filename,document.cues.map(c=>[c.id,c.start,c.end,c.text,c.startDraft,c.endDraft]),source,target]),[document,source,target]);
  const current=result?.key===signature?result.value:null;
  const model=selectTranslationModel(source,target);
  const canStart=!!document.cues.length&&!editorExportErrors(document,"srt").length&&source!==target;
  useEffect(()=>()=>{active.current?.abort();engine.current?.cancel();},[]);
  useEffect(()=>()=>{active.current?.abort();},[signature]);
  async function start(){
    if(!canStart||busy||active.current)return;
    const memory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory;
    if(!model.compact&&memory!==undefined&&memory<=2){setError("This language pair’s multilingual model needs more memory than this device reports. Try an English language pair with a smaller model or use a higher-memory device.");return;}
    const controller=new AbortController();
    onBusyChange?.(true);
    active.current=controller; setJob(controller);setProgress(null);setCompleted(0);setNotice("");setError(""); 
    const key=source+"→"+target;
    if(cache.current?.key!==key)cache.current={key,values:new Map()};
    const remembered=cache.current.values;
    try{
      onStart?.();
      const {TranslationClient}=await import("../local-asr/translation-client");
      controller.signal.throwIfAborted();
      engine.current ??=new TranslationClient();
      const run=engine.current;
      const translated=await withProcessingLease(controller.signal,()=>translateStudioDocument(document,source,controller.signal,text=>run.translate(text,source,target,controller.signal,setProgress),remembered,setCompleted));
      controller.signal.throwIfAborted();
      const output=applyCueTranslations(document,translated,target);
      setResult({key:signature,value:output});setNotice("Translation ready. Review the wording before downloading.");
    }catch(failure){
      if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:"Local translation could not finish.");
    }finally{
      if(active.current===controller){active.current=null;engine.current?.cancel();engine.current=null;setJob(null);onBusyChange?.(false);}
    }
  }
  return <details className={css.panel}>
    <summary><strong>Caption translation</strong><small>Keep timings and export another language</small></summary>
    <div className={css.body}>
      <p>Translate the current captions on this device. The first run for this language pair downloads about {Math.round(model.size/1e6)} MB of {model.compact?"language-pair":"multilingual"} model weights plus its runtime. {model.compact?"Use a stable connection.":"Use a stable connection and a high-memory device for this language pair."}</p>
      <div className={css.fields}>
        <label>Source caption language<select value={source} onChange={e=>{setSource(e.target.value);setError("");setNotice("");}} disabled={busy||!!job}>{SUBTITLE_LANGUAGES.map(l=><option value={l.code} key={l.code}>{l.name}</option>)}</select></label>
        <label>Translate captions to<select value={target} onChange={e=>{setTarget(e.target.value);setError("");setNotice("");}} disabled={busy||!!job}>{SUBTITLE_LANGUAGES.map(l=><option value={l.code} key={l.code}>{l.name}</option>)}</select></label>
      </div>
      <div className={css.actions}><button type="button" className="button button-primary" disabled={!canStart||busy||!!job} onClick={()=>void start()}>Translate captions</button>{job&&<button type="button" className="button button-secondary" onClick={()=>{job.abort();setNotice("Translation stopped. Any completed cues are kept for retry.");}}>Cancel translation</button>}</div>
      {!document.cues.length?<p>Generate or import captions first.</p>:source===target?<p>Choose a different target language.</p>:!canStart?<p>Fix empty or invalid captions before translating.</p>:null}
      {!!job&&<div className={css.status} role="status">
        <span>{progress?.stage==="download"?"Downloading translation model":progress?.stage==="translating"?"Translating captions":"Preparing translation model"} · {completed} of {document.cues.length} ready</span>
        <progress aria-label="Translated captions" max={Math.max(1,document.cues.length)} value={completed}/>
        {progress?.loaded!==undefined&&<small>Current file: {(progress.loaded/1e6).toFixed(1)} MB{progress.total? ` of ${(progress.total/1e6).toFixed(1)} MB`:" downloaded"}</small>}
        {progress?.warning&&<small>{progress.warning}</small>}
      </div>}
      {error&&<p className={css.error} role="alert">{error}</p>}
      {notice&&!job&&<p role="status">{notice}</p>}
      {result&&!current&&<p>The caption text, timing or languages changed. Translate again for a matching download.</p>}
      {current&&<>
        <fieldset className={css.results} disabled={busy||!!job} aria-labelledby={id}>
          <legend id={id}>Review translated captions</legend>
          <p>Machine translation can miss context. Edit the translated text below without changing your source captions.</p>
          <ol>{current.cues.map((cue,index)=><li key={cue.id}>
            <label><small>Caption {index+1} · {cue.start===null?"Invalid time":formatEditorTime(cue.start,"vtt")}</small>
              <textarea dir="auto" rows={2} value={cue.text} maxLength={4000} onChange={e=>{
                const text=e.target.value;
                setResult({key:signature,value:{...current,cues:current.cues.map((c,i)=>i===index?{...c,text}:c)}});
              }}/>
            </label>
          </li>)}</ol>
        </fieldset>
        <div className={css.actions}>{(["srt","vtt"] as const).map(format=><DownloadButton key={format} filename={current.filename.replace(/\.srt$/i,"")+`.${format}`} label={`Download translated ${format.toUpperCase()}`} disabled={busy||!!job||!!editorExportErrors(current,format).length} content={()=>exportEditor(current,format)} mimeType={format==="vtt"?"text/vtt;charset=utf-8":"application/x-subrip;charset=utf-8"} onDownloaded={()=>setNotice(`Translated ${format.toUpperCase()} downloaded.`)} onError={setError} variant="secondary"/>)}</div>
      </>}
    </div>
  </details>;
}
