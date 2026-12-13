"use client";
import { useId, useRef, type CSSProperties } from "react";
import { Icon } from "@/components/ui/icon";
import styles from "./studio.module.css";

// The monitor's master level stays independent of the temporary Razor gain applied to the element.
export function PreviewAudioControls({ audio, onChange, hasAudio, disabled }: {
  audio: { volume: number; muted: boolean }; onChange: (next: {volume: number; muted: boolean}) => void;
  hasAudio: boolean; disabled: boolean;
}) {
  const audible = useRef(1), id = useId();
  const silent = audio.muted || audio.volume === 0;
  function toggle() {
    if (audio.volume > 0) audible.current = audio.volume;
    onChange(silent ? { volume: audio.volume || audible.current, muted: false } : { ...audio, muted: true });
  }
  return <div className={styles.previewAudio} role="group" aria-label="Preview audio">
    <button type="button" title={silent ? "Unmute preview" : "Mute preview"} aria-label={silent ? "Unmute preview" : "Mute preview"} aria-pressed={silent} disabled={disabled || !hasAudio} onClick={toggle}><Icon name={silent ? "volume-off" : "volume"} size={18} /></button>
    <div className={styles.volumePopover}>
      <label htmlFor={id} className="sr-only">Volume</label>
      <input id={id} aria-label="Preview volume" type="range" min={0} max={1} step={.05} value={audio.volume} style={{ "--range-fill": `${audio.volume * 100}%` } as CSSProperties} aria-valuetext={silent ? "Muted" : `${Math.round(audio.volume * 100)} percent`} disabled={disabled || !hasAudio} onChange={event => { const volume=Number(event.target.value); if(volume>0)audible.current=volume; onChange({volume,muted:false}); }} />
      <output htmlFor={id}>{!hasAudio ? "No audio" : silent ? "Muted" : `${Math.round(audio.volume * 100)}%`}</output>
    </div>
  </div>;
}
