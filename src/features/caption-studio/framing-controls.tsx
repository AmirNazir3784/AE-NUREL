"use client";

import { Crop } from "lucide-react";
import { type VideoFraming } from "./studio-framing";
import css from "./framing.module.css";

const RATIOS: { ratio: VideoFraming["ratio"]; label: string; help: string }[] = [
  { ratio: "source", label: "Original", help: "Keeps the video's original size and shape. Nothing is cropped." },
  { ratio: "9:16", label: "9:16", help: "Vertical canvas — Shorts, Reels and TikTok." },
  { ratio: "16:9", label: "16:9", help: "Landscape canvas — YouTube and desktop players." },
  { ratio: "1:1", label: "1:1", help: "Square canvas — feed posts." },
  { ratio: "4:5", label: "4:5", help: "Tall feed canvas — Instagram and Facebook posts." },
];

/**
 * Framing section, exact reference style: icon + title, "Aspect ratio"
 * on the right, ratio buttons in one row, Frame fit Fill/Fit segmented.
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
    <fieldset className={css.panel} aria-label="Video framing" disabled={disabled}>
      <div className={css.head}>
        <span className={css.iconTile} aria-hidden="true">
          <Crop size={17} />
        </span>
        <strong className={css.headTitle}>Framing</strong>
        <span className={css.headMeta}>Aspect ratio</span>
      </div>
      <div className={css.ratioGrid} role="group" aria-label="Canvas size">
        {RATIOS.map(({ ratio, label, help }) => (
          <button
            key={ratio}
            type="button"
            className={css.ratioBtn}
            aria-pressed={value.ratio === ratio}
            title={help}
            onClick={() => onChange({ ...value, ratio })}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={css.fitRow}>
        <span className={css.fitLabel}>Frame fit</span>
        <div
          className={css.segmented}
          role="group"
          aria-label="Frame fit"
          aria-disabled={original}
          title={
            original
              ? "Frame fit applies after you choose a canvas size above."
              : value.fit === "cover"
                ? "Fill: the video covers the whole canvas; edges may be cropped."
                : "Fit: the whole video stays visible; empty bars may appear."
          }
        >
          {(
            [
              ["cover", "Fill"],
              ["contain", "Fit"],
            ] as const
          ).map(([fit, label]) => (
            <button
              key={fit}
              type="button"
              aria-pressed={value.fit === fit}
              disabled={original}
              onClick={() => onChange({ ...value, fit })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
