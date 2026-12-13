"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Icon } from "@/components/ui/icon";
import type { EditorDocument } from "@/lib/subtitle-editor";
import { adjustTimelineCue } from "./studio-productivity";
import { audioGaps, changeClip, initialEdit, setClipGain, splitAudio, type AudioEdit, type AudioGap } from "./timeline-audio";
import ui from "./workbench.module.css";

type Mode = "move" | "start" | "end";
type Timing = { start: number; end: number };
type Drag = Timing & { id: string; x: number; mode: Mode; pointer: number; scale: number; playhead: number; moved: boolean };
type Props = {
  document: EditorDocument; duration: number; time: number; selected: string; busy: boolean;
  onSelect: (id: string) => void; onSeek: (seconds: number) => void; onApply: (document: EditorDocument) => void;
  envelope?: Float32Array | null; hasAudio?: boolean; waveformProgress?: number | null;
  onWaveform?: () => void; onCancelWaveform?: () => void;
  /** Optional media identity when replacing a source without unmounting the timeline. */
  waveformSourceKey?: string | number;
  seekOnSelect?: boolean;
  onAudioEdits?: (gaps: AudioGap[]) => void;
  onPlayEditedAudio?: () => void;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const timeMark = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const clock = (seconds: number) => {
  const hundredths = Math.round(seconds * 100);
  return `${Math.floor(hundredths / 6000)}:${String(Math.floor(hundredths / 100) % 60).padStart(2, "0")}.${String(hundredths % 100).padStart(2, "0")}`;
};
const modes = ["start", "move", "end"] as const;
const steps = [250, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000, 600000, 1800000, 3600000];

export function CaptionTimeline({
  document, duration, time, selected, busy, envelope, hasAudio, waveformProgress,
  onSelect, onSeek, onApply, onWaveform, onCancelWaveform, waveformSourceKey, seekOnSelect = true, onAudioEdits, onPlayEditedAudio,
}: Props) {
  const [zoom, setZoom] = useState(1);
  const [viewport, setViewport] = useState(640);
  const [snap, setSnap] = useState(true);
  const [showWaveform, setShowWaveform] = useState(true);
  const [draft, setDraft] = useState<(Timing & { id: string }) | null>(null);
  const [notice, setNotice] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const zoomTarget = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const scrub = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const waveformTried = useRef(false);

  const [audioOpen, setAudioOpen] = useState(false);
  const [razor, setRazor] = useState(false);
  const [audioMessage, setAudioMessage] = useState("");
  const [audioEdit, setEdit] = useState<AudioEdit | null>(null);
  const [undo, setUndo] = useState<AudioEdit[]>([]);
  const [redo, setRedo] = useState<AudioEdit[]>([]);
  const ms = Number.isFinite(duration) && duration > 0 ? Math.round(duration * 1000) : 0;
  const audioReady = !!(hasAudio && onAudioEdits && ms > 0);
  const initialAudio = useMemo(() => initialEdit(ms / 1000), [ms]);
  const edit = audioEdit ?? initialAudio;
  const timeMs = clamp(Number.isFinite(time) ? time * 1000 : 0, 0, ms);
  const percent = (value: number) => ms ? 100 * value / ms : 0;
  const trackWidth = Math.max(560, viewport) * zoom;
  const canSeek = ms > 0 && !busy;

  useLayoutEffect(() => {
    const node = scroll.current;
    if (!node) return;
    const update = () => {
      const { paddingLeft, paddingRight } = window.getComputedStyle(node);
      setViewport(Math.max(1, node.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const node = scroll.current;
    if (!node || zoomTarget.current === null) return;
    node.scrollLeft = zoomTarget.current * trackWidth - viewport / 2;
    zoomTarget.current = null;
  }, [zoom, trackWidth, viewport]);

  useEffect(() => {
    if (busy) {
      drag.current = null;
      scrub.current = null;
      setDraft(null);
    }
  }, [busy]);

  useEffect(() => { waveformTried.current = false; }, [hasAudio, waveformSourceKey]);
  useEffect(() => {
    if (waveformTried.current || !showWaveform || !hasAudio || envelope?.length || busy || waveformProgress != null || !onWaveform) return;
    waveformTried.current = true;
    onWaveform();
  }, [showWaveform, hasAudio, waveformSourceKey, envelope, busy, waveformProgress, onWaveform]);

  const layout = useMemo(() => {
    const lanes: number[] = [];
    const items = document.cues.map((cue, index) => ({ cue, index }))
      .sort((a, b) => (a.cue.start ?? Infinity) - (b.cue.start ?? Infinity))
      .flatMap(({ cue, index }) => {
        if (cue.start == null || cue.end == null || !Number.isFinite(cue.start) || !Number.isFinite(cue.end) ||
            cue.start < 0 || cue.end <= cue.start || cue.end > ms) return [];
        let lane = lanes.findIndex(end => end <= cue.start!);
        if (lane < 0) lane = lanes.length;
        lanes[lane] = cue.end;
        return [{ cue, lane, index }];
      });
    return { items, laneCount: Math.max(1, lanes.length) };
  }, [document.cues, ms]);

  const peaks = useMemo(() => {
    if (!envelope?.length) return [];
    const count = Math.min(envelope.length, Math.max(1, Math.min(600, Math.round(trackWidth / 8.7))));
    return Array.from({ length: count }, (_, n) => {
      const start = Math.floor(n * envelope.length / count);
      const end = Math.floor((n + 1) * envelope.length / count);
      let peak = 0;
      for (let i = start; i < end; i++) if (Number.isFinite(envelope[i])) peak = Math.max(peak, Math.abs(envelope[i]));
      return clamp(46 * Math.sqrt(peak), 4, 46);
    });
  }, [envelope, trackWidth]);

  const ruler = useMemo(() => {
    if (!ms) return { labels: [], ticks: [] };
    const approx = ms / Math.min(240, trackWidth / 92);
    const step = steps.find(s => s >= approx) ?? Math.ceil(approx / 3600000) * 3600000;
    const minor = step % 5 === 0 && step >= 1000 ? step / 5 : step / 2;
    const labels: number[] = [];
    const ticks: number[] = [];
    for (let at = 0; at < ms; at += minor) {
      ticks.push(at);
      if (at % step === 0 && (at === 0 || (ms - at) / ms * trackWidth > 52)) labels.push(at);
    }
    return { labels: [...labels, ms], ticks: [...ticks, ms] };
  }, [ms, trackWidth]);

  const snapEdges = useMemo(() => layout.items.flatMap(({ cue }) => [
    { id: cue.id, value: cue.start! }, { id: cue.id, value: cue.end! },
  ]), [layout.items]);

  function snapped(d: Drag, value: Timing): Timing {
    if (!snap) return value;
    const gapLimit = clamp(Math.round(d.scale * 8), 20, 150);
    function nearest(edge: number, low: number, high: number) {
      let result = edge, distance = Infinity;
      const maybe = (at: number) => {
        const delta = Math.abs(at - edge);
        if (at >= low && at <= high && delta <= gapLimit && delta < distance) { result = at; distance = delta; }
      };
      maybe(0); maybe(ms); maybe(d.playhead); maybe(Math.round(edge / 1000) * 1000);
      for (const target of snapEdges) if (target.id !== d.id) maybe(target.value);
      return { shift: result - edge, distance };
    }
    const span = value.end - value.start;
    const minSpan = Math.min(100, d.end - d.start);
    if (d.mode === "start") return { ...value, start: value.start + nearest(value.start, 0, value.end - minSpan).shift };
    if (d.mode === "end") return { ...value, end: value.end + nearest(value.end, value.start + minSpan, ms).shift };
    const left = nearest(value.start, 0, ms - span);
    const right = nearest(value.end, span, ms);
    const shift = left.distance <= right.distance ? left.shift : right.shift;
    return { start: value.start + shift, end: value.end + shift };
  }

  function commit(id: string, value: Timing) {
    const cue = document.cues.find(item => item.id === id);
    if (busy || !cue || value.start < 0 || value.end > ms || value.end <= value.start ||
        !Number.isFinite(value.start) || !Number.isFinite(value.end) ||
        (cue.start === value.start && cue.end === value.end)) return;
    onApply({ ...document, cues: document.cues.map(item =>
      item.id === id ? { ...item, ...value, startDraft: undefined, endDraft: undefined } : item) });
    setNotice(`Caption timing updated: ${clock(value.start / 1000)} to ${clock(value.end / 1000)}. Undo is available.`);
  }

  function begin(e: PointerEvent<HTMLButtonElement>, id: string, timing: Timing, mode: Mode) {
    if (!canSeek || e.button !== 0 || drag.current || scrub.current !== null) return;
    const width = track.current?.getBoundingClientRect().width ?? 0;
    if (!width) return;
    suppressClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, ...timing, x: e.clientX, mode, pointer: e.pointerId, scale: ms / width, playhead: Math.round(timeMs), moved: false };
  }

  function calculate(x: number, d: Drag) {
    return snapped(d, adjustTimelineCue(d.start, d.end, Math.round((x - d.x) * d.scale), d.mode, ms));
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId || (!d.moved && Math.abs(e.clientX - d.x) < 4)) return;
    d.moved = true;
    setDraft({ id: d.id, ...calculate(e.clientX, d) });
  }
  function finish(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    drag.current = null;
    setDraft(null);
    if (d.moved || Math.abs(e.clientX - d.x) >= 4) {
      suppressClick.current = true;
      commit(d.id, calculate(e.clientX, d));
    }
  }
  function cancel(e: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointer !== e.pointerId) return;
    drag.current = null;
    suppressClick.current = true;
    setDraft(null);
  }

  function atPointer(clientX: number) {
    const rect = track.current?.getBoundingClientRect();
    return rect?.width ? clamp((clientX - rect.left) / rect.width, 0, 1) * ms / 1000 : 0;
  }
  function seekAt(clientX: number) { if (canSeek) onSeek(atPointer(clientX)); }

  function applyAudio(next: AudioEdit) {
    if (!audioReady || busy || next === edit) return;
    setUndo(history => [...history.slice(-49), edit]);
    setRedo([]);
    setEdit(next);
    onAudioEdits?.(audioGaps(next.clips, ms / 1000));
  }

  function audioHistory(forward: boolean) {
    if (busy) return;
    const history = forward ? redo : undo;
    const next = history[history.length - 1];
    if (!next) return;
    (forward ? setUndo : setRedo)(values => [...values, edit]);
    (forward ? setRedo : setUndo)(values => values.slice(0, -1));
    setEdit(next);
    onAudioEdits?.(audioGaps(next.clips, ms / 1000));
  }

  function cut(at: number, snapToPlayhead = false) {
    if (!audioReady || busy) return;
    const chosen = snap && snapToPlayhead && Math.abs(at - timeMs / 1000) <= (ms / trackWidth * 8) / 1000 ? timeMs / 1000 : at;
    const exact = Math.round(chosen * 1000) / 1000;
    const next = splitAudio(edit, exact);
    if (next === edit) { setAudioMessage("Place the cut inside a clip, at least 20 ms from either edge."); return; }
    applyAudio(next); setAudioMessage(`Split at ${clock(chosen)}.`);
  }

  function audioShortcuts(e: KeyboardEvent<HTMLElement>) {
    if (!audioOpen || !audioReady || busy || e.defaultPrevented || e.target instanceof HTMLSelectElement) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (key === "z" || key === "y")) {
      e.preventDefault(); e.stopPropagation();
      audioHistory(key === "y" || e.shiftKey);
    } else if (!e.altKey && !e.ctrlKey && !e.metaKey && (key === "c" || key === "v")) {
      e.preventDefault();
      setRazor(key === "c");
    }
  }

  function clipAction(action: "lift" | "mute" | "trimStart" | "trimEnd") {
    const next = changeClip(edit, action, timeMs / 1000);
    if (next === edit) { setAudioMessage("Select a clip and put the playhead inside it to trim."); return; }
    applyAudio(next);
    setAudioMessage(action === "lift" ? "Clip removed. Its time range stays silent."
      : action === "mute" ? "Clip audio updated." : "Clip trimmed. The trimmed range stays silent.");
  }

  function seekWithKeys(e: KeyboardEvent<HTMLDivElement>) {
    if (!canSeek) return;
    const increment = e.shiftKey ? 1000 : 100;
    let next: number;
    switch (e.key) {
      case "ArrowLeft": case "ArrowDown": next = timeMs - increment; break;
      case "ArrowRight": case "ArrowUp": next = timeMs + increment; break;
      case "Home": next = 0; break;
      case "End": next = ms; break;
      default: return;
    }
    e.preventDefault();
    onSeek(clamp(next, 0, ms) / 1000);
  }
  function seekSurface(label: string) {
    return <div className={ui.seekSurface} role="slider" aria-label={label} aria-disabled={!canSeek}
      tabIndex={canSeek ? 0 : -1} aria-valuemin={0} aria-valuemax={ms / 1000}
      aria-valuenow={Math.round(timeMs) / 1000} aria-valuetext={clock(timeMs / 1000)}
      onKeyDown={seekWithKeys}
      onPointerDown={e => {
        if (!canSeek || e.button !== 0 || scrub.current !== null || drag.current) return;
        scrub.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        if (e.pointerType !== "touch") seekAt(e.clientX);
      }}
      onPointerMove={e => { if (scrub.current === e.pointerId && e.pointerType !== "touch") seekAt(e.clientX); }}
      onPointerUp={e => { if (scrub.current === e.pointerId) { scrub.current = null; seekAt(e.clientX); } }}
      onPointerCancel={e => { if (scrub.current === e.pointerId) scrub.current = null; }}
      onLostPointerCapture={e => { if (scrub.current === e.pointerId) scrub.current = null; }}
    />;
  }

  const selectedClip = edit.clips.find(item => item.id === edit.selected);
  const laneHeight = 64;
  const rowGap = 8;
  const cueHeight = layout.laneCount * laneHeight + (layout.laneCount - 1) * rowGap;
  return <section className={ui.timeline} aria-label="Caption timeline">
    <header className={ui.timelineHead}>
      <div className={ui.timelineMeta}>
        <strong>Caption timeline</strong>
        <span className={ui.segmentsPill}>{layout.items.length} segment{layout.items.length === 1 ? "" : "s"}</span>
        <span className={ui.timelineClock}>{clock(timeMs / 1000)} / {clock(ms / 1000)}</span>
      </div>
      <div className={ui.timelineControls}>
        <button type="button" className={ui.snapButton} aria-pressed={snap} disabled={busy} onClick={() => setSnap(v => !v)}
          title="Snap dragged edges to the playhead, neighbouring captions and whole seconds">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m8 4 4 4-5 5a2.8 2.8 0 1 0 4 4l5-5 4 4-5 5a8.5 8.5 0 0 1-12-12zM5.5 6.5l4 4m4 4 4 4M17 3l-1 4m6 0-4 1"/>
          </svg> Snap
        </button>
        {hasAudio && <button type="button" className={ui.waveButton} aria-pressed={showWaveform} disabled={busy}
          aria-label="Audio waveform" title="Show or hide the source waveform"
          onClick={() => {
            setShowWaveform(!showWaveform);
            if (!showWaveform && !peaks.length && waveformProgress == null && onWaveform) {
              waveformTried.current = true;
              onWaveform();
            }
          }}><Icon name="audio" size={20} /></button>}
        <button type="button" className={ui.razorButton} disabled={!audioReady || busy} aria-expanded={audioOpen} title="Open Razor and audio editing tools"
          onClick={() => { setRazor(!audioOpen); setAudioOpen(!audioOpen); }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 13 13M8 16 21 3"/></svg>
          Razor
        </button>
        <span className={ui.timelineDivider} aria-hidden="true" />
        <span className={ui.sourceTime}>Source time</span>
        <select className={ui.zoomSelect} aria-label="Timeline zoom" value={zoom} disabled={busy} onChange={e => {
          zoomTarget.current = ms ? timeMs / ms : 0;
          setZoom(Number(e.target.value));
        }}>{[1, 2, 4, 8].map(n => <option key={n} value={n}>{n}x</option>)}</select>
      </div>
    </header>
    <div className={ui.timelineFrame}>
      <div className={ui.trackLabels} aria-hidden="true">
        <div className={ui.trackLabelSpacer} />
        <div className={ui.trackLabel} style={{ height: cueHeight }}><span className={ui.ccBox}>CC</span>CC</div>
        <div className={`${ui.trackLabel} ${ui.trackLabelAudio}`}><Icon name="audio" size={20} />Audio</div>
      </div>
      <div className={ui.timelineScroll} ref={scroll}>
        <div ref={track} className={ui.timelineTrack} style={{ width: trackWidth }}>
          <div className={ui.timelineRuler}>
            {ruler.ticks.map(at => <i key={at} className={ui.rulerTick} data-major={ruler.labels.includes(at) || undefined} style={{ left: `${percent(at)}%` }} aria-hidden="true" />)}
            {ruler.labels.map(at => <span key={at} className={ui.rulerLabel} style={{ left: `${percent(at)}%` }} data-edge={at === 0 ? "start" : at === ms ? "end" : undefined} aria-hidden="true">
              {at % 1000 > 0 ? clock(at / 1000) : timeMark(at / 1000)}
            </span>)}
            {seekSurface("Scrub source time")}
          </div>
          <div className={ui.cueArea} style={{ height: cueHeight }}>
            {!layout.items.length && <small className={ui.emptyTrack}>Captions appear here when you add, import or generate them.</small>}
            {layout.items.map(({ cue, lane, index }) => {
              const timing = { start: cue.start!, end: cue.end! };
              const active = draft?.id === cue.id;
              const value = active ? draft : timing;
              const number = index + 1;
              const label = String(number).padStart(2, "0");
              const visualGap = Math.min(8, (value.end - value.start) / ms * trackWidth * .14);
              return <div key={cue.id} className={ui.timelineCue} data-selected={selected === cue.id || undefined}
                data-playhead={value.start <= timeMs && timeMs < value.end || undefined} data-dragging={active || undefined}
                style={{ left: `${percent(value.start)}%`, width: `calc(${percent(value.end - value.start)}% - ${visualGap}px)`, top: lane * (laneHeight + rowGap) }}
                title={`[${label}] ${clock(value.start / 1000)} – ${clock(value.end / 1000)}\n${cue.text}`}>
                {modes.map(mode => <button type="button" key={mode} data-mode={mode}
                  disabled={!canSeek} aria-pressed={mode === "move" ? selected === cue.id : undefined}
                  aria-label={`${mode === "move" ? "Select or move" : mode === "start" ? "Resize start of" : "Resize end of"} caption ${number}`}
                  onPointerDown={e => begin(e, cue.id, timing, mode)} onPointerMove={move} onPointerUp={finish}
                  onPointerCancel={cancel} onLostPointerCapture={cancel}
                  onClick={e => {
                    if (e.detail > 0 && suppressClick.current) { suppressClick.current = false; return; }
                    onSelect(cue.id);
                    if (mode === "move" && seekOnSelect) onSeek(timing.start / 1000);
                  }}
                  onKeyDown={e => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                    e.preventDefault();
                    const delta = (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 10 : 100);
                    commit(cue.id, adjustTimelineCue(timing.start, timing.end, delta, mode, ms));
                  }}>
                  {mode === "move"
                    ? <><span className={ui.cueRange}>[{label}] {timeMark(value.start / 1000)} - {timeMark(value.end / 1000)}</span><span className={ui.cueNumber}>{label}</span></>
                    : <span className={ui.cueHandle} aria-hidden="true" />}
                </button>)}
              </div>;
            })}
          </div>
          <div className={ui.waveform} onKeyDown={audioShortcuts} data-cutting={audioOpen && audioReady && razor || undefined}>
            {showWaveform && peaks.length > 0 ? <svg viewBox={`0 0 ${trackWidth} 48`} preserveAspectRatio="none" role="img" aria-label="Source audio waveform">
              {peaks.map((height, i) => {
                const spacing = trackWidth / peaks.length;
                const bar = Math.min(4.5, spacing * .54);
                const at = (i + .5) / peaks.length * ms / 1000;
                const clip = audioOpen && audioReady ? edit.clips.find(c => c.start <= at && at < c.end) : undefined;
                const muted = audioOpen && audioReady && (!clip || clip.muted);
                return <rect key={i} x={(i + .5) * spacing - bar / 2} y={(48 - height) / 2} width={bar} height={height} rx={bar / 2} opacity={muted ? .13 : height < 5 ? .52 : 1} />;
              })}
            </svg> : <small>{!hasAudio ? "No source audio" : !showWaveform ? "Waveform hidden" : waveformProgress != null ? `Reading audio · ${waveformProgress}%` : "Waveform not available"}</small>}
            {seekSurface("Scrub from the audio track")}
            {audioOpen && audioReady && edit.clips.map(clip => (
              <button key={clip.id} type="button" className={ui.audioClip} aria-pressed={edit.selected === clip.id}
                aria-label={`Select audio clip ${clock(clip.start)} to ${clock(clip.end)}${clip.muted ? ", muted" : ""}`}
                data-muted={clip.muted || undefined} disabled={busy}
                tabIndex={razor ? -1 : 0}
                style={{ left: `${percent(clip.start * 1000)}%`, width: `${percent((clip.end - clip.start) * 1000)}%` }}
                onClick={e => {
                  if (razor && e.detail > 0) cut(atPointer(e.clientX), true);
                  else setEdit({ ...edit, selected: clip.id });
                }}
                onKeyDown={e => { if (e.key === "Delete") { e.preventDefault(); applyAudio(changeClip({ ...edit, selected: clip.id }, "lift", 0)); } }}
              ><span>{clip.muted ? "Muted" : clip.gainDb ? `${clip.gainDb} dB` : ""}</span></button>
            ))}
          </div>
          {ms > 0 && <i className={ui.timelinePlayhead} style={{ left: `${percent(timeMs)}%` }} aria-hidden="true" />}
        </div>
      </div>
    </div>
    {((showWaveform && hasAudio && !peaks.length && (onWaveform || waveformProgress != null)) || draft) &&
      <div className={ui.timelineActions}>
        {showWaveform && hasAudio && !peaks.length && (waveformProgress != null
          ? <><span role="status">Reading audio · {waveformProgress}%</span>{onCancelWaveform && <button className={ui.quietButton} type="button" onClick={onCancelWaveform}>Cancel</button>}</>
          : onWaveform && <button className={ui.quietButton} type="button" disabled={busy} onClick={() => { waveformTried.current = true; onWaveform(); }}>Retry waveform</button>)}
        {draft && <small>{(draft.start / 1000).toFixed(3)} → {(draft.end / 1000).toFixed(3)} seconds</small>}
      </div>}
    {audioOpen && <div className={ui.audioEditor} aria-label="Audio editing" onKeyDown={audioShortcuts}>
      <p>Audio only. Removing or trimming a clip leaves silence in place and keeps video and captions in sync.</p>
      {audioReady && <div className={ui.audioTools}>
        <button type="button" aria-pressed={!razor} title="Selection tool (V)" disabled={busy} onClick={() => setRazor(false)}>Select</button>
        <button type="button" aria-pressed={razor} title="Razor tool (C)" disabled={busy} onClick={() => setRazor(true)}>Razor</button>
        <button type="button" disabled={busy} onClick={() => cut(timeMs / 1000)}>Split at playhead</button>
        <button type="button" disabled={busy || !selectedClip} onClick={() => clipAction("trimStart")}>Trim start here</button>
        <button type="button" disabled={busy || !selectedClip} onClick={() => clipAction("trimEnd")}>Trim end here</button>
        <button type="button" disabled={busy || !selectedClip} onClick={() => clipAction("mute")}>{selectedClip?.muted ? "Unmute" : "Mute"} clip</button>
        <button type="button" disabled={busy || !selectedClip} onClick={() => clipAction("lift")}>Remove clip</button>
        <label className={ui.clipLevel}>Clip level
          <select aria-label="Clip level" disabled={busy || !selectedClip || selectedClip.muted} value={selectedClip?.gainDb ?? 0}
            onChange={e => applyAudio(setClipGain(edit, Number(e.target.value)))}>
            {[0, -3, -6, -9, -12, -18, -24].map(db => <option key={db} value={db}>{db} dB</option>)}
          </select>
        </label>
        <button type="button" disabled={busy || !undo.length} onClick={() => audioHistory(false)}>Undo cut/edit</button>
        <button type="button" disabled={busy || !redo.length} onClick={() => audioHistory(true)}>Redo</button>
        {onPlayEditedAudio && <button type="button" data-primary="true" disabled={busy} onClick={onPlayEditedAudio}>Play from here</button>}
      </div>}
      {audioMessage && <p role="status">{audioMessage}</p>}
    </div>}
    <span className={ui.timelineSrOnly} role="status">{notice}</span>
  </section>;
}
