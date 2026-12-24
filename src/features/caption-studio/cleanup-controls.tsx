"use client";
import { ToolDisclosure } from "./inspector-ui";

import { useEffect, useId, useState, type CSSProperties } from "react";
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
  const total = ms / 1000;
  if (total < 60) return total.toFixed(2) + " s";
  const whole = Math.round(total);
  return `${Math.floor(whole / 60)}m ${String(whole % 60).padStart(2, "0")}s`;
}
function cueTime(ms: number) {
  const hundredths = Math.round(ms / 10);
  const h = Math.floor(hundredths / 360000);
  const rest = `${String(Math.floor(hundredths / 6000) % 60).padStart(2, "0")}:${String(Math.floor(hundredths / 100) % 60).padStart(2, "0")}.${String(hundredths % 100).padStart(2, "0")}`;
  return h ? `${h}:${rest}` : rest;
}
export function CleanupControls(props: {
  initialMode?: CutKind;
  /** Incremented by the parent each time it asks for a specific mode,
   * so settings below survive mode switches (no remount by key). */
  modeRequest?: number;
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
  const [sensitivity, setSensitivity] = useState(50);
  const [scanned, setScanned] = useState<SilenceOptions | null>(null);
  const [foundTerms, setFoundTerms] = useState<string | null>(null);
  useEffect(() => {
    if (props.initialMode) setMode(props.initialMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.modeRequest]);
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
  const longPauses = (props.pauses ?? []).filter((c) => c.end - c.start > 500);
  const autoCut =
    longPauses.length > 0 && longPauses.every((c) => props.selected.has(c.id));
  const fillerOn =
    !!props.fillers?.length &&
    props.fillers.every((c) => props.selected.has(c.id));
  const scanStale =
    !!props.pauses &&
    !!scanned &&
    (scanned.threshold !== threshold ||
      scanned.minimum !== minimum * 1000 ||
      scanned.pad !== pad * 1000);
  const fillerStale =
    !!props.fillers && foundTerms !== null && foundTerms !== terms;
  const sensitivityTerms = (value: number) =>
    value < 34
      ? "um, uh, erm, er, umm, uhh"
      : value < 67
        ? FILLERS
        : FILLERS + ", actually, basically, literally, right, so";
  return (
    <ToolDisclosure
      className={css.cleanup}
      summary={
        <>
          <div>
            <strong>Filler Words &amp; Silences</strong>
            <small>Checklist, auto-cut pauses and filler sensitivity</small>
          </div>
        </>
      }
    >
      <div className={css.body}>

        {(props.pauses?.length || props.fillers?.length) ? (
          <div className={css.combined}>
            <ul aria-label="Filler words and silences checklist">
              {[...(props.pauses ?? []), ...(props.fillers ?? [])]
                .sort((a, b) => a.start - b.start)
                .map((c) => (
                  <li key={c.id}>
                    <label>
                      <input type="checkbox" checked={props.selected.has(c.id)} disabled={props.busy}
                        onChange={(e) => props.onToggle([c], e.target.checked)} />
                      <span>
                        <b dir="auto">{c.kind === "silence" ? "Silence" : c.label}</b>
                        <small>{cueTime(c.start)} · {seconds(c.end - c.start)}</small>
                      </span>
                    </label>
                    <button type="button" disabled={props.busy} onClick={() => props.onSeek(c.start)}
                      aria-label={`Go to ${c.label} at ${cueTime(c.start)}`}>Go to</button>
                  </li>
                ))}
            </ul>
            <button type="button" data-cta className={css.primary} disabled={props.busy || !all.length}
              onClick={() => props.onPreview(true)}>
              Preview without selected ({all.length})
            </button>
            <label className={css.switchRow}>
              <span>Auto-cut pauses &gt;0.5s</span>
              <input type="checkbox" role="switch" checked={autoCut} disabled={props.busy || !longPauses.length}
                onChange={(e) => {
                  if (longPauses.length) props.onToggle(longPauses, e.target.checked);
                }} />
            </label>
            <label className={css.switchRow}>
              <span>Include filler words</span>
              <input type="checkbox" role="switch" checked={fillerOn} disabled={props.busy || !props.fillers?.length}
                onChange={(e) => {
                  if (props.fillers?.length) props.onToggle(props.fillers, e.target.checked);
                }} />
            </label>
            <label className={css.sensitivity}>
              Sensitivity {sensitivity}%
              <input type="range" min="0" max="100" step="5" value={sensitivity} disabled={props.busy}
                aria-label="Filler sensitivity"
                onChange={(e) => {
                  const v = +e.target.value;
                  const nextTerms = sensitivityTerms(v);
                  setSensitivity(v);
                  setTerms(nextTerms);
                  // Re-detect immediately when results are on screen, so
                  // the checklist never shows the old sensitivity's cuts.
                  if (props.fillers !== null && props.hasWords) {
                    setFoundTerms(nextTerms);
                    props.onFind(nextTerms);
                  }
                }} />
              <small>{sensitivity < 34 ? "Only um / uh sounds" : sensitivity < 67 ? "Standard filler words" : "Also like, you know, actually…"}</small>
            </label>
          </div>
        ) : null}
        <div className={css.mode} role="group" aria-label="Cleanup tool">
          <button
            type="button"
            aria-pressed={mode === "silence"}
            disabled={props.scanProgress !== null}
            onClick={() => setMode("silence")}
          >
            Pauses
          </button>
          <button
            type="button"
            aria-pressed={mode === "filler"}
            disabled={props.scanProgress !== null}
            onClick={() => setMode("filler")}
          >
            Fillers
          </button>
          <button
            type="button"
            aria-pressed={mode === "manual"}
            disabled={props.scanProgress !== null}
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
            {(() => {
              const inMs = Number(first) * 1000, outMs = Number(last) * 1000;
              const valid =
                first.trim() !== "" && last.trim() !== "" &&
                Number.isFinite(inMs) && Number.isFinite(outMs) &&
                inMs >= 0 && outMs <= props.duration && outMs - inMs >= 30;
              return (
                <>
                  <button
                    type="button"
                    data-cta
                    className={css.primary}
                    disabled={props.busy || !valid}
                    onClick={() => props.onManual(inMs, outMs)}
                  >
                    <Icon name="scissors" size={15} />
                    Add cut
                  </button>
                  {!valid && last.trim() !== "" && (
                    <p role="status">
                      Enter an in and out time inside the video, at least
                      0.03 seconds apart.
                    </p>
                  )}
                </>
              );
            })()}
          </>
        ) : mode === "silence" && !props.hasAudio ? (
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
              <small>
                Higher threshold (toward -22 dB) treats quiet speech as a
                pause; lower (toward -65 dB) only catches near-silence.
                Keep at edges leaves that much audio on both sides of
                every cut.
              </small>
            </details>
            {scanStale && (
              <p role="status">
                Detection settings changed — scan again to update the
                pauses below.
              </p>
            )}
            <button
              type="button"
              data-cta
              className={css.primary}
              disabled={props.busy}
              onClick={() => {
                const options = {
                  threshold,
                  minimum: minimum * 1000,
                  pad: pad * 1000,
                };
                setScanned(options);
                props.onScan(options);
              }}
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
            {fillerStale && (
              <p role="status">
                Filler words changed — find again to update the matches
                below.
              </p>
            )}
            <button
              type="button"
              data-cta
              className={css.primary}
              disabled={!props.hasWords || !terms.trim() || props.busy}
              onClick={() => {
                setFoundTerms(terms);
                props.onFind(terms);
              }}
            >
              <Icon name="spark" size={15} />
              Find filler words
            </button>
          </>
        )}
        {props.scanProgress !== null && (
          <div className={css.selection} role="status">
            <progress aria-label="Audio scan progress" max={100} value={props.scanProgress} />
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
                    {checked === group.length ? "Clear selection" : "Select all"}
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
