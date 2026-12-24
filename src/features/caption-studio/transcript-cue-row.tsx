"use client";

import { useId, useState, type KeyboardEventHandler, type Ref } from "react";
import { Play, X } from "lucide-react";

type Props = {
  number: number;
  timeLabel: string;
  exactStart: string;
  text: string;
  selected: boolean;
  disabled: boolean;
  canPlay: boolean;
  active?: boolean;
  textRef?: Ref<HTMLTextAreaElement>;
  startDraft: string;
  endDraft: string;
  invalidStart: boolean;
  invalidEnd: boolean;
  onPlay: () => void;
  initialTimingOpen?: boolean;
  onSelect: () => void;
  onSelectTime?: () => void;
  onTextChange: (value: string) => void;
  onTimeChange: (field: "start" | "end", value: string) => void;
  onCommit: () => void;
  onTextKeyDown: KeyboardEventHandler<HTMLTextAreaElement>;
  onDelete: () => void;
};

/** Existing cue editing callbacks; the component only controls presentation. */
export function TranscriptCueRow({
  number, timeLabel, exactStart, text, selected, disabled, canPlay, active,
  textRef, startDraft, endDraft, invalidStart, invalidEnd,
  onPlay, onSelect, onSelectTime, initialTimingOpen, onTextChange, onTimeChange, onCommit, onTextKeyDown, onDelete,
}: Props) {
  const timingId = useId();
  const [timingOpen, setTimingOpen] = useState(selected && (!!initialTimingOpen || invalidStart || invalidEnd));
  return (
    <div data-cx-line data-cx-line-editing={selected || undefined}>
      <div data-cx-line-main>
        <div data-cx-time-chip role="group" aria-label={`Caption ${number} timing`}>
          <button type="button" data-cx-line-play disabled={disabled || !canPlay}
            title="Play this caption" aria-label={`Play caption ${number}`} onClick={onPlay}>
            <Play size={11} aria-hidden="true" />
          </button>
          <button type="button" data-cx-line-time disabled={disabled}
            aria-label={`Edit timing for caption ${number}: ${exactStart || "timing needs correction"}`}
            aria-expanded={selected ? timingOpen : undefined}
            aria-controls={selected ? timingId : undefined}
            aria-invalid={selected && (invalidStart || invalidEnd) || undefined}
            title={exactStart || "Check timing"}
            onClick={selected ? () => setTimingOpen(open => !open) : onSelectTime ?? onSelect}>
            {timeLabel === "Check timing" ? "—" : timeLabel}
          </button>
        </div>
        {selected ? (
          <textarea data-cx-line-text
            aria-label={`Caption ${number} text`} ref={textRef}
            rows={1} dir="auto" maxLength={2000} value={text} disabled={disabled}
            onChange={event => onTextChange(event.target.value)}
            onKeyDown={onTextKeyDown} onBlur={onCommit} />
        ) : (
          <button type="button" data-cx-line-text dir="auto" disabled={disabled}
            title={text} aria-label={`Select caption ${number}: ${text || "Empty caption"}${active ? ", at playhead" : ""}`}
            onClick={onSelect}>{text || "Empty caption"}</button>
        )}
        {selected && <button type="button" data-cx-line-delete disabled={disabled}
          title="Delete caption" aria-label={`Delete caption ${number}`} onClick={onDelete}>
          <X size={13} aria-hidden="true" />
        </button>}
      </div>
      {selected && (timingOpen || invalidStart || invalidEnd) && (
        <div id={timingId} data-cx-timing-editor>
          <label><span>Start</span>
            <input aria-label="Start time" dir="ltr" inputMode="decimal" value={startDraft} aria-invalid={invalidStart} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setTimingOpen(false); }}
              disabled={disabled} onChange={e => onTimeChange("start", e.target.value)} onBlur={onCommit} />
          </label>
          <label><span>End</span>
            <input aria-label="End time" dir="ltr" inputMode="decimal" value={endDraft} aria-invalid={invalidEnd} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setTimingOpen(false); }}
              disabled={disabled} onChange={e => onTimeChange("end", e.target.value)} onBlur={onCommit} />
          </label>
          {(invalidStart || invalidEnd) && <small role="alert">End time must be after start time.</small>}
        </div>
      )}
    </div>
  );
}
