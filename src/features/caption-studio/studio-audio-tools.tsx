"use client";
import { Icon } from "@/components/ui/icon";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DEFAULT_STUDIO_AUDIO, hasStudioAudioEdits, type StudioAudioSettings } from "./studio-audio-mix";
import { createStudioAudioPreview, loadStudioMusic, STUDIO_AUDIO_PREVIEW_SECONDS } from "./studio-audio-mix-media";
import css from "./studio-audio-tools.module.css";

type Props = {
  settings:StudioAudioSettings; onChange:(settings:StudioAudioSettings)=>void;
  disabled:boolean; sourceFile:File; sourceDuration:number; sourceHasAudio:boolean;
  onPreviewStart?:()=>void; onError?:(error:string)=>void; view?:"mix"|"music"|"all"; visible?:boolean;
  /** Selected source audio track (export uses it; preview must too). */
  sourceAudioTrack?:number;
  /** Player monitor level; Hear original/mix must not blast past a mute. */
  monitorVolume?:number; monitorMuted?:boolean;
};
type Preview = {abort:AbortController; context:AudioContext; node?:AudioBufferSourceNode; gain?:GainNode};
export function StudioAudioTools({settings,onChange,disabled,sourceFile,sourceDuration,sourceHasAudio,onPreviewStart,onError,view="all",visible=true,sourceAudioTrack,monitorVolume=1,monitorMuted=false}:Props){
  const [loading,setLoading]=useState(false),[error,setError]=useState(""),[previewStatus,setPreviewStatus]=useState<""|"Loading preview…"|"Playing preview">("");
  const upload=useRef<AbortController|null>(null), preview=useRef<Preview|null>(null);
  const latest=useRef(settings), previousSource=useRef(sourceFile);
  const preReplace=useRef<{before:number;applied:number}|null>(null);
  const monitorGain=monitorMuted?0:Math.min(1,Math.max(0,Number.isFinite(monitorVolume)?monitorVolume:1));
  const monitorGainRef=useRef(monitorGain);monitorGainRef.current=monitorGain;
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
    const sourceChanged=previousSource.current!==sourceFile;
    previousSource.current=sourceFile;
    // A music file still opening for the previous video must not attach to
    // the new one, and its error/loading state must not carry over.
    if(disabled||sourceChanged){upload.current?.abort();upload.current=null;}
    queueMicrotask(()=>{setPreviewStatus("");if(disabled||sourceChanged)setLoading(false);if(sourceChanged)setError("");});
  },[settings,sourceFile,disabled]);
  useEffect(()=>{
    if(preview.current?.gain)preview.current.gain.gain.value=monitorGainRef.current;
  },[monitorGain]);
  useEffect(() => {
    if (!visible) {
      haltPreview();
      queueMicrotask(() => setPreviewStatus(""));
    }
  }, [visible]);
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
      if(!abort.signal.aborted){const next={...latest.current,music};latest.current=next;onChange(next);}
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
      const buffer=await createStudioAudioPreview(sourceFile,sourceDuration,sourceHasAudio,processed?latest.current:DEFAULT_STUDIO_AUDIO,abort.signal,sourceAudioTrack);
      if(preview.current!==item || abort.signal.aborted)return;
      const node=context.createBufferSource();item.node=node;node.buffer=buffer;
      const gain=context.createGain();item.gain=gain;gain.gain.value=monitorGainRef.current;
      node.connect(gain);gain.connect(context.destination);
      node.onended=()=>{if(preview.current===item){haltPreview();setPreviewStatus("");}};
      node.start();setPreviewStatus("Playing preview");
    }catch(failure){
      if(!item || preview.current===item){haltPreview();setPreviewStatus("");fail(failure,"Could not play the audio preview.");}
    }
  }
  function change(values:Partial<StudioAudioSettings>){
    if(disabled)return;
    setError("");
    // Base on the latest settings (not the render closure) and record the
    // result immediately so rapid slider/toggle changes compose instead of
    // overwriting each other with stale state.
    const next={...latest.current,...values};latest.current=next;onChange(next);
  }
  function toggleReplace(checked:boolean){
    if(checked){
      preReplace.current={before:latest.current.musicVolume,applied:1};
      change({replace:true,musicVolume:1});
    }else{
      const remembered=preReplace.current;preReplace.current=null;
      // Restore the volume from before Replace unless the user deliberately
      // moved the slider while Replace was on.
      const restore=remembered&&latest.current.musicVolume===remembered.applied
        ? remembered.before : remembered?latest.current.musicVolume:.18;
      change({replace:false,musicVolume:restore});
    }
  }
  const active=hasStudioAudioEdits(settings);
  const musicVolume=Math.min(1,Math.max(0,Number.isFinite(settings.musicVolume)?settings.musicVolume:0));
  const noiseReduction=Math.min(1,Math.max(0,Number.isFinite(settings.noiseReduction)?settings.noiseReduction:0));
  return <div className={css.flat}>
      {(sourceHasAudio||settings.music)&&<section aria-label="Listen to audio mix">
        <h4 className={css.subhead}>Preview</h4>
        <div className={css.hearRow}>
          <button type="button" className={css.hearBtn} onClick={()=>void playPreview(false)} disabled={disabled||!sourceHasAudio}><Icon name="audio" size={16} />Hear original</button>
          <button type="button" className={`${css.hearBtn} ${css.hearMix}`} onClick={()=>void playPreview(true)} disabled={disabled||!active}><Icon name="audio" size={16} />Hear mix</button>
          {previewStatus&&<button type="button" className={css.stopBtn} onClick={()=>{haltPreview();setPreviewStatus("");}}>Stop preview</button>}
        </div>
        <p className={css.info}>Plays up to the first {STUDIO_AUDIO_PREVIEW_SECONDS} seconds, before cuts.</p>
        {previewStatus&&<p className={css.status} role="status">{previewStatus}</p>}
      </section>}
      <section aria-label="Music and replace audio" hidden={view === "mix"}>
        <h3>Music &amp; replace audio</h3>
        <h4 className={css.subhead}>Music track</h4>
        
        <label className={css.file}>Music file<input type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.webm,.flac" disabled={disabled||loading} onChange={e=>{const file=e.target.files?.[0];e.target.value="";void pickMusic(file);}}/></label>
        <p className={css.info}>Up to 20 MiB · 3 min</p>
        {loading&&<p role="status">Opening music…</p>}
        {settings.music&&<>
          <div className={css.inline}><span title={settings.music.name}>{settings.music.name}</span><button type="button" disabled={disabled} onClick={()=>{preReplace.current=null;change({music:null,replace:false,duck:false,fade:0});}}>Remove music</button></div>
          <label className={css.slider} >Music volume <span aria-hidden="true">{Math.round(musicVolume*100)}%</span><input aria-valuetext={`${Math.round(musicVolume*100)} percent`} style={{"--fill":`${musicVolume*100}%`} as CSSProperties} type="range" min="0" max="1" step=".01" value={musicVolume} disabled={disabled} onChange={e=>change({musicVolume:Number(e.target.value)})}/></label>
          <label className={css.check}><input type="checkbox" checked={settings.loopMusic} disabled={disabled} onChange={e=>change({loopMusic:e.target.checked})}/>Loop music if shorter than the video</label>
          <h4 className={css.subhead}>How it mixes with the original audio</h4>
          <label className={css.check}><input type="checkbox" disabled={disabled} checked={!!settings.replace} onChange={e=>toggleReplace(e.target.checked)}/>Replace original audio (music only)</label>
          {!settings.replace&&<label className={css.check}><input type="checkbox" disabled={disabled} checked={!!settings.duck} onChange={e=>change({duck:e.target.checked})}/>Lower music during speech (ducking)</label>}
          <label>Music fade (seconds)<select disabled={disabled} value={[0,.25,.5,1,2].includes(settings.fade??0)?settings.fade:0} onChange={e=>change({fade:+e.target.value})}>{[0,.25,.5,1,2].map(n=><option key={n}>{n}</option>)}</select></label>
          <p className={css.info}>Use Hear mix to check audio. The video player monitors the original track.</p>
        </>}
      </section>
      <section aria-label="Voice cleanup" hidden={view === "music"}>
        <h3>Voice cleanup</h3>
        <p className={css.info}>Noise and loudness for the original voice. To cut silences or filler words, use Clean up speech above.</p>
        {!sourceHasAudio ? <p>No audio track. Music still works.</p> : <>
          <label className={css.slider}><span className={css.sliderLabel}>Noise reduction</span><span className={css.pill} aria-hidden="true">{Math.round(noiseReduction*100)}%</span><input aria-valuetext={`${Math.round(noiseReduction*100)} percent`} style={{"--fill":`${noiseReduction*100}%`} as CSSProperties} type="range" min="0" max="1" step=".01" value={noiseReduction} disabled={disabled} onChange={e=>change({noiseReduction:Number(e.target.value)})}/></label>
          
          <label className={css.check}><input type="checkbox" checked={settings.levelLoudness} disabled={disabled} onChange={e=>change({levelLoudness:e.target.checked})}/>Level loud and quiet passages (loudness)</label>
        </>}
      </section>
      {error&&<p className={css.error} role="alert">{error}</p>}
  </div>;
}
