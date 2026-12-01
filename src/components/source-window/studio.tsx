"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";

/* Ambient studio background + cursor-following glow (from the studio design). */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <>
      <div className="sw-studio-bg" aria-hidden="true" />
      <div ref={ref} className="sw-cursor-light" aria-hidden="true" />
    </>
  );
}

/* 3D tilt wrapper for the video stage (mouse tilt, resets on leave). */
export function TiltCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "rotateY(0deg) rotateX(0deg)";
  };
  return (
    <div className="sw-video-stage-wrap">
      <div ref={ref} className="sw-video-stage" onMouseMove={onMove} onMouseLeave={onLeave}>
        {children}
      </div>
    </div>
  );
}

type Mod = "captions" | "silence" | "remux";

const PLAYHEAD: Record<Mod, string> = { captions: "24%", silence: "56%", remux: "82%" };

const SAMPLE_LINES = [
  { tc: "[00:09:14 → 00:12:08] • TRACK V2", text: '"Auto-synced directly to your active sequence."' },
  { tc: "[00:12:15 → 00:15:22] • TRACK V2", text: '"Export SRT or style native Premiere graphics."' },
];

type CapClip = { tc: string; meta: string; text: string; highlight?: boolean };

const INITIAL_CLIPS: CapClip[] = [
  {
    tc: "[00:02:04 → 00:05:12] • TRACK V2",
    meta: "99.6% CONFIDENCE",
    text: '"The quick brown fox jumps over the lazy dog."',
  },
  {
    tc: "[00:05:18 → 00:09:02] • TRACK V2",
    meta: "ON-DEVICE GPU",
    text: '"Captions generated locally — zero upload lag."',
  },
];

/* Unified NLE console: one Premiere-like panel, three switchable engines,
   each with a live interactive demo (caption pulse, ripple-delete, remux beam). */
