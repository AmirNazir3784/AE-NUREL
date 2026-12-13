"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_STUDIO_AUDIO, hasStudioAudioEdits, type StudioAudioSettings } from "./studio-audio-mix";
import { createStudioAudioPreview, loadStudioMusic } from "./studio-audio-mix-media";
import css from "./studio-audio-tools.module.css";

type Props = {
  settings:StudioAudioSettings; onChange:(settings:StudioAudioSettings)=>void;
  disabled:boolean; sourceFile:File; sourceDuration:number; sourceHasAudio:boolean;
  onPreviewStart?:()=>void; onError?:(error:string)=>void;
};
type Preview = {abort:AbortController; context:AudioContext; node?:AudioBufferSourceNode};
export function StudioAudioTools({settings,onChange,disabled,sourceFile,sourceDuration,sourceHasAudio,onPreviewStart,onError}:Props){
  const [loading,setLoading]=useState(false),[error,setError]=useState(""),[previewStatus,setPreviewStatus]=useState<""|"Loading preview…"|"Playing preview">("");
  const upload=useRef<AbortController|null>(null), preview=useRef<Preview|null>(null);
  const latest=useRef(settings);
  useEffect(()=>{latest.current=settings;},[settings]);
  function haltPreview(){
    const item=preview.current;preview.current=null;
    if(item){item.abort.abort();if(item.node){item.node.onended=null;try{item.node.stop();}catch{}}void item.context.close().catch(()=>{});}
  }
  useEffect(()=>{
    return ()=>{
      upload.current?.abort(); upload.current=null;
      haltPreview();
    };
  },[]);
  useEffect(()=>{
    haltPreview();
    if(disabled){upload.current?.abort();upload.current=null;}
    queueMicrotask(()=>{setPreviewStatus("");if(disabled)setLoading(false);});
  },[settings,sourceFile,disabled]);
  function fail(value:unknown,fallback:string){
    const text=value instanceof Error?value.message:fallback;
    setError(text);onError?.(text);
  }
  async function pickMusic(file?:File){
    if(!file || disabled)return;
    upload.current?.abort();
    const abort=new AbortController();upload.current=abort;
    setLoading(true);setError("");
    try{
      const music=await loadStudioMusic(file,abort.signal);
      if(!abort.signal.aborted)onChange({...latest.current,music});
    }catch(failure){if(!abort.signal.aborted)fail(failure,"This music file could not be opened.");}
    finally{if(upload.current===abort){upload.current=null;setLoading(false);}}
  }
  async function playPreview(processed:boolean){
    if(disabled) return;
    haltPreview();setError("");
    let item:Preview|undefined;
    try{
      if (!window.AudioContext) throw new Error("This browser cannot preview the audio mix.");
      const context=new AudioContext();
      const abort=new AbortController();item={context,abort};preview.current=item;
      setPreviewStatus("Loading preview…");onPreviewStart?.();
      await context.resume();
      const buffer=await createStudioAudioPreview(sourceFile,sourceDuration,sourceHasAudio,processed?settings:DEFAULT_STUDIO_AUDIO,abort.signal);
      if(preview.current!==item || abort.signal.aborted)return;
      const node=context.createBufferSource();item.node=node;node.buffer=buffer;node.connect(context.destination);
      node.onended=()=>{if(preview.current===item){haltPreview();setPreviewStatus("");}};
      node.start();setPreviewStatus("Playing preview");
    }catch(failure){
      if(!item || preview.current===item){haltPreview();setPreviewStatus("");fail(failure,"Could not play the audio preview.");}
    }
  }
  function change(values:Partial<StudioAudioSettings>){if(!disabled){setError(""); onChange({...settings,...values});}}
  const active=hasStudioAudioEdits(settings);
  return <details className={css.panel}>
    <summary><strong>Audio tools</strong><span>{active?"Mix applied · included in export":"Background music and audio cleanup"}</span></summary>
    <div className={css.body}>
      <section aria-label="Background music">
        <h3>Background music</h3>
        <p>Choose a local audio file. The music starts at the beginning of the edited video and stays on this device.</p>
        <label className={css.file}>Music file<input type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.webm,.flac" disabled={disabled||loading} onChange={e=>{const file=e.target.files?.[0];e.target.value="";void pickMusic(file);}}/></label>
        <p className={css.info}>Up to 20 MiB and 3 minutes. Use music you have permission to export.</p>
        {loading&&<p role="status">Opening music…</p>}
        {settings.music&&<>
          <div className={css.inline}><span title={settings.music.name}>{settings.music.name}</span><button type="button" disabled={disabled} onClick={()=>change({music:null})}>Remove music</button></div>
          <label className={css.slider} >Music volume <span aria-hidden="true">{Math.round(settings.musicVolume*100)}%</span><input aria-valuetext={`${Math.round(settings.musicVolume*100)} percent`} type="range" min="0" max="1" step=".01" value={settings.musicVolume} disabled={disabled} onChange={e=>change({musicVolume:Number(e.target.value)})}/></label>
          <label className={css.check}><input type="checkbox" checked={settings.loopMusic} disabled={disabled} onChange={e=>change({loopMusic:e.target.checked})}/>Loop music if shorter than the video</label>
        </>}
      </section>
      <section aria-label="Audio cleanup">
        <h3>Audio cleanup</h3>
        {!sourceHasAudio ? <p>There’s no original audio track to clean. You can still add background music.</p> : <>
          <label className={css.slider}>Noise reduction <span aria-hidden="true">{Math.round(settings.noiseReduction*100)}%</span><input aria-valuetext={`${Math.round(settings.noiseReduction*100)} percent`} type="range" min="0" max="1" step=".01" value={settings.noiseReduction} disabled={disabled} onChange={e=>change({noiseReduction:Number(e.target.value)})}/></label>
          <p className={css.info}>Reduces low-level background noise and rumble. It does not isolate voices from other loud sounds.</p>
          <label className={css.check}><input type="checkbox" checked={settings.levelLoudness} disabled={disabled} onChange={e=>change({levelLoudness:e.target.checked})}/>Level loud and quiet passages</label>
        </>}
      </section>
      {(sourceHasAudio||settings.music)&&<section aria-label="Listen to audio mix">
        <p>Listen to the first {Math.min(8,Math.max(1,Math.ceil(sourceDuration)))} seconds to compare. Cuts are applied to the final export.</p>
        <div className={css.inline}>
          <button type="button" onClick={()=>void playPreview(false)} disabled={disabled||!sourceHasAudio}>Hear original</button>
          <button type="button" onClick={()=>void playPreview(true)} disabled={disabled||!active}>Hear mix</button>
          {previewStatus&&<button type="button" onClick={()=>{haltPreview();setPreviewStatus("");}}>Stop preview</button>}
        </div>
        {previewStatus&&<p role="status">{previewStatus}</p>}
      </section>}
      {error&&<p className={css.error} role="alert">{error}</p>}
    </div>
  </details>;
}
