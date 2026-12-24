"use client";

import { FRAME_OPTIONS, type VideoFraming } from "./studio-framing";
import ui from "./workbench.module.css";

export function FramingControls({
  value,
  onChange,
  disabled = false,
}: {
  value: VideoFraming;
  onChange: (value: VideoFraming) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset
      className={ui.toolFields}
      aria-label="Video framing"
      disabled={disabled}
    >
      {value.ratio === "source" && (
        <button
          type="button"
          onClick={(e) => {
            const ratio = e.currentTarget
              .closest("[data-studio-ready]")
              ?.querySelector<HTMLSelectElement>('[aria-label="Canvas ratio"]');
            ratio?.focus();
            try {
              ratio?.showPicker?.();
            } catch {
              /* keyboard focus remains on the header */
            }
          }}
        >
          Choose canvas size
        </button>
      )}
      {value.ratio !== "source" && (
        <label>
          Frame fit
          <select
            value={value.fit}
            onChange={(event) =>
              onChange({
                ...value,
                fit: event.target.value as VideoFraming["fit"],
              })
            }
          >
            <option value="cover">Fill · crop edges</option>
            <option value="contain">Fit · show all</option>
          </select>
        </label>
      )}
    </fieldset>
  );
}