export function StudioConsole() {
  const [mod, setMod] = useState<Mod>("captions");
  const [isCut, setIsCut] = useState(false);
  const [clips, setClips] = useState<CapClip[]>(INITIAL_CLIPS);
  const [remuxRunning, setRemuxRunning] = useState(false);
  const [remuxDone, setRemuxDone] = useState(false);
  const [timecode, setTimecode] = useState("00:00:14:08");
  const capStep = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? window.scrollY / max : 0;
      const total = Math.floor(pct * 1800);
      const frames = String(total % 24).padStart(2, "0");
      const secs = String(Math.floor(total / 24) % 60).padStart(2, "0");
      const mins = String(Math.floor(total / 1440)).padStart(2, "0");
      setTimecode(`00:${mins}:${secs}:${frames}`);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const runCaptionPulse = () => {
    const item = SAMPLE_LINES[capStep.current % SAMPLE_LINES.length];
    capStep.current += 1;
    const clip: CapClip = { tc: item.tc, meta: "JUST GENERATED", text: item.text, highlight: true };
    setClips((prev) => {
      const next = [...prev, clip];
      return next.length > 3 ? next.slice(next.length - 3) : next;
    });
    window.setTimeout(() => {
      setClips((prev) => prev.map((c) => (c === clip ? { ...c, highlight: false } : c)));
    }, 700);
  };

  const toggleRippleCut = () => setIsCut((v) => !v);

  const runRemuxBeam = () => {
    if (remuxRunning) return;
    setRemuxRunning(true);
    setRemuxDone(false);
    window.setTimeout(() => {
      setRemuxRunning(false);
      setRemuxDone(true);
    }, 700);
  };

  return (
    <div className="sw-nle-console">
      <div className="sw-nle-topbar">
        <div className="sw-window-controls">
          <div className="sw-dots">
            <span style={{ background: "#ef4444" }} />
            <span style={{ background: "#f59e0b" }} />
            <span style={{ background: "#14b8a6" }} />
          </div>
          <span className="sw-mono" style={{ fontSize: 12, color: "var(--muted)" }}>
            AENural_Source_Window.cep
          </span>
        </div>
        <div className="sw-module-switcher" role="tablist">
          <button className={`sw-mod-tab${mod === "captions" ? " active" : ""}`} data-mod="captions" onClick={() => setMod("captions")}>
            <span>01</span> AI Captions
          </button>
          <button className={`sw-mod-tab${mod === "silence" ? " active" : ""}`} data-mod="silence" onClick={() => setMod("silence")}>
            <span>02</span> Silence Remover
          </button>
          <button className={`sw-mod-tab${mod === "remux" ? " active" : ""}`} data-mod="remux" onClick={() => setMod("remux")}>
            <span>03</span> MKV → MP4
          </button>
        </div>
        <div className="sw-timecode-readout sw-mono">
          <div className="sw-tc-box">{timecode}</div>
        </div>
      </div>

      <div className="sw-nle-stage">
        <div className="sw-nle-inspector">
          {mod === "captions" && (
            <div>
              <span className="sw-inspector-tag sw-mono" style={{ background: "rgba(245,158,11,.14)", color: "var(--sw-amber-text)" }}>
                TRACK V2 // WHISPER AI
              </span>
              <h3 className="sw-inspector-title">Offline Whisper Transcription</h3>
              <p className="sw-inspector-desc">
                Generates frame-accurate caption blocks directly on your timeline in dozens of languages — zero cloud uploads or API fees.
              </p>
              <div className="sw-telemetry-grid sw-mono">
                <div className="sw-tele-item">
                  <span>ENGINE</span>
                  <span>Whisper Local</span>
                </div>
                <div className="sw-tele-item">
                  <span>PRIVACY</span>
                  <span style={{ color: "var(--sw-teal-text)" }}>0 MB Upload</span>
                </div>
              </div>
              <button className="sw-action-trigger sw-trigger-amber" onClick={runCaptionPulse}>
                <span>✦ Generate Live Caption Clip</span>
              </button>
            </div>
          )}
          {mod === "silence" && (
            <div>
              <span className="sw-inspector-tag sw-mono" style={{ background: "rgba(244,63,94,.14)", color: "var(--sw-rose-text)" }}>
                TRACK A1 // AUTO-TRIM
              </span>
              <h3 className="sw-inspector-title">One-Click Dead Air Ripple Cut</h3>
              <p className="sw-inspector-desc">
                Scans dialogue waveforms below your decibel threshold and ripple-deletes silent pauses automatically.
              </p>
              <div className="sw-telemetry-grid sw-mono">
                <div className="sw-tele-item">
                  <span>THRESHOLD</span>
                  <span>-32.0 dB</span>
                </div>
                <div className="sw-tele-item">
                  <span>MODE</span>
                  <span style={{ color: "var(--sw-rose-text)" }}>Ripple Delete</span>
                </div>
              </div>
              <button className="sw-action-trigger sw-trigger-rose" onClick={toggleRippleCut}>
                <span>{isCut ? "↺ Restore Original Clips" : "✂ Ripple-Delete Dead Air"}</span>
              </button>
            </div>
          )}
          {mod === "remux" && (
            <div>
              <span className="sw-inspector-tag sw-mono" style={{ background: "rgba(20,184,166,.14)", color: "var(--sw-teal-text)" }}>
                MEDIA IO // STREAM COPY
              </span>
              <h3 className="sw-inspector-title">Lossless OBS MKV → MP4</h3>
              <p className="sw-inspector-desc">
                Re-wraps stubborn MKV recordings into Premiere-ready H.264 / AAC MP4 containers in under a second without re-encoding.
              </p>
              <div className="sw-telemetry-grid sw-mono">
                <div className="sw-tele-item">
                  <span>QUALITY LOSS</span>
                  <span style={{ color: "var(--sw-teal-text)" }}>0% (Remux)</span>
                </div>
                <div className="sw-tele-item">
                  <span>SPEED</span>
                  <span>~0.8 Seconds</span>
                </div>
              </div>
              <button className="sw-action-trigger sw-trigger-teal" onClick={runRemuxBeam}>
                <span>⚡ Execute Stream Remux</span>
              </button>
            </div>
          )}
        </div>

        <div className="sw-nle-canvas">
          <div className="sw-ruler-bar sw-mono">
            <span>00:00:00</span>
            <span>00:00:05</span>
            <span>00:00:10</span>
            <span>00:00:15</span>
            <span>00:00:20</span>
            <div className="sw-playhead-line" style={{ left: PLAYHEAD[mod] }} />
          </div>

          {mod === "captions" && (
            <div className="sw-mod-view active">
              <div className="sw-caption-stream">
                {clips.map((c, i) => (
                  <div key={`${c.tc}-${i}`} className={`sw-cap-clip${c.highlight ? " highlight" : ""}`}>
                    <div className="sw-cap-meta sw-mono">
                      <span>{c.tc}</span>
                      <span style={c.meta === "ON-DEVICE GPU" || c.meta === "JUST GENERATED" ? { color: "var(--sw-teal-text)" } : undefined}>
                        {c.meta}
                      </span>
                    </div>
                    <div className="sw-cap-text">{c.text}</div>
                  </div>
                ))}
              </div>
              <div className="sw-live-wave" aria-hidden="true">
                {Array.from({ length: 36 }, (_, i) => (
                  <div key={i} className="sw-wave-bar" style={{ animationDelay: `${(i * 0.06).toFixed(2)}s` }} />
                ))}
              </div>
            </div>
          )}

          {mod === "silence" && (
            <div className="sw-mod-view active">
              <div className="sw-timeline-track-box">
                <div className="sw-track-header sw-mono">
                  <span>DIALOGUE TRACK A1 // WAVEFORM</span>
                  <span
                    id="silence-counter"
                    style={{ color: isCut ? "var(--sw-teal-text)" : "var(--sw-rose-text)" }}
                  >
                    {isCut ? "✓ 3.4s DEAD AIR REMOVED" : "2 PAUSES DETECTED (3.4s)"}
                  </span>
                </div>
                <div className="sw-clip-lane">
                  <div className="sw-vox-clip">
                    <span className="sw-mono">VOX_01</span>
                    <div className="sw-mini-bars">
                      <i style={{ height: "60%" }} />
                      <i style={{ height: "95%" }} />
                      <i style={{ height: "45%" }} />
                      <i style={{ height: "85%" }} />
                      <i style={{ height: "70%" }} />
                      <i style={{ height: "40%" }} />
                    </div>
                  </div>
                  <div className={`sw-dead-air sw-mono${isCut ? " collapsed" : ""}`}>
                    <strong>CUT</strong>
                    <small>1.5s</small>
                  </div>
                  <div className="sw-vox-clip">
                    <span className="sw-mono">VOX_02</span>
                    <div className="sw-mini-bars">
                      <i style={{ height: "50%" }} />
                      <i style={{ height: "100%" }} />
                      <i style={{ height: "80%" }} />
                      <i style={{ height: "60%" }} />
                      <i style={{ height: "90%" }} />
                      <i style={{ height: "55%" }} />
                    </div>
                  </div>
                  <div className={`sw-dead-air sw-mono${isCut ? " collapsed" : ""}`}>
                    <strong>CUT</strong>
                    <small>1.9s</small>
                  </div>
                  <div className="sw-vox-clip">
                    <span className="sw-mono">VOX_03</span>
                    <div className="sw-mini-bars">
                      <i style={{ height: "75%" }} />
                      <i style={{ height: "90%" }} />
                      <i style={{ height: "50%" }} />
                      <i style={{ height: "85%" }} />
                      <i style={{ height: "65%" }} />
                      <i style={{ height: "45%" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mod === "remux" && (
            <div className="sw-mod-view active">
              <div className="sw-remux-pipeline">
                <div className="sw-file-node">
                  <span className="sw-mono" style={{ fontSize: 10, color: "var(--sw-amber-text)" }}>
                    RAW OBS RECORDING
                  </span>
                  <div className="sw-mono" style={{ fontSize: 16, fontWeight: 700, margin: "6px 0" }}>
                    OBS_Stream_04.mkv
                  </div>
                  <div className="sw-mono" style={{ fontSize: 12, color: "var(--muted)" }}>
                    4.8 GB • Matroska Container
                  </div>
                </div>
                <div className="sw-pipe-conduit">
                  <div className="sw-pipe-track">
                    <div className={`sw-pipe-beam${remuxRunning ? " firing" : ""}`} />
                  </div>
                  <span className="sw-mono" style={{ fontSize: 10, color: "var(--muted)" }}>
                    STREAM COPY
                  </span>
                </div>
                <div
                  className="sw-file-node target-ready"
                  style={{ transform: remuxRunning ? "scale(1.03)" : "scale(1)" }}
                >
                  <span className="sw-mono" style={{ fontSize: 10, color: "var(--sw-teal-text)" }}>
                    PREMIERE NATIVE
                  </span>
                  <div className="sw-mono" style={{ fontSize: 16, fontWeight: 700, margin: "6px 0" }}>
                    OBS_Stream_04.mp4
                  </div>
                  <div className="sw-mono" style={{ fontSize: 12, color: "var(--sw-teal-bright)" }}>
                    {remuxRunning ? "⚡ Remuxing stream..." : remuxDone ? "✓ Ready in 0.7s (0% CPU)" : "✓ Ready in 0.8s"}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
