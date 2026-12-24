"use client";
import { useStudioStore, useDomain } from "./studio-store";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { TrackHead, ZoomControls } from "./timeline-controls";
import { Filmstrip } from "./filmstrip";
import skin from "./appearance.module.css";
import type { StudioMusic } from "./studio-audio-mix";
import { plainCaption } from "@/lib/subtitle-conversion";
import { Icon } from "@/components/ui/icon";
import type { EditorDocument } from "@/lib/subtitle-editor";
import { adjustTimelineCue } from "./studio-productivity";
import {
  clipAtProjectTime,
  emptySequence,
  parseSequenceTime,
  projectSequence,
  projectToSource,
  reorderSequence,
  sequenceRows,
  splitSequence,
  trimSequence,
  updateSequence,
  type SequenceEdit,
  type SequenceRow,
  type SequenceView,
  type TrackTarget,
} from "./studio-sequence";
import ui from "./workbench.module.css";

type Mode = "move" | "start" | "end";
type Timing = { start: number; end: number };
type Drag = Timing & {
  id: string;
  x: number;
  mode: Mode;
  pointer: number;
  scale: number;
  playhead: number;
  moved: boolean;
};
type Props = {
  tools: React.ReactNode;
  collapsed: boolean;
  pickTrack: (lane: "video" | "audio", piece: number) => void;
  tracks: Record<string, boolean>;
  toggleTrack: (key: string) => void;
  file?: File;
  music?: StudioMusic | null;
  openMusic?: () => void;
  highlights?: readonly { start: number; end: number; kind: string }[];
  document: EditorDocument;
  duration: number;
  time: number;
  selected: string;
  busy: boolean;
  onSelect: (id: string) => void;
  onSeek: (seconds: number) => void;
  onApply: (document: EditorDocument) => void;
  envelope?: Float32Array | null;
  hasAudio?: boolean;
  waveformProgress?: number | null;
  onWaveform?: () => void;
  onCancelWaveform?: () => void;
  /** Optional media identity when replacing a source without unmounting the timeline. */
  waveformSourceKey?: string | number;
  seekOnSelect?: boolean;
  sequence?: SequenceEdit;
  sequenceView?: SequenceView;
  sourceDurationMs?: number;
  captionReadOnly?: boolean;
  onSequenceEdit?: (edit: SequenceEdit) => boolean | void;
  onPlayEditedAudio?: () => void;
  overlayLane?: React.ReactNode;
  overlayRows?: number;
  audioVolume?: number;
  musicVolume?: number;
  onAudioVolume?: (value: number) => void;
  onMusicVolume?: (value: number) => void;
  transitionLabel?: string;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const timeMark = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
};
const clock = (seconds: number) => {
  const hundredths = Math.round(seconds * 100);
  const h = Math.floor(hundredths / 360000);
  const mm = String(Math.floor(hundredths / 6000) % 60).padStart(2, "0");
  const rest = `${mm}:${String(Math.floor(hundredths / 100) % 60).padStart(2, "0")}.${String(hundredths % 100).padStart(2, "0")}`;
  return h ? `${h}:${rest}` : rest;
};
const modes = ["start", "move", "end"] as const;
const steps = [
  250, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000,
  600000, 1800000, 3600000,
];

