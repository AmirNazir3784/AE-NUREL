"use client";

import { FRAME_OPTIONS, type VideoFraming } from "./studio-framing";
import css from "./framing.module.css";

const RATIO_HELP: Record<VideoFraming["ratio"], string> = {
  source: "Keeps the video's original size and shape. Nothing is cropped.",
  "16:9": "Landscape canvas — YouTube and desktop players.",
  "9:16": "Vertical canvas — Shorts, Reels and TikTok.",
  "1:1": "Square canvas — feed posts.",
  "4:5": "Tall feed canvas — Instagram and Facebook posts.",
};

/**
 * Canvas size (aspect ratio) + frame fit, explained in place.
 * The same framing value is also shown in the workspace header select;
 * changing it here updates the preview and export exactly the same way.
 */
export function FramingControls({
  value,
  onChange,
  disabled = false,
}: {
  value: VideoFraming;
  onChange: (value: VideoFraming) => void;
  disabled?: boolean;
}) {
  const original = value.ratio === "source";
  return (
    <fieldset
      className={css.framing}
      aria-label="Video framing"
      disabled={disabled}
    >
      <p className={css.helper}>
        Choose the canvas size (aspect ratio) for the exported video.
      </p>
      <label>
        Canvas size
        <select
          aria-label="Canvas size"
          value={value.ratio}
          onChange={(event) =>
            onChange({
              ...value,
              ratio: event.target.value as VideoFraming["ratio"],
            })
          }
        >
          {FRAME_OPTIONS.map(([ratio, label]) => (
            <option key={ratio} value={ratio}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p className={css.helper} role="status">
        {RATIO_HELP[value.ratio]}
      </p>
      <label>
        Frame fit
        <select
          aria-label="Frame fit"
          value={value.fit}
          disabled={original}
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
      <p className={css.helper}>
        {original
          ? "Frame fit applies after you choose a canvas size above."
          : value.fit === "cover"
            ? "Fill: the video covers the whole canvas; edges may be cropped."
            : "Fit: the whole video stays visible; empty bars may appear."}
      </p>
    </fieldset>
  );
}
