"use client";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import css from "./media-player-controls.module.css";

type Level = { volume: number; muted: boolean };
type Glyph = "play" | "pause" | "back" | "forward" | "volume" | "mute" | "full" | "exit" | "down" | "guides";
const glyphs: Record<Glyph, string> = {
  play: "M8 5.5 19 12 8 18.5Z", pause: "M9 6v12m6-12v12",
  back: "M15 18 9 12l6-6M5 6v12", forward: "m9 18 6-6-6-6m10 0v12",
  volume: "M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10",
  mute: "M11 5 6 9H3v6h3l5 4V5Zm4 4 6 6m0-6-6 6",
  full: "M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4",
  guides: "M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m5-4h6m-3-3v6",
  exit: "M4 8h4V4m12 4h-4V4M4 16h4v4m12-4h-4v4", down: "m6 9 6 6 6-6",
};

function GlyphIcon({ name }: { name: Glyph }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill={name === "play" ? "currentColor" : "none"} stroke="currentColor" strokeWidth={name === "pause" ? 2.8 : 1.85} strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[name]} /></svg>;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
function stamp(seconds: number) {
  const whole = Math.floor(Math.max(0, seconds));
  const hh = Math.floor(whole / 3600), mm = Math.floor(whole / 60) % 60;
  const ss = String(whole % 60).padStart(2, "0");
  return hh ? `${hh}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
}
const speeds = [.5, .75, 1, 1.25, 1.5, 2] as const;

export function MediaPlayerControls({ time, duration, playing, disabled, onSeek, onTogglePlay, videoRef, audio, onAudioChange, hasAudio, fullscreen, onToggleFullscreen, status, guides, onToggleGuides }: {
  time: number; duration: number; playing: boolean; disabled: boolean;
  onSeek: (seconds: number) => void; onTogglePlay: () => void; videoRef: RefObject<HTMLVideoElement | null>;
  audio: Level; onAudioChange: (next: Level) => void; hasAudio: boolean;
  fullscreen: boolean; onToggleFullscreen: () => void; status?: string;
  guides?: boolean; onToggleGuides?: () => void;
}) {
  const [speed, setSpeed] = useState(1);
  const [visible, setVisible] = useState(true);
  const audible = useRef(1);
  const sectionRef = useRef<HTMLElement | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const playingRef = useRef(playing);
  const interactingRef = useRef(false);
  playingRef.current = playing;
  const end = Number.isFinite(duration) ? Math.max(0, duration) : 0, at = clamp(time, 0, end);
  const audioVolume = clamp(audio.volume, 0, 1), silent = audio.muted || audioVolume === 0;
  const percent = Math.round(audioVolume * 100);
  useEffect(() => {
    const media = videoRef.current;
    if (!media) return;
    const update = () => setSpeed(media.playbackRate);
    media.playbackRate = 1;
    update();
    media.addEventListener("ratechange", update);
    return () => media.removeEventListener("ratechange", update);
  }, [videoRef]);

  /* Auto-hide like a normal player: while playing, controls fade out after
     the pointer sits still (or leaves) for a moment, and come back on any
     pointer move, touch, keyboard press or focus. Paused = always shown,
     and never hide mid-drag (scrub/volume) or while keyboard focus is
     inside the bar. Works the same in fullscreen. */
  function scheduleHide(delay = 2600) {
    window.clearTimeout(hideTimer.current);
    if (!playingRef.current) return;
    hideTimer.current = window.setTimeout(() => {
      if (playingRef.current && !interactingRef.current) setVisible(false);
    }, delay);
  }
  function poke() {
    setVisible(true);
    scheduleHide();
  }
  useEffect(() => {
    if (!playing) {
      window.clearTimeout(hideTimer.current);
      setVisible(true);
    } else {
      scheduleHide();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
  useEffect(() => {
    const stage = sectionRef.current?.parentElement;
    if (!stage) return;
    const onMove = () => poke();
    const onLeave = () => scheduleHide(900);
    const onKey = () => poke();
    const onUp = () => {
      if (interactingRef.current) {
        interactingRef.current = false;
        poke();
      }
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerenter", onMove);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("touchstart", onMove, { passive: true });
    const onFocusIn = () => { interactingRef.current = true; setVisible(true); window.clearTimeout(hideTimer.current); };
    const onFocusOut = (e: FocusEvent) => { if (!stage.contains(e.relatedTarget as Node | null)) { interactingRef.current = false; scheduleHide(); } };
    stage.addEventListener("focusin", onFocusIn);
    stage.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onMove);
    window.addEventListener("pointerup", onUp);
    poke();
    return () => {
      window.clearTimeout(hideTimer.current);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerenter", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("touchstart", onMove);
      stage.removeEventListener("focusin", onFocusIn);
      stage.removeEventListener("focusout", onFocusOut);
      stage.removeAttribute("data-player-hidden");
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onMove);
      window.removeEventListener("pointerup", onUp);
      stage.style.cursor = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const stage = sectionRef.current?.parentElement;
    if (!stage) return;
    const hidden = !visible && playing;
    stage.style.cursor = hidden ? "none" : "";
    /* The top filename / Change video bar lives outside this component,
       so mirror the same hidden state on the stage for its CSS. */
    stage.toggleAttribute("data-player-hidden", hidden);
  }, [visible, playing]);

  function changeVolume(value: number) {
    if (value > 0) audible.current = value;
    onAudioChange({ volume: value, muted: false });
  }
  function toggleMute() {
    if (audioVolume > 0) audible.current = audioVolume;
    onAudioChange(silent ? { volume: audioVolume || audible.current, muted: false } : { volume: audioVolume, muted: true });
  }
  const playLabel = playing ? "Pause video" : "Play video";
  const fullscreenLabel = fullscreen ? "Exit fullscreen preview" : "Fullscreen preview";
  return <section ref={sectionRef} className={css.controls} data-fullscreen={fullscreen || undefined} data-visible={visible || undefined} aria-label="Video playback controls"
    onPointerDown={() => { interactingRef.current = true; setVisible(true); window.clearTimeout(hideTimer.current); }}
    onFocus={() => { interactingRef.current = true; setVisible(true); window.clearTimeout(hideTimer.current); }}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) { interactingRef.current = false; scheduleHide(); } }}>
    <div className={css.tools}>
      <div className={css.transport} role="group" aria-label="Playback">
        <button className={css.primary} type="button" aria-label={playLabel} title={playLabel} onClick={onTogglePlay} disabled={disabled || !end}><GlyphIcon name={playing ? "pause" : "play"} /></button>
        <button className={css.nudge} type="button" aria-label="Back 0.1 seconds" title="Back 0.1 seconds" onClick={() => onSeek(clamp(at - .1, 0, end))} disabled={disabled || !end || at <= 0}><GlyphIcon name="back" /></button>
        <button className={css.nudge} type="button" aria-label="Forward 0.1 seconds" title="Forward 0.1 seconds" onClick={() => onSeek(clamp(at + .1, 0, end))} disabled={disabled || !end || at >= end}><GlyphIcon name="forward" /></button>
      </div>
      <div className={css.scrub}>
        <span className={css.time} aria-label={`Elapsed time ${stamp(at)} of ${stamp(end)}`}>
          <span className={css.elapsed}>{stamp(at)}</span>
          <span className={css.timeSep} aria-hidden="true">/</span>
          <span className={css.total}>{stamp(end)}</span>
        </span>
        <input className={css.range} type="range" min={0} max={end} step={.001} value={at}
          disabled={disabled || end === 0} aria-label="Video playhead" aria-valuetext={`${stamp(at)} of ${stamp(end)}`}
          style={{ "--range-progress": `${end ? at / end * 100 : 0}%` } as CSSProperties}
          onChange={e => onSeek(Number(e.currentTarget.value))} />
      </div>
      <div className={css.settings} role="group" aria-label="Playback settings">
        <label className={css.speed} title="Playback speed">
          <select aria-label="Preview speed" value={speed} disabled={disabled} onChange={e => {
            if (videoRef.current) videoRef.current.playbackRate = Number(e.currentTarget.value);
          }}>{speeds.map(rate => <option key={rate} value={rate}>{rate}×</option>)}</select>
          <GlyphIcon name="down" />
        </label>
        <div className={css.volume} role="group" aria-label="Preview audio" data-disabled={!hasAudio || undefined}>
          <button type="button" aria-label={silent ? "Unmute preview" : "Mute preview"} title={hasAudio ? silent ? "Unmute preview" : "Mute preview" : "No source audio"}
            aria-pressed={silent} disabled={disabled || !hasAudio} onClick={toggleMute}><GlyphIcon name={silent || !hasAudio ? "mute" : "volume"} /></button>
          <input className={css.range} type="range" min={0} max={1} step={.05} value={audioVolume} disabled={disabled || !hasAudio}
            aria-label="Preview volume" aria-valuetext={silent ? "Muted" : `${percent} percent`}
            style={{ "--range-progress": `${silent ? 0 : percent}%` } as CSSProperties} onChange={e => changeVolume(Number(e.currentTarget.value))} />
        </div>
        {onToggleGuides && <button className={css.guideToggle} type="button" aria-pressed={!!guides} aria-label="Safe area guides"
          title="Show preview-only placement guides" onClick={onToggleGuides}><GlyphIcon name="guides" /></button>}
        <button className={css.fullscreen} type="button" aria-label={fullscreenLabel} title={fullscreenLabel} onClick={onToggleFullscreen}><GlyphIcon name={fullscreen ? "exit" : "full"} /></button>
      </div>
    </div>
    {status && <small className={css.status}>{status}</small>}
  </section>;
}
