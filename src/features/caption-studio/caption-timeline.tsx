"use client";

import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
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

export function CaptionTimeline({ document, duration, time, selected, busy, onSelect, onSeek, onApply, envelope, hasAudio, waveformProgress, onWaveform, onCancelWaveform }: Props) {
  const [zoom, setZoom] = useState(1);
  const [draft, setDraft] = useState<{ id: string; start: number; end: number } | null>(null);
  const [notice, setNotice] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const wasDragged = useRef(false);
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
    const count = Math.min(envelope.length, 128);
    return Array.from({ length: count }, (_, n) => {
      const start = Math.floor(n * envelope.length / count), end = Math.floor((n + 1) * envelope.length / count);
      let peak = 0;
      for (let i = start; i < end; i++) peak = Math.max(peak, envelope[i]);
      return Math.min(26, Math.max(2, 29 * Math.sqrt(peak)));
    });
  }, [envelope]);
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
  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || Math.abs(e.clientX - d.x) < 3 && !wasDragged.current) return;
    wasDragged.current = true;
    setDraft({ id: d.id, ...adjustTimelineCue(d.start, d.end, Math.round((e.clientX - d.x) * d.scale), d.mode, ms) });
  }
  function finish(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current; if (!d) return;
    drag.current = null; setDraft(null);
    if (wasDragged.current) commit(d.id, adjustTimelineCue(d.start, d.end, Math.round((e.clientX - d.x) * d.scale), d.mode, ms));
  }
  return <section className={ui.timeline} aria-label="Caption timeline">
    <header><strong>Caption timeline</strong><span>Source time</span><label><span className="sr-only">Timeline zoom</span><select value={zoom} disabled={busy} onChange={e => setZoom(Number(e.target.value))}>{[1,2,4,8].map(n => <option key={n} value={n}>{n}×</option>)}</select></label></header>
    <div className={ui.timelineFrame}>
      <div className={ui.trackLabels} aria-hidden="true"><span>CC</span><span>Audio</span></div>
      <div className={ui.timelineScroll}>
        <div ref={track} className={ui.timelineTrack} style={{ width: `${zoom * 100}%`, height: 21 + layout.laneCount * 23 + 22 }}>
          <div className={ui.timelineRuler}>{[0, .25, .5, .75, 1].map((n, i) => <button key={n} disabled={busy} type="button" style={{ left: `${n * 100}%` }} data-edge={i === 0 ? "start" : i === 4 ? "end" : undefined} onClick={() => onSeek(n * duration)} aria-label={`Seek to ${(n * duration).toFixed(2)} seconds`}>{timeMark(n * duration)}</button>)}</div>
          {!layout.items.length && <small className={ui.emptyTrack}>Captions appear here when you add, import or generate them.</small>}
          {layout.items.map(({ cue, lane }) => {
            const value = draft?.id === cue.id ? draft : { start: cue.start!, end: cue.end! };
            const number = document.cues.indexOf(cue) + 1;
            return <div key={cue.id} className={ui.timelineCue} data-selected={selected === cue.id || undefined} data-playhead={cue.start! <= time * 1000 && time * 1000 < cue.end! || undefined} style={{ left: `${value.start / ms * 100}%`, width: `${(value.end - value.start) / ms * 100}%`, top: 21 + lane * 23 }} title={cue.text}>
              {(["start","move","end"] as const).map(mode => <button type="button" key={mode} data-mode={mode} disabled={busy} aria-label={`${mode === "move" ? "Select or move" : mode === "start" ? "Resize start of" : "Resize end of"} caption ${number}`}
                onPointerDown={e => begin(e, cue.id, mode)} onPointerMove={move} onPointerUp={finish}
                onPointerCancel={() => { drag.current = null; wasDragged.current = false; setDraft(null); }}
                onClick={event => { if (event.detail === 0 || !wasDragged.current) onSelect(cue.id); wasDragged.current = false; }}
                onKeyDown={e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); commit(cue.id, adjustTimelineCue(cue.start!,cue.end!,(e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 10 : 100),mode,ms)); }}>
                {mode === "move" ? String(number).padStart(2, "0") : "⋮"}</button>)}
            </div>;
          })}
          <div className={ui.waveform}>
            {peaks.length > 0 ? <svg width="100%" height="18" viewBox={`0 0 ${peaks.length * 4} 28`} preserveAspectRatio="none" role="img" aria-label="Source audio waveform">
              {peaks.map((height, i) => <rect key={i} x={i * 4 + 1} y={(28 - height) / 2} width={2} height={height} rx={1} />)}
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
