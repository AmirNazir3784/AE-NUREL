"use client";

import { FRAME_OPTIONS, type VideoFraming } from "./studio-framing";
import ui from "./workbench.module.css";

export function FramingControls({ value, onChange, disabled = false }: { value: VideoFraming; onChange: (value: VideoFraming) => void; disabled?: boolean }) {
  return <fieldset className={ui.toolFields} aria-label="Video framing" disabled={disabled}>
    <div className={ui.aspectGrid} role="group" aria-label="Aspect ratio">
      {FRAME_OPTIONS.map(([ratio,label]) => <button key={ratio} type="button" aria-pressed={ratio === value.ratio} onClick={() => onChange({ ...value, ratio })}>
        <i data-ratio={ratio} /><strong>{ratio === "source" ? "Original" : ratio}</strong><small>{ratio === "source" ? "Source" : label.replace(/^\S+\s*[·—-]?\s*/, "")}</small>
      </button>)}
    </div>
    {value.ratio !== "source" && <label>Frame fit<select value={value.fit} onChange={event => onChange({ ...value, fit: event.target.value as VideoFraming["fit"] })}>
      <option value="cover">Fill · crop edges</option><option value="contain">Fit · show all</option>
    </select></label>}
  </fieldset>;
}
