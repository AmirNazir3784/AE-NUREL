"use client";
import { ToolDisclosure } from "./inspector-ui";
import { useEffect, useRef, useState } from "react";
import {
  isStudioEmoji, isTimedOverlayCue, isTimelineImage, MAX_STUDIO_OVERLAYS, readStudioOverlayImage,
  type StudioOverlay, type OverlayAppearance, type OverlayCue, type OverlayMotion, type OverlayPlacement,
} from "./studio-overlays";
import styles from "./overlay-controls.module.css";

const EMOJI = ["🔥", "✨", "😂", "👏", "✅", "💡", "🎯", "❤️", "🙌", "🚀"];
const PLACEMENTS: [OverlayPlacement, string][] = [
  ["top-left","Top left"],["top","Top center"],["top-right","Top right"],
  ["left","Middle left"],["center","Center"],["right","Middle right"],
  ["bottom-left","Bottom left"],["bottom","Bottom center"],["bottom-right","Bottom right"],
];

type Props = { cues: readonly OverlayCue[]; overlays: readonly StudioOverlay[]; onChange: (next: StudioOverlay[]) => void; disabled?: boolean; selectedCueId?: string };
function time(ms: number) {
  const cents = Math.round(ms/10);
  return `${Math.floor(cents/6000)}:${((cents%6000)/100).toFixed(2).padStart(5,"0")}`;
}

