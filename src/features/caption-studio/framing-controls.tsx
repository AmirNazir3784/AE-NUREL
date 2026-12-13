"use client";

import { FRAME_OPTIONS, type VideoFraming } from "./studio-framing";
import classes from "./framing.module.css";

export function FramingControls({ value, onChange, disabled = false }: { value: VideoFraming; onChange: (value: VideoFraming) => void; disabled?: boolean }) {
  return <fieldset className={classes.settings} aria-label="Video framing" disabled={disabled}>
    <label>Aspect ratio <select value={value.ratio} onChange={event => onChange({ ...value, ratio: event.target.value as VideoFraming["ratio"] })}>
      {FRAME_OPTIONS.map(([ratio,label]) => <option key={ratio} value={ratio}>{label}</option>)}
    </select></label>
    {value.ratio!=="source" && <label>Frame fit <select value={value.fit} onChange={event => onChange({ ...value, fit: event.target.value as VideoFraming["fit"] })}>
      <option value="cover">Fill · crop edges</option>
      <option value="contain">Fit · show all</option>
    </select></label>}
    {value.ratio!=="source" && <small>Reframed captions stay clear of the frame edges. Fill crops from the centre; Fit preserves the full picture.</small>}
  </fieldset>;
}
