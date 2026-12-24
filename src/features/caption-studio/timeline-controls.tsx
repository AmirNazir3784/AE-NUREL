"use client";
import { memo } from "react";
import skin from "./appearance.module.css";
import {
  Lock,
  LockOpen,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Minus,
  Plus,
} from "lucide-react";
export const TrackHead = memo(function TrackHead({
  id,
  label,
  tracks,
  busy,
  toggleTrack,
  volume,
  onVolume,
}: {
  id: string;
  label?: string;
  tracks: Record<string, boolean>;
  busy: boolean;
  toggleTrack: (id: string) => void;
  volume?: number;
  onVolume?: (value: number) => void;
}) {
  const hidden = tracks[id],
    locked = tracks[id + "Lock"],
    audio = id === "A1" || id === "A2";
  const I = audio ? (hidden ? VolumeX : Volume2) : hidden ? EyeOff : Eye,
    L = locked ? Lock : LockOpen;
  const action =
    (audio ? (hidden ? "Unmute " : "Mute ") : hidden ? "Show " : "Hide ") +
    id +
    (audio ? "" : " in preview");
  return (
    <div className={skin.laneHead} data-track={id}>
      <strong>{label ?? id}</strong>
      <span className={skin.laneHeadBtns}>
      <button
        disabled={busy || (audio && locked)}
        title={action}
        aria-label={action}
        aria-pressed={!!hidden}
        onClick={() => toggleTrack(id)}
      >
        <I size={14} />
      </button>
      <button
        disabled={busy}
        title={(locked ? "Unlock " : "Lock ") + id}
        aria-label={(locked ? "Unlock " : "Lock ") + id}
        aria-pressed={!!locked}
        onClick={() => toggleTrack(id + "Lock")}
      >
        <L size={13} />
      </button>
      </span>
      {audio && onVolume && (
        <input
          className={skin.laneVolume}
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume ?? 0}
          disabled={busy}
          aria-label={(label ?? id) + " volume"}
          title={(label ?? id) + " volume " + Math.round((volume ?? 0) * 100) + "%"}
          onChange={(e) => onVolume(+e.target.value)}
        />
      )}
    </div>
  );
});
export const ZoomControls = memo(function ZoomControls({
  zoom,
  zoomTo,
}: {
  zoom: number;
  zoomTo: (n: number) => void;
}) {
  return (
    <div className={skin.zoom}>
      <button
        aria-label="Zoom out"
        disabled={zoom === 1}
        onClick={() => zoomTo(zoom - 1)}
      >
        <Minus size={15} />
      </button>
      <input
        aria-label="Timeline zoom"
        type="range"
        min="1"
        max="16"
        value={zoom}
        onChange={(e) => zoomTo(+e.target.value)}
      />
      <button
        aria-label="Zoom in"
        disabled={zoom === 16}
        onClick={() => zoomTo(zoom + 1)}
      >
        <Plus size={15} />
      </button>
      <button onClick={() => zoomTo(1)}>Fit</button>
    </div>
  );
});
