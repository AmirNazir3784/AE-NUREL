"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import {
  isTimelineImage, MAX_STUDIO_OVERLAYS, readStudioOverlayImage, timelineImageRect, timelineImageVisible,
  type TimelineImageOverlay, type StudioOverlay, type TimelineImageRange,
} from "./studio-overlays";
import styles from "./image-overlay-editor.module.css";

type OverlayProps = {
  overlays: readonly StudioOverlay[];
  selectedId: string;
  timeMs: number;
  disabled?: boolean;
  onChange: (next: StudioOverlay[]) => void;
};
export type OverlayExtra = { start: number; end: number; label: string; open: () => void };
type TrackProps = OverlayProps & {
  durationMs: number;
  onSelect: (id: string) => void;
  onSeek: (seconds: number) => void;
  /** Non-image overlay items (privacy mask, inserted clip) shown on this same track. */
  extras?: readonly OverlayExtra[];
  /** Opens the overlays panel (the old V2 lane's "+ Add overlay"). */
  addLayer?: () => void;
  /** V2 hide/lock controls, kept with the one overlay track. */
  trackHead?: ReactNode;
  extrasDisabled?: boolean;
  embedded?: boolean;
};
type TrimMode = "move" | "start" | "end";
type TimingDrag = { item: TimelineImageOverlay; pointer: number; x: number; width: number; mode: TrimMode; moved: boolean };
const cap = (num:number,min:number,max:number) => Math.min(max,Math.max(min,num));

function stamp(ms:number) {
  const value=Math.max(0,Math.round(ms));
  return `${Math.floor(value/60000)}:${String(Math.floor(value/1000)%60).padStart(2,"0")}.${String(value%1000).padStart(3,"0")}`;
}
function updateImage(overlays: readonly StudioOverlay[], id:string, patch: Partial<Pick<TimelineImageOverlay,"size"|"timeline"|"name"|"raster"|"opacity"|"rotation"|"motion">>) {
  return overlays.map(item => item.id === id && isTimelineImage(item) ? { ...item, ...patch } : item);
}
function adjustImageTime(range: TimelineImageRange, mode: TrimMode, delta: number, duration: number): TimelineImageRange {
  const min = Math.min(100, duration);
  const inside = (value:number, low:number, high:number) => Math.round(cap(value, Math.min(low, high), Math.max(low, high)));
  if (mode === "start") return {...range, start:inside(range.start+delta,0,Math.min(range.end,duration)-min)};
  if (mode === "end") return {...range, end:inside(range.end+delta,range.start+min,duration)};
  const span=Math.min(range.end-range.start,duration);
  const start=inside(range.start+delta,0,duration-span);
  return {...range,start,end:start+span};
}

