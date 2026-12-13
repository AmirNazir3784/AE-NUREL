"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Icon } from "@/components/ui/icon";
import type { EditorDocument } from "@/lib/subtitle-editor";
import { adjustTimelineCue } from "./studio-productivity";
import ui from "./workbench.module.css";

type Mode = "move" | "start" | "end";
type Drag = { id: string; start: number; end: number; x: number; mode: Mode; scale: number };
type Props = {
  document: EditorDocument; duration: number; time: number; selected: string; busy: boolean;
  onSelect: (id: string) => void; onSeek: (seconds: number) => void; onApply: (document: EditorDocument) => void;
  envelope?: Float32Array | null; hasAudio?: boolean; waveformProgress?: number | null;
  onWaveform?: () => void; onCancelWaveform?: () => void;
};
const timeMark = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(2).padStart(5, "0")}`;

export function CaptionTimeline({ document, duration, time, selected, busy, onSelect, onSeek, onApply, envelope, hasAudio, waveformProgress, onWaveform, onCancelWaveform }: Props) {
  const [zoom, setZoom] = useState(1);
  const [snap, setSnap] = useState(true);
  const [draft, setDraft] = useState<{ id: string; start: number; end: number } | null>(null);
  const [notice, setNotice] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const wasDragged = useRef(false);
  const waveformTried = useRef(false);
  useEffect(() => {
    if (waveformTried.current || !hasAudio || envelope?.length || busy || waveformProgress != null || !onWaveform) return;
    waveformTried.current = true;
    onWaveform();
  }, [hasAudio, envelope, busy, waveformProgress, onWaveform]);
  const ms = Math.max(1, Math.round(duration * 1000));
  const layout = useMemo(() => {
    const lanes: number[] = [];
    const items = [...document.cues].sort((a,b)=>(a.start??Infinity)-(b.start??Infinity)).flatMap(cue => {
      if (cue.start === null || cue.end === null || cue.start < 0 || cue.end <= cue.start || cue.end > ms) return [];
      let lane = lanes.findIndex(end => end <= cue.start!);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = cue.end;
      return [{ cue, lane }];
    });
    return { items, laneCount: Math.max(1, lanes.length) };
  }, [document, ms]);
  const peaks = useMemo(() => {
    if (!envelope?.length) return [];
    const count = Math.min(envelope.length, 220);
    return Array.from({ length: count }, (_, n) => {
      const start = Math.floor(n * envelope.length / count), end = Math.floor((n + 1) * envelope.length / count);
      let peak = 0;
      for (let i = start; i < end; i++) peak = Math.max(peak, envelope[i]);
      return Math.min(44, Math.max(3, 46 * Math.sqrt(peak)));
    });
  }, [envelope]);
  const ruler = useMemo(() => {
    const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
    const step = steps.find(s => duration / s <= 11) ?? 600;
    const marks: number[] = [];
    for (let t = 0; t < duration; t += step) marks.push(t);
    if (marks[marks.length - 1] !== duration) marks.push(duration);
    return marks;
  }, [duration]);
  function snapped(id: string, mode: Mode, value: { start: number; end: number }) {
    if (!snap) return value;
    const targets = [0, ms, Math.round(time * 1000)];
    for (let t = 0; t <= ms; t += 1000) targets.push(t);
    for (const cue of document.cues) {
      if (cue.id === id || cue.start === null || cue.end === null) continue;
      targets.push(cue.start, cue.end);
    }
    const near = (v: number) => {
      let best = v, gap = 151;
      for (const t of targets) { const g = Math.abs(t - v); if (g < gap) { gap = g; best = t; } }
      return best;
    };
    if (mode === "start") { const s = near(value.start); return s < value.end - 99 ? { start: s, end: value.end } : value; }
    if (mode === "end") { const e = near(value.end); return e > value.start + 99 ? { start: value.start, end: e } : value; }
    const s = near(value.start), e = near(value.end);
    const shift = Math.abs(s - value.start) <= Math.abs(e - value.end) ? s - value.start : e - value.end;
    const start = Math.max(0, Math.min(ms - (value.end - value.start), value.start + shift));
    return { start, end: start + (value.end - value.start) };
  }
  function commit(id: string, value: { start: number; end: number }) {
    const cue = document.cues.find(item => item.id === id);
    if (!cue || cue.start === value.start && cue.end === value.end) return false;
    onApply({ ...document, cues: document.cues.map(item => item.id === id ? { ...item, ...value, startDraft: undefined, endDraft: undefined } : item) });
    setNotice("Caption timing updated. Undo is available.");
    return true;
  }
  function begin(e: ReactPointerEvent<HTMLButtonElement>, id: string, mode: Mode) {
    if (busy || e.button !== 0) return;
    const cue = document.cues.find(item => item.id === id), width = track.current?.getBoundingClientRect().width ?? 0;
    if (!cue || cue.start === null || cue.end === null || width <= 0) return;
    wasDragged.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, start: cue.start, end: cue.end, x: e.clientX, mode, scale: ms / width };
  }
  function dragged(e: ReactPointerEvent<HTMLButtonElement>, d: Drag) {
    return snapped(d.id, d.mode, adjustTimelineCue(d.start, d.end, Math.round((e.clientX - d.x) * d.scale), d.mode, ms));
  }
  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || Math.abs(e.clientX - d.x) < 3 && !wasDragged.current) return;
    wasDragged.current = true;
    setDraft({ id: d.id, ...dragged(e, d) });
  }
  function finish(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current; if (!d) return;
    drag.current = null; setDraft(null);
    if (wasDragged.current) commit(d.id, dragged(e, d));
  }
  const laneHeight = 64;
  return <section className={ui.timeline} aria-label="Caption timeline">
    <header className={ui.timelineHead}>
      <strong>Caption timeline</strong>
      <span className={ui.segmentsPill}>{layout.items.length} segment{layout.items.length === 1 ? "" : "s"}</span>
      <span className={ui.timelineClock}>{clock(time)} / {clock(duration)}</span>
      <span className={ui.timelineHeadSpacer} />
      <button type="button" className={ui.snapButton} data-on={snap || undefined} aria-pressed={snap} disabled={busy} onClick={() => setSnap(v => !v)} title="Snap dragged edges to playhead, neighbouring captions and whole seconds">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 3v8a6 6 0 0 0 12 0V3"/><path d="M6 3h4v5H6zM14 3h4v5h-4z"/></svg>
        Snap
      </button>
      {hasAudio && <button type="button" className={ui.waveButton} data-on={peaks.length > 0 || undefined} disabled={busy || waveformProgress != null} onClick={onWaveform} aria-label="Show waveform" title="Show waveform"><Icon name="audio" size={16} /></button>}
      <span className={ui.timelineDivider} aria-hidden="true" />
      <span className={ui.sourceTime}>Source time</span>
      <label><span className="sr-only">Timeline zoom</span><select className={ui.zoomSelect} value={zoom} disabled={busy} onChange={e => setZoom(Number(e.target.value))}>{[1,2,4,8].map(n => <option key={n} value={n}>{n}x</option>)}</select></label>
    </header>
    <div className={ui.timelineFrame}>
      <div className={ui.trackLabels} aria-hidden="true">
        <span className={ui.trackLabelSpacer} />
        <span className={ui.trackLabel} style={{ height: layout.laneCount * laneHeight }}><span className={ui.ccBox}>CC</span>CC</span>
        <span className={ui.trackLabel}><Icon name="audio" size={16} />Audio</span>
      </div>
      <div className={ui.timelineScroll}>
        <div ref={track} className={ui.timelineTrack} style={{ width: `${zoom * 100}%` }}>
          <div className={ui.timelineRuler}>
            {Array.from({ length: Math.floor(duration) + 1 }, (_, i) => <i key={`tick-${i}`} className={ui.rulerTick} style={{ left: `${i / duration * 100}%` }} aria-hidden="true" />)}
            {ruler.map(t => <button key={t} disabled={busy} type="button" style={{ left: `${t / duration * 100}%` }} data-edge={t === 0 ? "start" : t === duration ? "end" : undefined} onClick={() => onSeek(t)} aria-label={`Seek to ${t.toFixed(2)} seconds`}>{timeMark(t)}</button>)}
          </div>
          <div className={ui.cueArea} style={{ height: layout.laneCount * laneHeight }}>
            {!layout.items.length && <small className={ui.emptyTrack}>Captions appear here when you add, import or generate them.</small>}
            {layout.items.map(({ cue, lane }) => {
              const value = draft?.id === cue.id ? draft : { start: cue.start!, end: cue.end! };
              const number = document.cues.indexOf(cue) + 1;
              const label = String(number).padStart(2, "0");
              return <div key={cue.id} className={ui.timelineCue} data-selected={selected === cue.id || undefined} data-playhead={cue.start! <= time * 1000 && time * 1000 < cue.end! || undefined} style={{ left: `${value.start / ms * 100}%`, width: `${(value.end - value.start) / ms * 100}%`, top: lane * laneHeight + 4 }} title={cue.text}>
                {(["start","move","end"] as const).map(mode => <button type="button" key={mode} data-mode={mode} disabled={busy} aria-label={`${mode === "move" ? "Select or move" : mode === "start" ? "Resize start of" : "Resize end of"} caption ${number}`}
                  onPointerDown={e => begin(e, cue.id, mode)} onPointerMove={move} onPointerUp={finish}
                  onPointerCancel={() => { drag.current = null; wasDragged.current = false; setDraft(null); }}
                  onClick={event => { if (event.detail === 0 || !wasDragged.current) { onSelect(cue.id); if (mode === "move") onSeek(value.start / 1000); } wasDragged.current = false; }}
                  onKeyDown={e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); commit(cue.id, adjustTimelineCue(cue.start!,cue.end!,(e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 10 : 100),mode,ms)); }}>
                  {mode === "move"
                    ? <><span className={ui.cueRange}>[{label}] {timeMark(value.start / 1000)} - {timeMark(value.end / 1000)}</span><span className={ui.cueNumber}>{label}</span></>
                    : <span className={ui.cueHandle} aria-hidden="true" />}
                </button>)}
              </div>;
            })}
          </div>
          <div className={ui.waveform}>
            {peaks.length > 0 ? <svg width="100%" height="44" viewBox={`0 0 ${peaks.length * 4} 48`} preserveAspectRatio="none" role="img" aria-label="Source audio waveform">
              {peaks.map((height, i) => <rect key={i} x={i * 4 + 1} y={(48 - height) / 2} width={2} height={height} rx={1} />)}
            </svg> : <small>{hasAudio ? "Show waveform to inspect source audio." : "No source audio"}</small>}
          </div>
          <i className={ui.timelinePlayhead} style={{ left: `${Math.min(100, Math.max(0, time * 1000 / ms * 100))}%` }} aria-hidden="true" />
        </div>
      </div>
    </div>
    <div className={ui.timelineActions}>
      {hasAudio && !peaks.length && (waveformProgress != null ? <><span role="status">Reading audio · {waveformProgress}%</span><button className={ui.quietButton} type="button" onClick={onCancelWaveform}>Cancel</button></> : <button className={ui.quietButton} type="button" disabled={busy} onClick={onWaveform}><Icon name="audio" size={14} />Show waveform</button>)}
      {draft ? <small>{(draft.start / 1000).toFixed(3)} → {(draft.end / 1000).toFixed(3)} seconds</small> : null}
      {notice && <span className="sr-only" role="status">{notice}</span>}
    </div>
  </section>;
}
