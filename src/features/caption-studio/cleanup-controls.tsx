"use client";
import { ToolDisclosure } from "./inspector-ui";

import { useId, useState, type CSSProperties } from "react";
import {
  FILLERS,
  keptDuration,
  makeKept,
  type Cut,
  type CutKind,
} from "./studio-cleanup";
import css from "./cleanup.module.css";
import { Icon } from "@/components/ui/icon";

type Result = Cut[] | null;
export type SilenceOptions = {
  threshold: number;
  minimum: number;
  pad: number;
};
function seconds(ms: number) {
  return (ms / 1000).toFixed(2) + " s";
}
function cueTime(ms: number) {
  return `${Math.floor(ms / 60000)}:${((ms % 60000) / 1000).toFixed(2).padStart(5, "0")}`;
}
export function CleanupControls(props: {
  initialMode?: CutKind;
  duration: number;
  hasAudio: boolean;
  hasWords: boolean;
  busy: boolean;
  scanProgress: number | null;
  pauses: Result;
  fillers: Result;
  manual: Cut[];
  sourceTime: () => number;
  selected: ReadonlySet<string>;
  preview: boolean;
  onScan: (options: SilenceOptions) => void;
  onFind: (query: string) => void;
  onToggle: (cuts: Cut[], enabled: boolean) => void;
  onManual: (start: number, end: number) => void;
  onDelete: (cut: Cut) => void;
  onReset: () => void;
  onPreview: (enabled: boolean) => void;
  onSeek: (ms: number) => void;
  onCancel: () => void;
  captionWarning: boolean;
}) {
  const id = useId();
  const [mode, setMode] = useState<CutKind>(props.initialMode ?? "silence");
  const [threshold, setThreshold] = useState(-40),
    [minimum, setMinimum] = useState(0.5),
    [pad, setPad] = useState(0.08),
    [terms, setTerms] = useState(FILLERS);
  const [first, setFirst] = useState("0"),
    [last, setLast] = useState("");
  const all = [
    ...(props.pauses ?? []),
    ...(props.fillers ?? []),
    ...props.manual,
  ].filter((c) => props.selected.has(c.id));
  const remaining = keptDuration(makeKept(all, props.duration)),
    saved = props.duration - remaining;
  const visible =
    mode === "silence"
      ? props.pauses
      : mode === "filler"
        ? props.fillers
        : props.manual;
  const group = visible ?? [],
    checked = group.filter((c) => props.selected.has(c.id)).length;
  return (
    <ToolDisclosure
      className={css.cleanup}
      summary={
        <>
          <div>
            <strong>Clean up video</strong>
            <small>Silence, filler words and manual cuts</small>
          </div>
          {saved > 0 && <span>{seconds(saved)} removed</span>}
        </>
      }
    >
      <div className={css.body}>
        <div className={css.mode} role="group" aria-label="Cleanup tool">
          <button
            type="button"
            aria-pressed={mode === "silence"}
            onClick={() => setMode("silence")}
          >
            Pauses
          </button>
          <button
            type="button"
            aria-pressed={mode === "filler"}
            onClick={() => setMode("filler")}
          >
            Fillers
          </button>
          <button
            type="button"
            aria-pressed={mode === "manual"}
            onClick={() => setMode("manual")}
          >
            Manual
          </button>
        </div>
        {mode === "manual" ? (
          <>
            <p>Cut any section by time.</p>
            <div className={css.settings}>
              <label>
                In (seconds)
                <input
                  type="number"
                  min={0}
                  max={props.duration / 1000}
                  step=".001"
                  value={first}
                  disabled={props.busy}
                  onChange={(e) => setFirst(e.target.value)}
                />
              </label>
              <label>
                Out (seconds)
                <input
                  type="number"
                  min={0}
                  max={props.duration / 1000}
                  step=".001"
                  value={last}
                  placeholder="0.0"
                  disabled={props.busy}
                  onChange={(e) => setLast(e.target.value)}
                />
              </label>
            </div>
            <div className={css.markRow}>
              <button
                type="button"
                disabled={props.busy}
                onClick={() => setFirst((props.sourceTime() / 1000).toFixed(3))}
              >
                Mark in at playhead
              </button>
              <button
                type="button"
                disabled={props.busy}
                onClick={() => setLast((props.sourceTime() / 1000).toFixed(3))}
              >
                Mark out at playhead
              </button>
            </div>
            <button
              type="button"
              data-cta
              className={css.primary}
              disabled={props.busy || !first.trim() || !last.trim()}
              onClick={() =>
                props.onManual(Number(first) * 1000, Number(last) * 1000)
              }
            >
              <Icon name="scissors" size={15} />
              Add cut
            </button>
          </>
        ) : !props.hasAudio ? (
          <p>This video has no audio track to analyze.</p>
        ) : mode === "silence" ? (
          <>
            <label>
              Minimum pause {minimum.toFixed(1)} s
              <input
                type="range"
                min=".2"
                max="2"
                step=".1"
                value={minimum}
                disabled={props.busy}
                onChange={(e) => setMinimum(+e.target.value)}
              />
            </label>
            <details>
              <summary>Detection settings</summary>
              <div className={css.settings}>
                {" "}
                <label>
                  Threshold <output>{threshold} dB</output>
                  <input
                    aria-label="Silence threshold"
                    style={
                      {
                        "--fill": `${((threshold + 65) / 43) * 100}%`,
                      } as CSSProperties
                    }
                    type="range"
                    min="-65"
                    max="-22"
                    step="1"
                    value={threshold}
                    disabled={props.busy}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                  />
                </label>{" "}
                <label>
                  Keep at edges
                  <select
                    value={pad}
                    disabled={props.busy}
                    onChange={(e) => setPad(Number(e.target.value))}
                  >
                    <option value={0}>None</option>
                    <option value={0.04}>40 ms</option>
                    <option value={0.08}>80 ms</option>
                    <option value={0.12}>120 ms</option>
                    <option value={0.18}>180 ms</option>
                  </select>
                </label>
              </div>
            </details>
            <button
              type="button"
              data-cta
              className={css.primary}
              disabled={props.busy}
              onClick={() =>
                props.onScan({
                  threshold,
                  minimum: minimum * 1000,
                  pad: pad * 1000,
                })
              }
            >
              <Icon name="audio" size={15} />
              {props.pauses ? "Scan again" : "Scan for pauses"}
            </button>
          </>
        ) : (
          <>
            <p>
              {props.hasWords
                ? "Pick the words to cut. Short sounds like “um” may be missed."
                : "Generate captions first."}
            </p>
            <label htmlFor={id}>Fillers</label>
            <textarea
              id={id}
              rows={3}
              value={terms}
              maxLength={300}
              onChange={(e) => setTerms(e.target.value)}
              disabled={props.busy}
            />
            <button
              type="button"
              data-cta
              className={css.primary}
              disabled={!props.hasWords || !terms.trim() || props.busy}
              onClick={() => props.onFind(terms)}
            >
              <Icon name="spark" size={15} />
              Find filler words
            </button>
          </>
        )}
        {props.scanProgress !== null && (
          <div className={css.selection} role="status">
            <progress max={100} value={props.scanProgress} />
            <span>Scanning audio · {props.scanProgress}%</span>
            <button type="button" onClick={props.onCancel}>
              Cancel scan
            </button>
          </div>
        )}
        {visible !== null && (
          <div className={css.matches}>
            <div className={css.selection}>
              <strong>
                {group.length}{" "}
                {mode === "silence"
                  ? group.length === 1
                    ? "pause"
                    : "pauses"
                  : mode === "filler"
                    ? group.length === 1
                      ? "match"
                      : "matches"
                    : group.length === 1
                      ? "manual cut"
                      : "manual cuts"}
              </strong>
              {group.length > 0 && (
                <>
                  <span>
                    {checked} selected ·{" "}
                    {seconds(
                      props.duration -
                        keptDuration(
                          makeKept(
                            group.filter((c) => props.selected.has(c.id)),
                            props.duration,
                          ),
                        ),
                    )}
                  </span>
                  <button
                    type="button"
                    disabled={props.busy}
                    onClick={() =>
                      props.onToggle(group, checked !== group.length)
                    }
                  >
                    {checked === group.length ? "Clear" : "Select all"}
                  </button>
                </>
              )}
            </div>
            {!group.length && (
              <p>
                {mode === "silence"
                  ? "No pauses match these settings."
                  : mode === "filler"
                    ? "No matching timed words were found."
                    : "No manual cuts yet."}
              </p>
            )}
            {group.length > 0 && (
              <ul
                aria-label={
                  mode === "silence"
                    ? "Detected pauses"
                    : mode === "filler"
                      ? "Detected filler words"
                      : "Manual cuts"
                }
              >
                {group.map((c) => (
                  <li key={c.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={props.selected.has(c.id)}
                        onChange={(e) => props.onToggle([c], e.target.checked)}
                        disabled={props.busy}
                      />
                      <span>
                        <b dir="auto">{c.label}</b>
                        <small>
                          {cueTime(c.start)} – {cueTime(c.end)} ·{" "}
                          {seconds(c.end - c.start)}
                        </small>
                      </span>
                    </label>
                    <button
                      type="button"
                      disabled={props.busy}
                      onClick={() => props.onSeek(c.start)}
                      aria-label={`Go to ${c.label} at ${cueTime(c.start)}`}
                    >
                      Go to
                    </button>
                    {mode === "manual" && (
                      <button
                        type="button"
                        disabled={props.busy}
                        onClick={() => props.onDelete(c)}
                        aria-label={`Delete manual cut at ${cueTime(c.start)}`}
                      >
                        Delete
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {saved > 0 && (
          <div className={css.footer}>
            <p aria-live="polite">
              <strong>{seconds(saved)} removed</strong> · Edited duration{" "}
              {seconds(remaining)}
            </p>
            <label>
              <input
                type="checkbox"
                checked={props.preview}
                onChange={(e) => props.onPreview(e.target.checked)}
                disabled={props.busy}
              />
              Skip cuts during preview
            </label>
            <button type="button" onClick={props.onReset} disabled={props.busy}>
              Clear cut selections
            </button>

            {props.captionWarning && (
              <small>Check edited captions before exporting.</small>
            )}
          </div>
        )}
      </div>
    </ToolDisclosure>
  );
}