export function CaptionTimeline({
  tools,
  collapsed,
  pickTrack,
  tracks,
  toggleTrack,
  file,
  music,
  openMusic,
  highlights = [],
  document,
  duration,
  time,
  selected,
  busy,
  envelope,
  hasAudio,
  waveformProgress,
  onSelect,
  onSeek,
  onApply,
  onWaveform,
  onCancelWaveform,
  waveformSourceKey,
  seekOnSelect = true,
  sequence,
  sequenceView,
  sourceDurationMs,
  captionReadOnly = false,
  onSequenceEdit,
  onPlayEditedAudio,
  overlayLane,
  overlayRows = 1,
  audioVolume,
  musicVolume,
  onAudioVolume,
  onMusicVolume,
  transitionLabel,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: Props) {
  const [markers, mark] = useState<number[]>([]);
  const [zoom, setZoom] = useDomain(useStudioStore().timelineState.zoom);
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

  const [audioOpen, setAudioOpen] = useState(false);
  const [razor, setRazor] = useState(false);
  const [target, setTarget] = useState<TrackTarget>("linked");
  const [activePiece, setActivePiece] = useState<number | null>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [draggingClip, setDraggingClip] = useState<number | null>(null);
  const [dropClip, setDropClip] = useState<number | null>(null);
  const [audioMessage, setAudioMessage] = useState("");
  const [jumpTime, setJumpTime] = useState("");
  const [jumpError, setJumpError] = useState("");

  const ms =
    Number.isFinite(duration) && duration > 0 ? Math.round(duration * 1000) : 0;
  const edit = useMemo(() => sequence ?? emptySequence(ms), [sequence, ms]);
  const sequenceReady = !!(onSequenceEdit && ms > 0);
  const view = useMemo(
    () => sequenceView ?? projectSequence(edit),
    [sequenceView, edit],
  );
  const rawMs = sourceDurationMs ?? ms;
  const videoRows = useMemo(
    () => sequenceRows(view, target === "linked" ? "linked" : "video"),
    [view, target],
  );
  const audioRows = useMemo(
    () => sequenceRows(view, target === "linked" ? "linked" : "audio"),
    [view, target],
  );
  const timeMs = clamp(Number.isFinite(time) ? time * 1000 : 0, 0, ms);
  const percent = (value: number) => (ms ? (100 * value) / ms : 0);
  const trackWidth = Math.max(150, viewport) * zoom;
  const canSeek = ms > 0 && !busy;
  const boundaries = useMemo(
    () =>
      [...new Set([0, ...view.slots.map((slot) => slot.output), ms])].sort(
        (a, b) => a - b,
      ),
    [view, ms],
  );
  const previousEdit = [...boundaries].reverse().find((at) => at < timeMs - 1);
  const nextEdit = boundaries.find((at) => at > timeMs + 1);

  function jumpToTime() {
    const parsed = parseSequenceTime(jumpTime);
    if (parsed === null || parsed > ms) {
      setJumpError(`Enter a time from 0:00.000 to ${exactClock(ms)}.`);
      return;
    }
    setJumpError("");
    onSeek(parsed / 1000);
  }

  useLayoutEffect(() => {
    const node = scroll.current;
    if (!node) return;
    const update = () => {
      const { paddingLeft, paddingRight } = window.getComputedStyle(node);
      setViewport(
        Math.max(
          1,
          node.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight),
        ),
      );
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

  const layout = useMemo(() => {
    const lanes: number[] = [];
    const items = document.cues
      .map((cue, index) => ({ cue, index }))
      .sort((a, b) => (a.cue.start ?? Infinity) - (b.cue.start ?? Infinity))
      .flatMap(({ cue, index }) => {
        if (
          cue.start == null ||
          cue.end == null ||
          !Number.isFinite(cue.start) ||
          !Number.isFinite(cue.end) ||
          cue.end <= cue.start ||
          cue.end <= 0 ||
          cue.start >= ms
        )
          return [];
        // A cue that runs past either end of the (trimmed) timeline is
        // shown clamped to the track instead of disappearing; dragging
        // it then commits timing inside the timeline.
        const start = Math.max(0, cue.start), end = Math.min(ms, cue.end);
        if (end <= start) return [];
        let lane = lanes.findIndex((laneEnd) => laneEnd <= start);
        if (lane < 0) lane = lanes.length;
        lanes[lane] = end;
        return [{ cue, lane, index, start, end }];
      });
    return { items, laneCount: Math.max(1, lanes.length) };
  }, [document.cues, ms]);

  const peaks = useMemo(() => {
    if (!envelope?.length || !rawMs || !ms) return [];
    const count = Math.min(
      envelope.length,
      Math.max(1, Math.min(600, Math.round(trackWidth / 8.7))),
    );
    return Array.from({ length: count }, (_, n) => {
      let peak = 0;
      for (let offset = 0; offset < 8; offset++) {
        const from = projectToSource(
          view,
          ((n + (offset + 0.5) / 8) / count) * ms,
        );
        const sample =
          envelope[
            Math.min(
              envelope.length - 1,
              Math.floor((from / rawMs) * envelope.length),
            )
          ];
        if (Number.isFinite(sample)) peak = Math.max(peak, Math.abs(sample));
      }
      return clamp(46 * Math.sqrt(peak), 4, 46);
    });
  }, [envelope, trackWidth, view, rawMs, ms]);

  const ruler = useMemo(() => {
    if (!ms) return { labels: [], ticks: [], step: 1000 };
    const approx = ms / Math.min(240, trackWidth / 92);
    const step =
      steps.find((s) => s >= approx) ?? Math.ceil(approx / 3600000) * 3600000;
    const minor = step % 5 === 0 && step >= 1000 ? step / 5 : step / 2;
    const labels: number[] = [];
    const ticks: number[] = [];
    for (let at = 0; at < ms; at += minor) {
      ticks.push(at);
      if (at % step === 0 && (at === 0 || ((ms - at) / ms) * trackWidth > 98))
        labels.push(at);
    }
    return {
      labels: trackWidth < 175 ? [ms] : [...labels, ms],
      ticks: [...ticks, ms],
      step,
    };
  }, [ms, trackWidth]);

  const snapEdges = useMemo(
    () =>
      layout.items.flatMap(({ cue }) => [
        { id: cue.id, value: cue.start! },
        { id: cue.id, value: cue.end! },
      ]),
    [layout.items],
  );

  function snapped(d: Drag, value: Timing): Timing {
    if (!snap) return value;
    const gapLimit = clamp(Math.round(d.scale * 8), 20, 150);
    function nearest(edge: number, low: number, high: number) {
      let result = edge,
        distance = Infinity;
      const maybe = (at: number) => {
        const delta = Math.abs(at - edge);
        if (at >= low && at <= high && delta <= gapLimit && delta < distance) {
          result = at;
          distance = delta;
        }
      };
      maybe(0);
      maybe(ms);
      maybe(d.playhead);
      maybe(Math.round(edge / 1000) * 1000);
      for (const target of snapEdges)
        if (target.id !== d.id) maybe(target.value);
      return { shift: result - edge, distance };
    }
    const span = value.end - value.start;
    const minSpan = Math.min(100, d.end - d.start);
    if (d.mode === "start")
      return {
        ...value,
        start: value.start + nearest(value.start, 0, value.end - minSpan).shift,
      };
    if (d.mode === "end")
      return {
        ...value,
        end: value.end + nearest(value.end, value.start + minSpan, ms).shift,
      };
    const left = nearest(value.start, 0, ms - span);
    const right = nearest(value.end, span, ms);
    const shift = left.distance <= right.distance ? left.shift : right.shift;
    return { start: value.start + shift, end: value.end + shift };
  }

  function bounded(id: string, value: Timing): Timing {
    // A dragged/resized cue may touch its neighbours but never overlap them.
    const others = document.cues
      .filter((item) => item.id !== id && item.start !== null && item.end !== null)
      .sort((a, b) => a.start! - b.start!);
    const cue = document.cues.find((item) => item.id === id);
    const origin = cue?.start ?? value.start;
    const prev = [...others].reverse().find((item) => item.end! <= origin);
    const next = others.find((item) => item.start! >= (cue?.end ?? value.end));
    const low = prev?.end ?? 0;
    const high = next?.start ?? ms;
    const span = value.end - value.start;
    if (cue && value.start === cue.start && value.end !== cue.end)
      return { start: value.start, end: Math.min(value.end, high) };
    if (cue && value.end === cue.end && value.start !== cue.start)
      return { start: Math.max(value.start, low), end: value.end };
    if (high - low < span) return { start: cue?.start ?? value.start, end: cue?.end ?? value.end };
    const start = clamp(value.start, low, high - span);
    return { start, end: start + span };
  }

  function commit(id: string, raw: Timing) {
    const value = bounded(id, raw);
    const cue = document.cues.find((item) => item.id === id);
    if (
      busy ||
      !cue ||
      value.start < 0 ||
      value.end > ms ||
      value.end <= value.start ||
      !Number.isFinite(value.start) ||
      !Number.isFinite(value.end) ||
      (cue.start === value.start && cue.end === value.end)
    )
      return;
    onApply({
      ...document,
      cues: document.cues.map((item) =>
        item.id === id
          ? { ...item, ...value, startDraft: undefined, endDraft: undefined }
          : item,
      ),
    });
    setNotice(
      `Caption timing updated: ${clock(value.start / 1000)} to ${clock(value.end / 1000)}. Undo is available.`,
    );
  }

  function begin(
    e: PointerEvent<HTMLButtonElement>,
    id: string,
    timing: Timing,
    mode: Mode,
  ) {
    if (
      captionReadOnly ||
      !canSeek ||
      e.button !== 0 ||
      drag.current ||
      scrub.current !== null
    )
      return;
    const width = track.current?.getBoundingClientRect().width ?? 0;
    if (!width) return;
    suppressClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id,
      ...timing,
      x: e.clientX,
      mode,
      pointer: e.pointerId,
      scale: ms / width,
      playhead: Math.round(timeMs),
      moved: false,
    };
  }

  function calculate(x: number, d: Drag) {
    return bounded(d.id, snapped(
      d,
      adjustTimelineCue(
        d.start,
        d.end,
        Math.round((x - d.x) * d.scale),
        d.mode,
        ms,
      ),
    ));
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (
      !d ||
      d.pointer !== e.pointerId ||
      (!d.moved && Math.abs(e.clientX - d.x) < 4)
    )
      return;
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
    return rect?.width
      ? (clamp((clientX - rect.left) / rect.width, 0, 1) * ms) / 1000
      : 0;
  }
  function seekAt(clientX: number) {
    if (canSeek) onSeek(atPointer(clientX));
  }

  function applySequence(next: SequenceEdit) {
    if (!sequenceReady || busy || next === edit) return;
    if (
      (tracks.V1Lock && target !== "audio") ||
      (tracks.A1Lock && target !== "video") ||
      (tracks.CCLock && target === "linked")
    ) {
      setAudioMessage("Unlock affected tracks before cutting or moving clips.");
      return false;
    }
    if (onSequenceEdit?.(next) === false) return false;
    return true;
  }
  function precise(at: number, snapping: boolean) {
    return Math.round(
      snap && snapping && Math.abs(at - timeMs) <= (ms / trackWidth) * 8
        ? timeMs
        : at,
    );
  }
  function exactClock(at: number) {
    const rounded = Math.round(at),
      whole = Math.floor(rounded / 1000);
    return `${timeMark(whole)}.${String(rounded % 1000).padStart(3, "0")}`;
  }
  function cut(at: number, snapping = false) {
    if (!sequenceReady || busy) return;
    const chosen = precise(at, snapping);
    const source = projectToSource(view, chosen);
    const next = splitSequence(edit, source, target);
    if (next === edit) {
      setAudioMessage(
        "Place the Razor inside a clip, at least 20 ms from the edge.",
      );
      return;
    }
    if (!applySequence(next)) return;
    setActivePiece(
      next.pieces.find((piece) => piece.start === Math.round(source))?.id ??
        null,
    );
    setAudioMessage(
      `Split ${target === "linked" ? "video and audio" : target} at ${exactClock(chosen)}.`,
    );
  }

  function mediaShortcuts(e: KeyboardEvent<HTMLElement>) {
    if (
      !sequenceReady ||
      busy ||
      e.defaultPrevented ||
      e.target instanceof HTMLSelectElement ||
      e.target instanceof HTMLInputElement
    )
      return;
    const key = e.key.toLowerCase();
    if (!e.altKey && !e.ctrlKey && !e.metaKey && (key === "c" || key === "v")) {
      e.preventDefault();
      setAudioOpen(true);
      setRazor(key === "c");
    }
  }

  function clipAction(
    action: "remove" | "mute" | "gain",
    id = selectedMedia?.id,
    value?: number,
  ) {
    if (id == null) return;
    const next = updateSequence(edit, id, target, action, value);
    if (next === edit) {
      setAudioMessage("Keep at least 0.1 seconds of the sequence.");
      return;
    }
    if (!applySequence(next)) return;
    if (action === "remove" && target === "linked") setActivePiece(null);
    setAudioMessage(
      action === "remove"
        ? target === "linked"
          ? "Clip removed and gap closed."
          : target === "video"
            ? "Video removed; audio and timing stay in place."
            : "Audio removed; picture and timing stay in place."
        : "Audio updated.",
    );
  }

  function renderMediaRow(rows: SequenceRow[], lane: "video" | "audio") {
    return rows.map((clip, index) => {
      const selected =
        !!selectedMedia &&
        (target === "linked"
          ? selectedMedia.id === clip.first
          : (lane === "video" ? selectedMedia.v : selectedMedia.a) === clip.id);
      const acceptsCut = target === "linked" || target === lane;
      return (
        <button
          key={`${clip.first}-${clip.output}`}
          type="button"
          className={lane === "video" ? ui.videoClip : ui.audioClip}
          aria-pressed={selected && (target === "linked" || target === lane)}
          aria-label={`Select ${lane} clip ${index + 1}, ${exactClock(clip.output)} to ${exactClock(clip.output + clip.end - clip.start)}${clip.gap ? ", removed" : ""}`}
          data-muted={(lane === "audio" && clip.muted) || undefined}
          data-gap={clip.gap || undefined}
          data-drop={dropClip === clip.first || undefined}
          style={{
            left: `${percent(clip.output)}%`,
            width: `${percent(clip.end - clip.start)}%`,
          }}
          disabled={busy}
          draggable={!busy && !razor && target === "linked" && !clip.gap}
          onClick={(e) => {
            const at = atPointer(e.clientX) * 1000;
            if (razor && acceptsCut && e.detail > 0) cut(at, true);
            else {
              if (target !== "linked" && target !== lane) setTarget(lane);
              const id = e.detail
                ? (clipAtProjectTime(view, at) ?? clip.first)
                : clip.first;
              setActivePiece(id);
              onSeek(
                (e.detail
                  ? clamp(
                      at,
                      clip.output,
                      clip.output + clip.end - clip.start - 1,
                    )
                  : clip.output) / 1000,
              );
              pickTrack(lane, id);
              setAudioOpen(true);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Delete" || e.key === "Backspace") {
              e.preventDefault();
              setActivePiece(clip.first);
              applySequence(
                updateSequence(
                  edit,
                  clip.first,
                  target === "linked" ? "linked" : lane,
                  "remove",
                ),
              );
            }
          }}
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", String(clip.first));
            e.dataTransfer.effectAllowed = "move";
            setDraggingClip(clip.first);
          }}
          onDragOver={(e) => {
            if (draggingClip !== null && draggingClip !== clip.first) {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setDropClip(clip.first);
            }
          }}
          onDrop={(e) => {
            if (draggingClip === null) return;
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            applySequence(
              reorderSequence(
                edit,
                draggingClip,
                clip.first,
                e.clientX >= rect.left + rect.width / 2,
              ),
            );
            setActivePiece(draggingClip);
            setDraggingClip(null);
            setDropClip(null);
          }}
          onDragEnd={() => {
            setDraggingClip(null);
            setDropClip(null);
          }}
        >
          {lane === "video" ? (
            <>
              <Icon name="video" size={15} />
              <span>{clip.gap ? "Picture gap" : file?.name ? `${file.name} · ${index + 1}` : `Video ${index + 1}`}</span>
              {index > 0 && transitionLabel && !clip.gap && (
                <em className={ui.transitionChip}>⤢ {transitionLabel}</em>
              )}
            </>
          ) : (
            <span>
              {clip.gap
                ? "Audio gap"
                : clip.muted
                  ? "Muted"
                  : clip.gainDb
                    ? `${clip.gainDb} dB`
                    : `Audio ${index + 1}`}
            </span>
          )}
        </button>
      );
    });
  }

  function seekWithKeys(e: KeyboardEvent<HTMLDivElement>) {
    if (!canSeek) return;
    const increment = e.shiftKey ? 1000 : 100;
    let next: number;
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowDown":
        next = timeMs - increment;
        break;
      case "ArrowRight":
      case "ArrowUp":
        next = timeMs + increment;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = ms;
        break;
      default:
        return;
    }
    e.preventDefault();
    onSeek(clamp(next, 0, ms) / 1000);
  }
  function seekSurface(label: string) {
    return (
      <div
        className={ui.seekSurface}
        role="slider"
        aria-label={label}
        aria-disabled={!canSeek}
        tabIndex={canSeek ? 0 : -1}
        aria-valuemin={0}
        aria-valuemax={ms / 1000}
        aria-valuenow={Math.round(timeMs) / 1000}
        aria-valuetext={clock(timeMs / 1000)}
        onKeyDown={seekWithKeys}
        onPointerDown={(e) => {
          if (
            !canSeek ||
            e.button !== 0 ||
            scrub.current !== null ||
            drag.current
          )
            return;
          scrub.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          if (e.pointerType !== "touch") seekAt(e.clientX);
        }}
        onPointerMove={(e) => {
          if (scrub.current === e.pointerId && e.pointerType !== "touch")
            seekAt(e.clientX);
        }}
        onPointerUp={(e) => {
          if (scrub.current === e.pointerId) {
            scrub.current = null;
            seekAt(e.clientX);
          }
        }}
        onPointerCancel={(e) => {
          if (scrub.current === e.pointerId) scrub.current = null;
        }}
        onLostPointerCapture={(e) => {
          if (scrub.current === e.pointerId) scrub.current = null;
        }}
      />
    );
  }

  useEffect(() => {
    function keys(e: globalThis.KeyboardEvent) {
      if (
        busy ||
        !sequenceReady ||
        e.defaultPrevented ||
        e.altKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,select,textarea,[contenteditable=true]"))
      )
        return;
      const k = e.key.toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (k === "b") {
          e.preventDefault();
          cut(timeMs);
        }
        return;
      }
      if (k === "m") {
        const at = Math.round(timeMs);
        mark((v) => (v.includes(at) ? v.filter((n) => n !== at) : [...v, at]));
      }
      if (k === "s") setSnap((v) => !v);
      if (k === "c" || k === "v") {
        setAudioOpen(true);
        setRazor(k === "c");
      }
      if (k === "q" || k === "w") {
        const at = Math.round(projectToSource(view, timeMs));
        const piece = edit.pieces.find(
          (p) => p.start + 20 <= at && at <= p.end - 20,
        );
        if (!piece) return;
        e.preventDefault();
        const next = {
          ...edit,
          pieces: edit.pieces.map((p) =>
            p !== piece
              ? p
              : k === "q"
                ? { ...p, start: at }
                : { ...p, end: at },
          ),
        };
        if (applySequence(next))
          setAudioMessage("Ripple trim applied. Use Undo edit to restore.");
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  function rippleTrim(side: "start" | "end") {
    if (busy || !sequenceReady) return;
    const at = Math.round(projectToSource(view, timeMs));
    const piece = edit.pieces.find((p) => p.start + 20 <= at && at <= p.end - 20);
    if (!piece) { setAudioMessage("Move the playhead inside a clip to ripple trim it."); return; }
    const next = { ...edit, pieces: edit.pieces.map((p) => p !== piece ? p : side === "start" ? { ...p, start: at } : { ...p, end: at }) };
    if (applySequence(next)) setAudioMessage("Ripple trim applied. Use Undo edit to restore.");
  }
  const selectedMedia = edit.pieces.find((item) => item.id === activePiece);
  const selectedIndex = edit.pieces.findIndex(
    (item) => item.id === activePiece,
  );
  const laneHeight = 48;
  function zoomTo(z: number) {
    zoomTarget.current = ms ? timeMs / ms : 0;
    setZoom(clamp(z, 1, 16));
  }
  function head(id: string, label?: string) {
    return (
      <TrackHead
        id={id}
        label={label}
        tracks={tracks}
        busy={!!busy}
        toggleTrack={toggleTrack}
        volume={id === "A1" ? audioVolume : id === "A2" ? musicVolume : undefined}
        onVolume={id === "A1" ? onAudioVolume : id === "A2" ? onMusicVolume : undefined}
      />
    );
  }
  const rowGap = 8;
  const cueHeight = !document.cues.length
    ? 32
    : layout.laneCount * laneHeight + (layout.laneCount - 1) * rowGap;
  return (
    <section
      data-fold={collapsed || undefined}
      className={ui.timeline}
      aria-label="Caption timeline"
    >
      <header className={ui.timelineHead}>
        <div className={ui.timelineMeta}>
          {tools}
          <span className={ui.segmentsPill}>
            {document.cues.length} caption{document.cues.length === 1 ? "" : "s"}
          </span>
          <span data-clock className={ui.timelineClock}>
            {clock(timeMs / 1000)} / {clock(ms / 1000)}
          </span>
        </div>
        <div className={ui.timelineControls}>
          {onUndo && (
            <button type="button" className={ui.toolIcon} disabled={busy || !canUndo} onClick={onUndo} title="Undo" aria-label="Undo">↩</button>
          )}
          {onRedo && (
            <button type="button" className={ui.toolIcon} disabled={busy || !canRedo} onClick={onRedo} title="Redo" aria-label="Redo">↪</button>
          )}
          <button type="button" className={ui.toolIcon} disabled={busy || !selectedMedia} title="Delete selected clip" aria-label="Delete selected clip"
            onClick={() => clipAction("remove")}>🗑</button>
          <button type="button" className={ui.toolIcon} disabled={busy || !sequenceReady} title="Split at playhead (Ctrl+B)" aria-label="Split at playhead"
            onClick={() => cut(timeMs)}>✂</button>
          <span className={ui.timelineDivider} aria-hidden="true" />
          <button type="button" className={ui.toolIcon} disabled={busy} title="Go to start" aria-label="Go to start" onClick={() => onSeek(0)}>⏮</button>
          {onPlayEditedAudio && (
            <button type="button" className={ui.toolIcon} disabled={busy} title="Play from here" aria-label="Play from here" onClick={onPlayEditedAudio}>▶</button>
          )}
          <button type="button" className={ui.toolIcon} disabled={busy} title="Go to end" aria-label="Go to end" onClick={() => onSeek(ms / 1000)}>⏭</button>
          <span className={ui.timelineDivider} aria-hidden="true" />
          <button
            type="button"
            className={ui.snapButton}
            aria-pressed={snap}
            disabled={busy}
            onClick={() => setSnap((v) => !v)}
            title="Snap dragged edges to the playhead, neighbouring captions and whole seconds"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m8 4 4 4-5 5a2.8 2.8 0 1 0 4 4l5-5 4 4-5 5a8.5 8.5 0 0 1-12-12zM5.5 6.5l4 4m4 4 4 4M17 3l-1 4m6 0-4 1" />
            </svg>{" "}
            Snap
          </button>
          {hasAudio && (
            <button
              type="button"
              className={ui.waveButton}
              aria-pressed={showWaveform}
              disabled={busy}
              aria-label="Audio waveform"
              title="Show or hide the source waveform"
              onClick={() => {
                setShowWaveform(!showWaveform);
                if (
                  !showWaveform &&
                  !peaks.length &&
                  waveformProgress == null &&
                  onWaveform
                ) {
                  onWaveform();
                }
              }}
            >
              <Icon name="audio" size={20} />
            </button>
          )}
          <button
            type="button"
            className={ui.razorButton}
            disabled={!sequenceReady || busy}
            aria-pressed={razor}
            title="Razor tool (C)"
            onClick={() => {
              setRazor(!razor);
              setAudioOpen(true);
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <path d="m8 8 13 13M8 16 21 3" />
            </svg>
            Razor
          </button>
          <button
            type="button"
            className={ui.razorButton}
            aria-expanded={audioOpen}
            title="Show or hide clip editing tools"
            onClick={() => setAudioOpen((value) => !value)}
          >
            Clip tools
          </button>
          <button type="button" className={ui.razorButton} disabled={busy || !sequenceReady} title="Ripple trim clip start to playhead (Q)" onClick={() => rippleTrim("start")}>Ripple ◂</button>
          <button type="button" className={ui.razorButton} disabled={busy || !sequenceReady} title="Ripple trim clip end to playhead (W)" onClick={() => rippleTrim("end")}>▸ Ripple</button>
          <span className={ui.timelineDivider} aria-hidden="true" />
          <ZoomControls zoom={zoom} zoomTo={zoomTo} />
        </div>
      </header>
      <div data-frame className={ui.timelineFrame}>
        <div className={ui.trackLabels}>
          <div className={ui.trackLabelSpacer} />
          <div style={{ height: cueHeight }}>{head("CC", "Captions")}</div>
          <div className={ui.trackLabelVideo}>{head("V1", "Video 1")}</div>
          {overlayLane && (
            <div style={{ height: overlayRows * 35 + 4, marginTop: 4 }}>{head("V2", "Overlay / Effects")}</div>
          )}
          <div className={ui.trackLabelAudio}>{head("A1", "Audio 1")}</div>
          <div className={skin.trackName}>{head("A2", "Audio 2 · Music")}</div>
        </div>
        <div className={ui.timelineScroll} ref={scroll}>
          <div
            ref={track}
            className={ui.timelineTrack}
            style={{ width: trackWidth }}
            onPointerMove={(e) => {
              if (
                !razor ||
                e.pointerType === "touch" ||
                !e.target ||
                !(e.target instanceof Element) ||
                !e.target.closest("[data-media-lane]")
              ) {
                setHoverTime(null);
                return;
              }
              const lane = e.target
                .closest("[data-media-lane]")
                ?.getAttribute("data-media-lane");
              setHoverTime(
                target === "linked" || lane === target
                  ? precise(atPointer(e.clientX) * 1000, true)
                  : null,
              );
            }}
            onPointerLeave={() => setHoverTime(null)}
          >
            <div className={ui.timelineRuler}>
              {markers
                .filter((m) => m <= ms)
                .map((m) => (
                  <button
                    type="button"
                    key={m}
                    aria-label={"Seek to marker " + exactClock(m)}
                    title="Jump to marker. Press M here to remove."
                    style={{
                      position: "absolute",
                      left: percent(m) + "%",
                      bottom: 0,
                      zIndex: 4,
                      color: "currentColor",
                      padding: 0,
                      border: 0,
                      background: "transparent",
                      pointerEvents: "auto",
                    }}
                    onClick={() => onSeek(m / 1000)}
                  >
                    ◆
                  </button>
                ))}
              {ruler.ticks.map((at) => (
                <i
                  key={at}
                  className={ui.rulerTick}
                  data-major={ruler.labels.includes(at) || undefined}
                  style={{ left: `${percent(at)}%` }}
                  aria-hidden="true"
                />
              ))}
              {ruler.labels.map((at) => (
                <span
                  key={at}
                  className={ui.rulerLabel}
                  style={{ left: `${percent(at)}%` }}
                  data-edge={at === 0 ? "start" : at === ms ? "end" : undefined}
                  aria-hidden="true"
                >
                  {ruler.step < 1000 ? (at / 1000).toFixed(2) + "s" : timeMark(at / 1000)}
                </span>
              ))}
              {seekSurface("Scrub sequence time")}
            </div>
            <div className={ui.cueArea} style={{ height: cueHeight }}>
              {!layout.items.length && (
                <small className={ui.emptyTrack}>
                  {document.cues.length
                    ? "No captions fall inside the timeline. Check caption timing in the transcript."
                    : "Captions appear here when you add, import or generate them."}
                </small>
              )}
              {layout.items.map(({ cue, lane, index, start, end }) => {
                const timing = { start, end };
                const active = draft?.id === cue.id;
                const value = active ? draft : timing;
                const number = index + 1;
                const label = String(number).padStart(2, "0");
                const captionText = plainCaption(cue.text);
                const visualGap = Math.min(
                  8,
                  ((value.end - value.start) / ms) * trackWidth * 0.14,
                );
                return (
                  <div
                    key={cue.id}
                    data-block
                    className={ui.timelineCue}
                    data-selected={selected === cue.id || undefined}
                    data-playhead={
                      (value.start <= timeMs && timeMs < value.end) || undefined
                    }
                    data-dragging={active || undefined}
                    style={{
                      left: `${percent(value.start)}%`,
                      width: `calc(${percent(value.end - value.start)}% - ${visualGap}px)`,
                      top: lane * (laneHeight + rowGap),
                    }}
                    title={`[${label}] ${clock(value.start / 1000)} – ${clock(value.end / 1000)}\n${captionText}`}
                  >
                    {modes.map((mode) => (
                      <button
                        type="button"
                        key={mode}
                        data-mode={mode}
                        disabled={
                          !canSeek || (captionReadOnly && mode !== "move")
                        }
                        aria-pressed={
                          mode === "move" ? selected === cue.id : undefined
                        }
                        aria-label={`${mode === "move" ? "Select or move" : mode === "start" ? "Resize start of" : "Resize end of"} caption ${number}${mode === "move" && captionText ? `: ${captionText}` : ""}`}
                        onPointerDown={(e) => begin(e, cue.id, timing, mode)}
                        onPointerMove={move}
                        onPointerUp={finish}
                        onPointerCancel={cancel}
                        onLostPointerCapture={cancel}
                        onClick={(e) => {
                          if (e.detail > 0 && suppressClick.current) {
                            suppressClick.current = false;
                            return;
                          }
                          onSelect(cue.id);
                          if (mode === "move" && seekOnSelect)
                            onSeek(timing.start / 1000);
                        }}
                        onKeyDown={(e) => {
                          if (
                            captionReadOnly ||
                            (e.key !== "ArrowLeft" && e.key !== "ArrowRight")
                          )
                            return;
                          e.preventDefault();
                          const delta =
                            (e.key === "ArrowLeft" ? -1 : 1) *
                            (e.shiftKey ? 10 : 100);
                          commit(
                            cue.id,
                            adjustTimelineCue(
                              timing.start,
                              timing.end,
                              delta,
                              mode,
                              ms,
                            ),
                          );
                        }}
                      >
                        {mode === "move" ? (
                          <>
                            <span className={ui.cueRange}>
                              [{label}] {timeMark(value.start / 1000)} -{" "}
                              {timeMark(value.end / 1000)}
                            </span>
                            <span className={ui.captionText} dir="auto">
                              {captionText || "Empty caption"}
                            </span>
                            {captionText.trim().split(/\s+/).length > 1 && (
                              <span className={ui.wordTicks} aria-hidden="true">
                                {(() => { const words = captionText.trim().split(/\s+/); const total = words.reduce((sum, w) => sum + w.length + 1, 0); let at = 0; return words.slice(0, -1).map((w, i) => { at += w.length + 1; return <i key={i} style={{ left: `${(at / total) * 100}%` }} />; }); })()}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className={ui.cueHandle} aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
            <div
              className={ui.videoTrack}
              onKeyDown={mediaShortcuts}
              data-media-lane="video"
              data-cutting={(razor && target !== "audio") || undefined}
            >
              {file && (
                <Filmstrip
                  file={file}
                  width={trackWidth}
                  view={view}
                  duration={rawMs}
                />
              )}
              {seekSurface("Scrub from the video track")}
              {renderMediaRow(videoRows, "video")}
            </div>

            {overlayLane && <div className={ui.overlayLane}>{overlayLane}</div>}
            <div
              className={ui.waveform}
              onKeyDown={mediaShortcuts}
              data-media-lane="audio"
              data-cutting={(razor && target !== "video") || undefined}
            >
              {showWaveform && peaks.length > 0 ? (
                <svg
                  viewBox={`0 0 ${trackWidth} 48`}
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Source audio waveform"
                >
                  {peaks.map((height, i) => {
                    const spacing = trackWidth / peaks.length;
                    const bar = Math.min(4.5, spacing * 0.54);
                    const at = (((i + 0.5) / peaks.length) * ms) / 1000;
                    const clip = audioRows.find(
                      (c) =>
                        c.output <= at * 1000 &&
                        at * 1000 < c.output + c.end - c.start,
                    );
                    const muted = tracks.A1 || !clip || clip.muted;
                    return (
                      <rect
                        key={i}
                        x={(i + 0.5) * spacing - bar / 2}
                        y={(48 - height) / 2}
                        width={bar}
                        height={height}
                        rx={bar / 2}
                        opacity={muted ? 0.13 : height < 5 ? 0.52 : 1}
                      />
                    );
                  })}
                </svg>
              ) : (
                <small>
                  {!hasAudio
                    ? "No source audio"
                    : !showWaveform
                      ? "Waveform hidden"
                      : waveformProgress != null
                        ? "Reading audio…"
                        : "Waveform not available"}
                </small>
              )}
              {highlights.flatMap((h, i) =>
                view.slots.flatMap((s, j) => {
                  const from = Math.max(s.start, h.start),
                    to = Math.min(s.end, h.end);
                  if (to <= from) return [];
                  return [
                    <i
                      key={i + "-" + j}
                      aria-hidden
                      style={{
                        position: "absolute",
                        pointerEvents: "none",
                        zIndex: 4,
                        top: 0,
                        height: "100%",
                        left: percent(s.output + from - s.start) + "%",
                        width: percent(to - from) + "%",
                        background:
                          h.kind === "silence"
                            ? "repeating-linear-gradient(120deg,#cb86213b 0 4px,#cb862176 4px 6px)"
                            : "#9568ed69",
                        borderBottom:
                          "3px solid " +
                          (h.kind === "silence" ? "#b87917" : "#8964c6"),
                      }}
                    />,
                  ];
                }),
              )}
              {seekSurface("Scrub from the audio track")}
              {hasAudio && renderMediaRow(audioRows, "audio")}
            </div>
            <div className={skin.musicLane}>
              <button disabled={busy} type="button" title={music ? music.name : "Add background music"} onClick={openMusic}>
                {music ? `♪ ${music.name}` : "♪ Audio 2 · Add music"}
              </button>
            </div>
            {razor && hoverTime !== null && (
              <div
                className={ui.razorGuide}
                style={{ left: `${percent(hoverTime)}%` }}
                aria-hidden="true"
              >
                <span>{exactClock(hoverTime)}</span>
              </div>
            )}
            {ms > 0 && (
              <i
                className={ui.timelinePlayhead}
                style={{ left: `${percent(timeMs)}%` }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      </div>
      {((showWaveform &&
        hasAudio &&
        !peaks.length &&
        (onWaveform || waveformProgress != null)) ||
        draft) && (
        <div className={ui.timelineActions}>
          {showWaveform &&
            hasAudio &&
            !peaks.length &&
            (waveformProgress != null ? (
              <>
                <span role="status">Reading audio · {waveformProgress}%</span>
                {onCancelWaveform && (
                  <button
                    className={ui.quietButton}
                    type="button"
                    onClick={onCancelWaveform}
                  >
                    Cancel
                  </button>
                )}
              </>
            ) : (
              onWaveform && (
                <button
                  className={ui.quietButton}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    onWaveform();
                  }}
                >
                  Retry waveform
                </button>
              )
            ))}
          {draft && (
            <small>
              {(draft.start / 1000).toFixed(3)} →{" "}
              {(draft.end / 1000).toFixed(3)} seconds
            </small>
          )}
        </div>
      )}
      {audioOpen && (
        <div
          className={ui.audioEditor}
          aria-label="Clip editing"
          onKeyDown={mediaShortcuts}
        >
          {captionReadOnly && (
            <p>
              Captions follow the sequence. Edit original caption timing in the
              transcript.
            </p>
          )}
          {sequenceReady && (
            <>
              <div className={ui.sequenceToolbar}>
                <div
                  role="group"
                  aria-label="Edit target"
                  className={ui.editTarget}
                >
                  {(["linked", "video", "audio"] as const).map((lane) => (
                    <button
                      key={lane}
                      type="button"
                      aria-pressed={target === lane}
                      disabled={busy || (lane === "audio" && !hasAudio)}
                      onClick={() => {
                        setTarget(lane);
                        setHoverTime(null);
                      }}
                    >
                      {lane === "linked"
                        ? "Video + audio"
                        : lane === "video"
                          ? "Video only"
                          : "Audio only"}
                    </button>
                  ))}
                </div>
                <span>
                  {razor
                    ? `Razor: ${hoverTime === null ? exactClock(timeMs) : exactClock(hoverTime)}`
                    : selectedMedia
                      ? `Selected ${target === "linked" ? "linked" : target} clip`
                      : "Select a clip to edit."}
                </span>
              </div>
              <div className={ui.audioTools}>
                <div className={ui.clipGroup} role="group" aria-label="Edit clip">
                  <span className={ui.clipGroupLabel} aria-hidden="true">Edit</span>
                  <button
                    type="button"
                    aria-pressed={!razor}
                    title="Selection tool (V)"
                    disabled={busy}
                    onClick={() => setRazor(false)}
                  >
                    Select
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => cut(timeMs)}
                  >
                    Split at playhead
                  </button>
                  <button
                    type="button"
                    disabled={busy || !selectedMedia}
                    onClick={() => clipAction("remove")}
                  >
                    {target === "linked" ? "Remove & close gap" : "Remove clip"}
                  </button>
                  {target === "linked" && (
                    <button
                      type="button"
                      disabled={
                        busy || !selectedMedia || edit.pieces.length < 2
                      }
                      onClick={() => {
                        if (
                          selectedMedia &&
                          applySequence({ ...edit, pieces: [selectedMedia] })
                        )
                          setAudioMessage(
                            "Only the selected linked clip remains. Export it, then undo to restore the full sequence.",
                          );
                      }}
                    >
                      Keep only this clip
                    </button>
                  )}
                </div>
                {target === "linked" ? (
                  <div className={ui.clipGroup} role="group" aria-label="Move clip">
                    <span className={ui.clipGroupLabel} aria-hidden="true">Move</span>
                    <button
                      type="button"
                      disabled={busy || selectedIndex < 1}
                      onClick={() => {
                        if (selectedMedia)
                          applySequence(
                            reorderSequence(
                              edit,
                              selectedMedia.id,
                              edit.pieces[selectedIndex - 1].id,
                              false,
                            ),
                          );
                      }}
                    >
                      Move earlier
                    </button>
                    <button
                      type="button"
                      disabled={
                        busy ||
                        selectedIndex < 0 ||
                        selectedIndex === edit.pieces.length - 1
                      }
                      onClick={() => {
                        if (selectedMedia)
                          applySequence(
                            reorderSequence(
                              edit,
                              selectedMedia.id,
                              edit.pieces[selectedIndex + 1].id,
                              true,
                            ),
                          );
                      }}
                    >
                      Move later
                    </button>
                  </div>
                ) : (
                  <div className={ui.clipGroup} role="group" aria-label="Adjust clip">
                    <span className={ui.clipGroupLabel} aria-hidden="true">Adjust</span>
                    {target !== "linked" &&
                      (["start", "end"] as const).map((edge) => (
                        <button
                          key={edge}
                          type="button"
                          disabled={busy || !selectedMedia}
                          onClick={() => {
                            if (selectedMedia) {
                              const next = trimSequence(
                                edit,
                                selectedMedia.id,
                                target,
                                projectToSource(view, timeMs),
                                edge,
                              );
                              if (next === edit)
                                setAudioMessage(
                                  "Put the playhead inside the selected clip to trim.",
                                );
                              else if (applySequence(next))
                                setAudioMessage(
                                  `Trimmed ${target}; time stays in place.`,
                                );
                            }
                          }}
                        >
                          Trim {edge} here
                        </button>
                      ))}
                    {target === "audio" && (
                      <>
                        <button
                          type="button"
                          disabled={
                            busy ||
                            !selectedMedia ||
                            selectedMedia.gainDb === -Infinity
                          }
                          onClick={() => clipAction("mute")}
                        >
                          {selectedMedia?.muted ? "Unmute" : "Mute"} clip
                        </button>
                        <label className={ui.clipLevel}>
                          Clip level
                          <select
                            aria-label="Clip level"
                            value={
                              Number.isFinite(selectedMedia?.gainDb)
                                ? selectedMedia?.gainDb
                                : 0
                            }
                            disabled={busy || !selectedMedia || selectedMedia.muted}
                            onChange={(e) =>
                              clipAction("gain", undefined, Number(e.target.value))
                            }
                          >
                            {[...new Set([0, -3, -6, -9, -12, -18, -24, ...(Number.isFinite(selectedMedia?.gainDb) ? [selectedMedia!.gainDb] : [])])].sort((a, b) => b - a).map((db) => (
                              <option key={db} value={db}>
                                {db} dB
                              </option>
                            ))}
                          </select>
                        </label>
                      </>
                    )}
                  </div>
                )}
                {onPlayEditedAudio && (
                  <button
                    type="button"
                    data-primary="true"
                    disabled={busy}
                    onClick={onPlayEditedAudio}
                  >
                    Play from here
                  </button>
                )}
              </div>
              <p className={ui.clipHelper}>
                {target === "linked"
                  ? "Cut, remove or reorder linked clips. Drag a clip or use Move earlier/later."
                  : `Removing ${target} leaves a ${target === "video" ? "black picture" : "silent"} gap without shifting captions.`}
              </p>
            </>
          )}
          <div className={ui.timeNavigation} aria-label="Navigate edits">
            <span className={ui.clipGroupLabel} aria-hidden="true">
              Navigate
            </span>
            <button
              type="button"
              disabled={!canSeek || previousEdit === undefined}
              onClick={() => {
                if (previousEdit !== undefined) onSeek(previousEdit / 1000);
              }}
            >
              Previous edit
            </button>
            <button
              type="button"
              disabled={!canSeek || nextEdit === undefined}
              onClick={() => {
                if (nextEdit !== undefined) onSeek(nextEdit / 1000);
              }}
            >
              Next edit
            </button>
            <label className={ui.goToTime}>
              <span>Go to time</span>
              <input
                type="text"
                inputMode="decimal"
                value={jumpTime}
                placeholder="0:08.120"
                aria-invalid={!!jumpError}
                aria-describedby={jumpError ? "timeline-jump-error" : undefined}
                onChange={(e) => {
                  setJumpTime(e.target.value);
                  setJumpError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    jumpToTime();
                  }
                }}
                disabled={!canSeek}
              />
            </label>
            <button
              type="button"
              disabled={!canSeek || !jumpTime.trim()}
              onClick={jumpToTime}
            >
              Go
            </button>
          </div>
          {jumpError && <p id="timeline-jump-error" role="alert">{jumpError}</p>}
          {audioMessage && <p role="status">{audioMessage}</p>}
        </div>
      )}
      <span className={ui.timelineSrOnly} role="status">
        {notice}
      </span>
    </section>
  );
}