export function ImageOverlayTrack({ overlays, selectedId, timeMs, durationMs, disabled, onChange, onSelect, onSeek, extras = [], addLayer, trackHead, extrasDisabled, embedded }: TrackProps) {
  const input=useRef<HTMLInputElement>(null), replaceInput=useRef<HTMLInputElement>(null), rail=useRef<HTMLDivElement>(null), drag=useRef<TimingDrag|null>(null);
  const [draft,setDraft]=useState<{id:string;range:TimelineImageRange}|null>(null);
  const [message,setMessage]=useState("");
  const [loading,setLoading]=useState(false);
  const latest=useRef({ overlays, durationMs, timeMs, disabled, onChange, onSelect, onSeek });
  const alive=useRef(true);
  const skipClick=useRef(false);
  useEffect(() => { latest.current={ overlays, durationMs, timeMs, disabled, onChange, onSelect, onSeek }; });
  useEffect(() => { alive.current=true; return () => { alive.current=false; }; },[]);
  useEffect(() => { if(disabled) { drag.current=null; setDraft(null); } },[disabled]);

  const { rows, extraRows, count }=useMemo(() => {
    const ends:number[]=[];
    const place=(start:number,end:number)=>{
      let row=ends.findIndex(value=>value<=start);
      if(row===-1)row=ends.length;
      ends[row]=end;
      return row;
    };
    // Place images and extras together in start order, so an early blur
    // extra reuses a row that only holds a later image.
    const images=overlays.filter(isTimelineImage).sort((a,b)=>a.timeline.start-b.timeline.start);
    const placed=[
      ...images.map(item=>({start:item.timeline.start,end:item.timeline.end,item,extra:null as OverlayExtra|null})),
      ...extras.map(extra=>({start:extra.start,end:extra.end,item:null as TimelineImageOverlay|null,extra})),
    ].sort((a,b)=>a.start-b.start).map(entry=>({...entry,row:place(entry.start,entry.end)}));
    const rows=placed.flatMap(entry=>entry.item?[{item:entry.item,row:entry.row}]:[]);
    const extraRows=placed.flatMap(entry=>entry.extra?[{extra:entry.extra,row:entry.row}]:[]);
    return { rows, extraRows, count:Math.max(1,ends.length) };
  },[overlays,extras]);
  const selected=overlays.find((item):item is TimelineImageOverlay => item.id===selectedId && isTimelineImage(item));
  const playable=Number.isFinite(durationMs) && durationMs > 0;
  const percent=(ms:number)=>playable ? cap(ms/durationMs*100,0,100):0;

  async function add(file: File, atMs?: number) {
    if(disabled||loading||!playable)return;
    if(overlays.length>=MAX_STUDIO_OVERLAYS){setMessage("Remove an image or visual before adding another.");return;}
    setLoading(true);
    setMessage("");
    try {
      const raster=await readStudioOverlayImage(file);
      if(!alive.current)return;
      const now=latest.current;
      if(now.disabled||now.durationMs<=0)return;
      if(now.overlays.length>=MAX_STUDIO_OVERLAYS)throw new Error("Remove an image or visual before adding another.");
      const min=Math.min(100,now.durationMs);
      const start=Math.round(cap(atMs ?? now.timeMs,0,now.durationMs-min));
      const id=`timeline-image-${crypto.randomUUID()}`;
      const item:TimelineImageOverlay={ id, kind:"image", name:file.name, raster, cueId:"", placement:"center", fit:"popup", size:34, motion:"none",
        timeline:{start,end:Math.round(Math.min(now.durationMs,start+3000)),x:.5,y:.5} };
      now.onChange([...now.overlays,item]);
      now.onSelect(id);
      now.onSeek(start/1000);
      setMessage(`Image added at ${stamp(start)}.`);
    } catch(error) {
      if(alive.current)setMessage(error instanceof Error?error.message:"Could not add this image.");
    } finally { if(alive.current)setLoading(false); }
  }
  function choose(item:TimelineImageOverlay) {
    onSelect(item.id);
    if (!timelineImageVisible(item,timeMs)) onSeek(item.timeline.start/1000);
  }
  function remove(item: TimelineImageOverlay) {
    if(disabled)return;
    onChange(overlays.filter(visual=>visual.id!==item.id));
    if(selectedId===item.id)onSelect("");
    setMessage("Image removed from the timeline.");
  }
  async function replace(item:TimelineImageOverlay,file:File) {
    if(disabled||loading)return;
    setLoading(true);
    setMessage("");
    try {
      const raster=await readStudioOverlayImage(file);
      if(!alive.current)return;
      const now=latest.current;
      if(now.disabled||!now.overlays.some(visual=>visual.id===item.id&&isTimelineImage(visual)))return;
      now.onChange(updateImage(now.overlays,item.id,{name:file.name,raster}));
      setMessage(`Image replaced with ${file.name}. Timing, position and size kept.`);
    } catch(error) {
      if(alive.current)setMessage(error instanceof Error?error.message:"Could not add this image.");
    } finally { if(alive.current)setLoading(false); }
  }
  function commit(item:TimelineImageOverlay,range:TimelineImageRange) {
    if(range.start===item.timeline.start&&range.end===item.timeline.end)return;
    onChange(updateImage(overlays,item.id,{timeline:range}));
    setMessage(`Image range ${stamp(range.start)} to ${stamp(range.end)}.`);
  }
  function startDrag(event:PointerEvent<HTMLButtonElement>, item:TimelineImageOverlay,mode:TrimMode) {
    if(disabled||!playable||event.button!==0||drag.current)return;
    const width=rail.current?.getBoundingClientRect().width;
    if(!width)return;
    skipClick.current=false;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current={item,pointer:event.pointerId,x:event.clientX,width,mode,moved:false};
  }
  function dragRange(event:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;
    if(!d||d.pointer!==event.pointerId||(!d.moved&&Math.abs(event.clientX-d.x)<4))return;
    d.moved=true;
    setDraft({id:d.item.id,range:adjustImageTime(d.item.timeline,d.mode,(event.clientX-d.x)/d.width*durationMs,durationMs)});
  }
  function endDrag(event:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;
    if(!d||d.pointer!==event.pointerId)return;
    drag.current=null; setDraft(null);
    if(!d.moved&&Math.abs(event.clientX-d.x)<4)return;
    skipClick.current=true; onSelect(d.item.id);
    const range=adjustImageTime(d.item.timeline,d.mode,(event.clientX-d.x)/d.width*durationMs,durationMs);
    commit(d.item,range);
    if (!(range.start <= timeMs && timeMs < range.end)) onSeek(range.start/1000);
  }
  function cancelDrag(event:PointerEvent<HTMLButtonElement>) {
    if(drag.current?.pointer!==event.pointerId)return;
    drag.current=null; setDraft(null); skipClick.current=true;
  }
  function keys(event:KeyboardEvent<HTMLButtonElement>,item:TimelineImageOverlay,mode:TrimMode) {
    if(disabled)return;
    if(event.key==="Delete"||event.key==="Backspace"){
      event.preventDefault(); remove(item); return;
    }
    if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;
    event.preventDefault(); event.stopPropagation();
    const delta=(event.key==="ArrowLeft"?-1:1)*(event.shiftKey?10:100);
    const range=adjustImageTime(item.timeline,mode,delta,durationMs);
    onSelect(item.id); commit(item,range);
    if (!(range.start <= timeMs && timeMs < range.end)) onSeek(range.start/1000);
  }
  return <section className={styles.track} data-embedded={embedded || undefined} aria-label="Overlay and effects track">
    {!embedded && <div className={styles.toolbar}>
      {trackHead}
      <span><strong>Overlay / Effects</strong><small>{rows.length + extraRows.length ? `${rows.length + extraRows.length} on timeline` : "Place pictures over the video"}</small></span>
      {addLayer&&<button type="button" className={styles.button} disabled={disabled} onClick={addLayer}>+ Add overlay</button>}
      <button type="button" className={styles.button} disabled={disabled||loading||!playable||overlays.length>=MAX_STUDIO_OVERLAYS} onClick={()=>input.current?.click()}>{loading?"Preparing image…":"+ Add image"}</button>
      <input type="file" ref={input} className={styles.srOnly} tabIndex={-1} aria-label="Upload timeline image" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value="";if(file)void add(file);}} />
      {selected&&<button type="button" className={styles.remove} disabled={disabled} onClick={()=>remove(selected)}>Remove image</button>}
    </div>}
    {embedded && <>
      <input type="file" ref={input} className={styles.srOnly} tabIndex={-1} aria-label="Upload timeline image" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value="";if(file)void add(file);}} />
      <div className={styles.embeddedBar}>
        {addLayer&&<button type="button" className={styles.button} disabled={disabled} onClick={addLayer}>+ Add overlay</button>}
        <button type="button" className={styles.button} disabled={disabled||loading||!playable||overlays.length>=MAX_STUDIO_OVERLAYS} onClick={()=>input.current?.click()}>{loading?"Preparing…":"+ Add image"}</button>
        {selected&&<button type="button" className={styles.remove} disabled={disabled} onClick={()=>remove(selected)}>Remove image</button>}
        <small role="status">{message}</small>
      </div>
    </>}
    {selected&&<div className={styles.embeddedBar} aria-label="Selected image controls">
      <label>Size · {Math.round(selected.size)}%<input type="range" min={10} max={90} value={selected.size} disabled={disabled}
        onChange={event=>onChange(updateImage(overlays,selected.id,{size:Number(event.target.value)}))} /></label>
      <label>Left · {Math.round(selected.timeline.x*100)}%<input type="range" min={0} max={100} value={Math.round(selected.timeline.x*100)} disabled={disabled}
        onChange={event=>onChange(updateImage(overlays,selected.id,{timeline:{...selected.timeline,x:Number(event.target.value)/100}}))} /></label>
      <label>Top · {Math.round(selected.timeline.y*100)}%<input type="range" min={0} max={100} value={Math.round(selected.timeline.y*100)} disabled={disabled}
        onChange={event=>onChange(updateImage(overlays,selected.id,{timeline:{...selected.timeline,y:Number(event.target.value)/100}}))} /></label>
      <label>Opacity · {selected.opacity ?? 100}%<input type="range" min={0} max={100} value={selected.opacity ?? 100} disabled={disabled}
        onChange={event=>onChange(updateImage(overlays,selected.id,{opacity:Number(event.target.value)}))} /></label>
      <label>Rotation · {selected.rotation ?? 0}°<input type="range" min={-180} max={180} value={selected.rotation ?? 0} disabled={disabled}
        onChange={event=>onChange(updateImage(overlays,selected.id,{rotation:Number(event.target.value)}))} /></label>
      <label>Animation<select aria-label="Timeline image animation" value={selected.motion} disabled={disabled}
        onChange={event=>onChange(updateImage(overlays,selected.id,{motion:event.target.value as TimelineImageOverlay["motion"]}))}>
        <option value="none">None</option><option value="fade">Fade</option><option value="pop">Pop in</option></select></label>
      <button type="button" className={styles.button} disabled={disabled||loading} onClick={()=>replaceInput.current?.click()}>{loading?"Preparing…":"Replace image"}</button>
      <input type="file" ref={replaceInput} className={styles.srOnly} tabIndex={-1} aria-label="Replace timeline image" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        onChange={event=>{const file=event.currentTarget.files?.[0];event.currentTarget.value="";if(file)void replace(selected,file);}} />
    </div>}
    <div className={styles.rail} ref={rail} style={{height:count*35+4}}
      onDragOver={event=>{if(Array.from(event.dataTransfer.types).includes("Files")){event.preventDefault();event.dataTransfer.dropEffect=disabled||loading?"none":"copy";}}}
      onDrop={event=>{
        if(!Array.from(event.dataTransfer.types).includes("Files"))return;
        event.preventDefault();
        const file=event.dataTransfer.files[0], rect=event.currentTarget.getBoundingClientRect();
        if(file&&rect.width)void add(file,cap((event.clientX-rect.left)/rect.width,0,1)*durationMs);
      }}>
      {!rows.length&&!extraRows.length&&<small className={styles.empty}>Overlay / Effects — add an image or blur effect here.</small>}
      {rows.map(({item,row})=>{
        const range=draft?.id===item.id?draft.range:item.timeline;
        if(range.start>=durationMs||range.end<=0)return null;
        return <div key={item.id} className={styles.clip} data-active={selectedId===item.id||undefined}
          style={{left:`${percent(range.start)}%`,width:`${Math.max(0,percent(range.end)-percent(range.start))}%`,top:3+row*35}}
          title={`${item.name} · ${stamp(range.start)} – ${stamp(range.end)}`}>
          {(["start","move","end"] as const).map(mode=><button key={mode} type="button" data-mode={mode} disabled={disabled}
            aria-label={`${mode==="move"?"Select or move":mode==="start"?"Trim start of":"Trim end of"} image ${item.name}`}
            aria-pressed={mode==="move"?selectedId===item.id:undefined}
            onPointerDown={event=>startDrag(event,item,mode)} onPointerMove={dragRange} onPointerUp={endDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
            onKeyDown={e=>keys(e,item,mode)} onClick={e=>{if(e.detail>0&&skipClick.current){skipClick.current=false;return;}choose(item);}}>
            {mode==="move"?<span>{item.name}</span>:<i aria-hidden="true"/>}
          </button>)}
        </div>;
      })}
      {extraRows.map(({extra,row},index)=>{
        if(extra.start>=durationMs||extra.end<=0)return null;
        return <button key={`extra-${index}`} type="button" className={styles.extra} disabled={extrasDisabled}
          style={{left:`${percent(extra.start)}%`,width:`${Math.max(0,percent(extra.end)-percent(extra.start))}%`,top:3+row*35}}
          title={`${extra.label} · ${stamp(extra.start)} – ${stamp(extra.end)}`}
          onClick={()=>{onSeek(extra.start/1000);extra.open();}}>
          <span>{extra.label}</span>
        </button>;
      })}
      {playable&&<div className={styles.head} style={{left:`${percent(timeMs)}%`}} aria-hidden="true"/>}
    </div>
    <div className={styles.info}>{selected&&<small>{stamp(selected.timeline.start)} – {stamp(selected.timeline.end)} · Drag edges to trim</small>}<small role="status">{message}</small></div>
  </section>;
}