export function OverlayControls({ cues, overlays, onChange, disabled = false, selectedCueId }: Props) {
  const input = useRef<HTMLInputElement>(null), replaceInput = useRef<HTMLInputElement>(null), live = useRef(true), sequence = useRef(0);
  const latest = useRef(overlays);
  latest.current = overlays;
  useEffect(() => { live.current = true; return () => { live.current = false; }; },[]);
  const [anchor, setAnchor] = useState("");
  const [activeId,setActiveId] = useState("");
  const [emoji,setEmoji] = useState("");
  const [placement,setPlacement] = useState<OverlayPlacement>("top-right");
  const [motion,setMotion] = useState<OverlayMotion>("pop");
  const [size,setSize] = useState(28);
  const [opacity,setOpacity] = useState(100);
  const [rotation,setRotation] = useState(0);
  const [pipAspect,setPipAspect] = useState("");
  const [pending,setPending] = useState<{name:string;raster:HTMLCanvasElement}|null>(null);
  const [kind,setKind] = useState<"emoji" | "image">("emoji");
  const [fit,setFit] = useState<"popup" | "fill">("popup");
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const timed = cues.filter(isTimedOverlayCue);
  const captionOverlays = overlays.filter(item => !isTimelineImage(item));
  const editing = captionOverlays.find(item => item.id === activeId);
  const cueId = timed.some(cue => cue.id === anchor) ? anchor : editing ? "" :
    timed.find(cue => cue.id === selectedCueId)?.id ?? timed[0]?.id ?? "";
  const noMore = overlays.length >= MAX_STUDIO_OVERLAYS;
  const busy = disabled || loading;
  const canAdd = Boolean(cueId) && !busy && !noMore;
  const appearance: OverlayAppearance = { cueId,placement,size,motion: kind === "image" && fit === "fill" && motion === "pop" ? "fade" : motion };
  const option = (cue: OverlayCue,index: number) => `${index+1}. ${time(cue.start!)} · ${cue.text?.trim().replace(/\s+/g," ").slice(0,48) || "Untitled caption"}`;
  function addEmoji() {
    if (!canAdd) return;
    const text = emoji.trim();
    if (!isStudioEmoji(text)) { setError("Choose or paste one emoji."); return; }
    onChange([...overlays,{id:`popup-${Date.now()}-${++sequence.current}`,kind:"emoji",text,opacity,rotation,...appearance}]);
    setError(""); setEmoji("");
  }
  async function addImage(file: File) {
    if (!canAdd) return;
    setLoading(true); setError("");
    try {
      const raster = await readStudioOverlayImage(file);
      if (!live.current) return;
      // A timeline image may have been added while this file decoded;
      // append to the latest list, never the snapshot from the click.
      if (latest.current.length >= MAX_STUDIO_OVERLAYS) { setError(`Remove a visual to add another. Maximum ${MAX_STUDIO_OVERLAYS}.`); return; }
      onChange([...latest.current,{id:`popup-${Date.now()}-${++sequence.current}`,kind:"image",name:file.name,raster,fit,opacity,rotation,pipAspect:pipAspect||undefined,...appearance}]);
    } catch (cause) { if (live.current) setError(cause instanceof Error ? cause.message : "Could not add this image."); }
    finally { if (live.current) setLoading(false); }
  }
  async function replaceImage(file: File) {
    if (!editing || editing.kind !== "image" || busy) return;
    setLoading(true); setError("");
    try {
      const raster = await readStudioOverlayImage(file);
      // Staged until Save, so Cancel really cancels the replacement.
      if (live.current) setPending({name:file.name,raster});
    } catch (cause) { if (live.current) setError(cause instanceof Error ? cause.message : "Could not add this image."); }
    finally { if (live.current) setLoading(false); }
  }
  function edit(item: StudioOverlay) {
    setActiveId(item.id); setKind(item.kind); setAnchor(item.cueId);
    setPlacement(item.placement); setSize(item.size); setMotion(item.motion);
    setOpacity(item.opacity ?? 100); setRotation(item.rotation ?? 0);
    setPipAspect(item.kind === "image" ? item.pipAspect ?? "" : ""); setPending(null);
    setEmoji(item.kind === "emoji" ? item.text : ""); setFit(item.kind === "image" ? item.fit : "popup"); setError("");
  }
  function reset() { setActiveId(""); setAnchor(""); setEmoji(""); setPending(null); setError(""); }
  function saveEdit() {
    if (!editing || !cueId || busy) return;
    const text = emoji.trim();
    if (editing.kind === "emoji" && !isStudioEmoji(text)) { setError("Choose or paste one emoji."); return; }
    onChange(overlays.map(item => item.id !== editing.id ? item : item.kind === "emoji" ? {...item,...appearance,text,opacity,rotation} : {...item,...appearance,fit,opacity,rotation,pipAspect:pipAspect||undefined,...(pending?{name:pending.name,raster:pending.raster}:{})}));
    reset();
  }
  function remove(id: string) {
    onChange(overlays.filter(item => item.id !== id));
    if (id === activeId) reset();
  }
  return <ToolDisclosure className={styles.panel} summary={ <><span>Caption popups — emoji &amp; B-roll</span><small>{captionOverlays.length ? `${captionOverlays.length} added` : "Synced to a caption"}</small></> }>
    <div className={styles.body}>
      {timed.length>0 && <p>Each popup appears with the caption you choose. For a picture at a set time instead, use Timeline image above.</p>}
      {!timed.length ? null :
        <fieldset className={styles.form} disabled={busy}>
          <legend>{editing ? "Edit popup" : "Add a caption popup"}</legend>
          {!editing && <div className={styles.switcher} role="group" aria-label="Visual type">
            <button type="button" aria-pressed={kind==="emoji"} onClick={() => {setKind("emoji");setError("");}}>Emoji</button>
            <button type="button" aria-pressed={kind==="image"} onClick={() => {setKind("image");setError("");}}>B-roll image</button>
          </div>}
          <label>Show with caption
            <select aria-label="Overlay caption" value={cueId} onChange={event => setAnchor(event.target.value)}>
              {!cueId && <option value="">Choose a timed caption</option>}
              {timed.map((cue,index)=><option key={cue.id} value={cue.id}>{option(cue,index)}</option>)}
            </select>
          </label>
          {kind === "emoji" ? <>
            <div className={styles.emoji} aria-label="Suggested emojis" role="group">
              {EMOJI.map(value => <button type="button" key={value} aria-pressed={emoji===value} onClick={() => setEmoji(value)}>{value}</button>)}
            </div>
            <label>Emoji<input value={emoji} onChange={event => setEmoji(event.target.value)} placeholder="Choose above or paste one" maxLength={32} /></label>
          </> : <label>Image layout
            <select aria-label="Image layout" value={fit} onChange={event => setFit(event.target.value as "popup" | "fill")}>
              <option value="popup">Picture-in-picture</option><option value="fill">Fill the video frame</option>
            </select>
          </label>}
          <div className={styles.grid}>
            {(kind === "emoji" || fit === "popup") && <label>Placement
              <select aria-label="Overlay placement" value={placement} onChange={event => setPlacement(event.target.value as OverlayPlacement)}>{PLACEMENTS.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select>
            </label>}
            <label>Animation
              <select aria-label="Overlay animation" value={appearance.motion} onChange={event => setMotion(event.target.value as OverlayMotion)}>
                <option value="none">None</option><option value="fade">Fade</option>{(kind === "emoji" || fit === "popup") && <option value="pop">Pop in</option>}
              </select>
            </label>
          </div>
          {(kind === "emoji" || fit === "popup") && <label>Size · {size}%<input type="range" min={10} max={90} value={size} onChange={event => setSize(Number(event.target.value))} /></label>}
          {kind === "image" && fit === "popup" && <label>PiP shape
            <select aria-label="PiP shape" value={pipAspect} onChange={event => setPipAspect(event.target.value)}>
              <option value="">Original shape</option><option value="9:16">9:16</option><option value="1:1">1:1</option><option value="4:5">4:5</option><option value="16:9">16:9</option>
            </select>
          </label>}
          <label>Opacity · {opacity}%<input type="range" min={0} max={100} value={opacity} onChange={event => setOpacity(Number(event.target.value))} /></label>
          {(kind === "emoji" || fit === "popup") && <label>Rotation · {rotation}°<input type="range" min={-180} max={180} value={rotation} onChange={event => setRotation(Number(event.target.value))} /></label>}
          {editing?.kind === "image" && <>
            <div className={styles.actions}>
              <button type="button" className="button button-secondary" onClick={() => replaceInput.current?.click()}>{loading ? "Preparing image…" : pending ? `Replace with ${pending.name}` : "Replace image"}</button>
              <input className="sr-only" tabIndex={-1} aria-label="Replace B-roll image" ref={replaceInput} type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" onChange={event => { const file=event.currentTarget.files?.[0]; event.currentTarget.value=""; if (file) void replaceImage(file); }} />
            </div>
            {pending && <small>New picture applies when you Save visual. Cancel keeps the current picture.</small>}
          </>}
          <div className={styles.actions}>{editing ? <>
            <button type="button" className="button button-primary" onClick={saveEdit} disabled={!cueId}>Save visual</button>
            <button type="button" className="button button-secondary" onClick={reset}>Cancel</button>
          </> : kind === "emoji" ?
            <button type="button" className="button button-primary" onClick={addEmoji} disabled={!canAdd}>Add emoji popup</button> : <>
            <button type="button" className="button button-primary" onClick={() => input.current?.click()} disabled={!canAdd}>{loading ? "Preparing image…" : "Choose image"}</button>
            <input className="sr-only" tabIndex={-1} aria-label="Upload local B-roll image" ref={input} type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" onChange={event => { const file=event.currentTarget.files?.[0]; event.currentTarget.value=""; if (file) void addImage(file); }} />
            <small>PNG, JPEG, WebP · up to 12 MiB</small>
          </>}</div>
          {noMore && !editing && <p className={styles.note}>Remove a visual to add another. Maximum {MAX_STUDIO_OVERLAYS}.</p>}
        </fieldset>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {captionOverlays.length > 0 && <ul className={styles.items} aria-label="Added visuals">
        {captionOverlays.map(item => {
          const index = timed.findIndex(cue => cue.id === item.cueId);
          const title = item.kind === "image" ? item.name : item.text;
          return <li key={item.id}><div><strong title={title}>{title}</strong><small>{index < 0 ? "Caption unavailable" : option(timed[index]!,index)}</small></div>
            <button type="button" className="button button-secondary" onClick={() => edit(item)} disabled={busy||!timed.length} aria-label={`Edit visual ${title}`}>Edit</button>
            <button type="button" className="button button-secondary" onClick={() => remove(item.id)} disabled={busy} aria-label={`Remove visual ${title}`}>Remove</button></li>;
        })}
      </ul>}
    </div>
  </ToolDisclosure>;
}