type PreviewProps=OverlayProps & { width:number; height:number };
type PlacementDrag={pointer:number;clientX:number;clientY:number;width:number;height:number;item:TimelineImageOverlay;mode:"move"|"resize"};

export function ImageOverlayHandles({overlays,selectedId,timeMs,width,height,disabled,onChange}:PreviewProps) {
  const root=useRef<HTMLDivElement>(null), drag=useRef<PlacementDrag|null>(null);
  const item=overlays.find((visual):visual is TimelineImageOverlay=>visual.id===selectedId&&isTimelineImage(visual));
  useEffect(()=>{ if(disabled)drag.current=null; },[disabled]);
  if(disabled||!item||!timelineImageVisible(item,timeMs)||width<=0||height<=0)return null;
  const box=timelineImageRect(item,width,height);
  function update(original:TimelineImageOverlay,mode:"move"|"resize",dx:number,dy:number) {
    const initial=timelineImageRect(original,width,height);
    const current=overlays.find((visual):visual is TimelineImageOverlay=>visual.id===original.id&&isTimelineImage(visual));
    if(!current)return;
    if(mode==="move"){
      const nx=cap((initial.x+initial.width/2+dx)/width,initial.width/2/width,1-initial.width/2/width);
      const ny=cap((initial.y+initial.height/2+dy)/height,initial.height/2/height,1-initial.height/2/height);
      if(Math.abs(nx-current.timeline.x)+Math.abs(ny-current.timeline.y)>.000001)onChange(updateImage(overlays,original.id,{timeline:{...original.timeline,x:nx,y:ny}}));
      return;
    }
    const length=Math.min(width,height)*original.size/100;
    const diagonal=Math.max(1,initial.width**2+initial.height**2);
    const growth=(dx*initial.width+dy*initial.height)/diagonal;
    const size=cap(original.size+100*growth*length/Math.min(width,height),10,90);
    const factor=size/original.size;
    const nextW=initial.width*factor,nextH=initial.height*factor;
    const x=cap((initial.x+nextW/2)/width,nextW/2/width,1-nextW/2/width);
    const y=cap((initial.y+nextH/2)/height,nextH/2/height,1-nextH/2/height);
    if(Math.abs(x-current.timeline.x)+Math.abs(y-current.timeline.y)+Math.abs(size-current.size)>.000001)
      onChange(updateImage(overlays,original.id,{size,timeline:{...original.timeline,x,y}}));
  }
  function start(event:PointerEvent<HTMLButtonElement>,mode:"move"|"resize") {
    if(!item||disabled||event.button!==0||drag.current)return;
    const rect=root.current?.getBoundingClientRect();
    if(!rect?.width||!rect.height)return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current={pointer:event.pointerId,clientX:event.clientX,clientY:event.clientY,width:rect.width,height:rect.height,item,mode};
    event.stopPropagation();
  }
  function move(event:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;
    if(disabled||!d||d.pointer!==event.pointerId)return;
    update(d.item,d.mode,(event.clientX-d.clientX)/d.width*width,(event.clientY-d.clientY)/d.height*height);
  }
  function end(event:PointerEvent<HTMLButtonElement>) {
    if(drag.current?.pointer!==event.pointerId)return;
    move(event); drag.current=null;
  }
  function clear(event:PointerEvent<HTMLButtonElement>) {
    if(drag.current?.pointer===event.pointerId)drag.current=null;
  }
  function key(event:KeyboardEvent<HTMLButtonElement>,mode:"move"|"resize") {
    const directions:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const vector=directions[event.key];
    if(!vector||!item||disabled)return;
    event.preventDefault();event.stopPropagation();
    const step=event.shiftKey ? .05 : .01;
    update(item,mode,vector[0]*width*step,vector[1]*height*step);
  }
  return <div className={styles.monitor} ref={root}>
    <div className={styles.box} style={{left:`${box.x/width*100}%`,top:`${box.y/height*100}%`,width:`${box.width/width*100}%`,height:`${box.height/height*100}%`,transform:item.rotation?`rotate(${item.rotation}deg)`:undefined}}>
      {(["move","resize"] as const).map(mode=><button key={mode} type="button" data-mode={mode} disabled={disabled}
        aria-label={mode==="move"?"Move image in video preview":"Resize image in video preview"}
        title={mode==="move"?"Drag to position · Arrow keys nudge":"Drag to resize · Arrow keys adjust"}
        onPointerDown={event=>start(event,mode)} onPointerMove={move} onPointerUp={end} onLostPointerCapture={clear} onPointerCancel={clear}
        onKeyDown={event=>key(event,mode)} />)}
    </div>
  </div>;
}
