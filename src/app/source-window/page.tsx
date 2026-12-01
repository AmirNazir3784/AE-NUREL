import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { ToolFaq } from "@/components/tools/tool-layout";
import { pageMetadata } from "@/lib/site-metadata";
import { CursorGlow, StudioConsole, TiltCard } from "@/components/source-window/studio";

export const metadata = pageMetadata("Source Window — Free Download for Premiere Pro", "Source Window is AENural's free Premiere Pro extension (v0.6.10) — AI captions, Silence Remover and MKV to MP4 conversion, right inside Premiere Pro. Download the ZIP for Windows.", "/source-window");

/* FAQs supplied by Faisal (Nov 30) — used verbatim via the site-standard accordion. */
const faqs = [
  { q: "How do I generate free offline AI captions in Premiere Pro?", a: "Install AENural Source Window, open it via Window > Extensions > AENural, and click Generate Captions. It uses a local Whisper AI engine on your GPU or CPU to create frame-accurate subtitle tracks directly on your timeline—with zero cloud uploads, subscriptions, or usage limits." },
  { q: "How can I automatically remove silence and dead air in Premiere Pro?", a: "Select your sequence inside the AENural panel, set your decibel threshold (e.g., -32 dB), and click Ripple-Delete Silence. The extension detects pauses in your dialogue track and automatically cuts and closes the gaps across your video and audio clips." },
  { q: "How do I import and convert OBS MKV files into Premiere Pro without re-encoding?", a: "Drop your .mkv recording into AENural's MKV → MP4 tab. It losslessly remuxes the H.264 video and AAC audio streams into an edit-ready .mp4 file in seconds without losing quality or rendering a new video." },
  { q: "Is AENural Source Window completely free, and does it require internet access?", a: "Yes. AENural Source Window is 100% free with no watermarks, accounts, or paywalls. After downloading the installer, all AI transcription, silence detection, and file conversion run offline on your local hardware." },
  { q: "Which versions of Adobe Premiere Pro and Windows are supported?", a: "AENural Source Window works on Windows 10 and Windows 11 and supports Adobe Premiere Pro 14.0 (2020) and all newer Creative Cloud versions." },
  { q: "Why does installation use an INSTALL_ME.bat file, and is it safe?", a: "Adobe CEP extensions must be copied into your system's Adobe extensions folder with PlayerDebugMode enabled. The open INSTALL_ME.bat script automates those two steps in one click so you don't have to edit Windows registry keys manually." },
];

const installSteps = [
  { n: "STEP 01", title: "Extract the ZIP", detail: "Unpack the 249 MB archive to any folder on your Windows machine." },
  { n: "STEP 02", title: "Run INSTALL_ME.bat", detail: "Close Premiere Pro first, then double-click the installer script to register the extension." },
  { n: "STEP 03", title: "Open in Premiere", detail: "Launch Premiere and go to Window > Extensions > AENural." },
];

// Studio design (ported from the aenural-studio-v2 reference), scoped under
// .sw so it never leaks into the rest of the site. The page is THEME-AWARE:
// it follows the visitor's system theme (light/dark) through the site's own
// variables, exactly like the other AENural pages — it is NOT forced dark.
// Accent text colors are theme-aware variables (bright in dark mode, darker
// in light mode) so they stay readable in both themes.
const swStyles = `
.sw { --sw-amber: #f59e0b; --sw-amber-text: #fbbf24; --sw-teal: #14b8a6; --sw-teal-text: #2dd4bf; --sw-teal-bright: #5eead4; --sw-rose: #f43f5e; --sw-rose-text: #fb7185; }
@media (prefers-color-scheme: light) {
  .sw { --sw-amber-text: #b45309; --sw-teal-text: #0f766e; --sw-teal-bright: #0f766e; --sw-rose-text: #be123c; }
  .sw .sw-gradient-text { background: linear-gradient(120deg, #d97706 0%, #ea580c 45%, #0d9488 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent; }
}
.sw .sw-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; }
.sw .sw-studio-bg { position: fixed; inset: 0; z-index: -2; background-image: radial-gradient(circle at 15% 15%, rgba(245,158,11,.07), transparent 40%), radial-gradient(circle at 85% 25%, rgba(20,184,166,.07), transparent 40%), linear-gradient(to right, color-mix(in srgb, var(--foreground) 4%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--foreground) 4%, transparent) 1px, transparent 1px); background-size: 100% 100%, 100% 100%, 56px 56px, 56px 56px; pointer-events: none; }
.sw .sw-cursor-light { position: fixed; width: 600px; height: 600px; border-radius: 50%; pointer-events: none; z-index: -1; background: radial-gradient(circle, rgba(245,158,11,.06) 0%, rgba(20,184,166,.04) 40%, transparent 70%); transform: translate(-50%,-50%); }
.sw .sw-hero { padding: 72px 0 64px; display: grid; grid-template-columns: 1.05fr .95fr; gap: 48px; align-items: center; }
.sw .sw-badge-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border-radius: 999px; background: var(--surface); border: 1px solid var(--border); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-bottom: 24px; }
.sw .sw-pulse-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--sw-teal); box-shadow: 0 0 12px var(--sw-teal); animation: sw-pulse 2s infinite; }
@keyframes sw-pulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .4; transform: scale(.85); } }
.sw .sw-hero h1 { font-size: clamp(42px, 5.2vw, 66px); font-weight: 800; letter-spacing: -.035em; line-height: 1.04; margin: 0 0 20px; color: var(--foreground); }
.sw .sw-gradient-text { background: linear-gradient(120deg, #fbbf24 0%, #f59e0b 45%, #2dd4bf 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent; }
.sw .sw-hero p.sw-lead { font-size: 17px; color: var(--muted); max-width: 490px; margin: 0 0 32px; line-height: 1.6; }
.sw .sw-hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-bottom: 24px; }
.sw .sw-spec-line { display: flex; gap: 20px; font-size: 12px; color: var(--muted); flex-wrap: wrap; }
.sw .sw-beam-btn { position: relative; display: inline-flex; align-items: center; gap: 10px; padding: 12px 24px; border-radius: 999px; background: #111318; color: #fff; font-weight: 600; font-size: 14px; text-decoration: none; border: none; cursor: pointer; overflow: hidden; z-index: 1; transition: transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s ease; }
.sw .sw-beam-btn::before { content: ''; position: absolute; width: 220%; aspect-ratio: 1; left: 50%; top: 50%; background: conic-gradient(transparent 20%, #f59e0b 45%, #14b8a6 55%, transparent 80%); z-index: -2; animation: sw-spin-beam 3.5s linear infinite; }
.sw .sw-beam-btn::after { content: ''; position: absolute; inset: 1.5px; background: #0e1015; border-radius: 999px; z-index: -1; transition: background .2s; }
.sw .sw-beam-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px -8px rgba(245,158,11,.35), 0 12px 30px -8px rgba(20,184,166,.25); }
.sw .sw-beam-btn:hover::after { background: #151922; }
@keyframes sw-spin-beam { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
.sw .sw-ghost-btn { padding: 12px 22px; border-radius: 999px; background: color-mix(in srgb, var(--foreground) 5%, transparent); border: 1px solid var(--border); color: var(--foreground); font-size: 14px; font-weight: 500; text-decoration: none; transition: all .2s; }
.sw .sw-ghost-btn:hover { background: color-mix(in srgb, var(--foreground) 9%, transparent); border-color: var(--border-strong); }
.sw .sw-video-stage-wrap { perspective: 1200px; }
.sw .sw-video-stage { position: relative; border-radius: 24px; background: linear-gradient(145deg, var(--surface-soft), var(--surface)); border: 1px solid var(--border-strong); box-shadow: 0 24px 60px rgba(0,0,0,.18), inset 0 1px 0 color-mix(in srgb, var(--foreground) 8%, transparent); overflow: hidden; transform-style: preserve-3d; transition: transform .2s cubic-bezier(.22,1,.36,1), border-color .3s; }
.sw .sw-video-stage:hover { border-color: rgba(245,158,11,.45); }
.sw .sw-studio-section { padding: 64px 0 96px; }
.sw .sw-section-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; margin-bottom: 36px; flex-wrap: wrap; }
.sw .sw-section-header h2 { font-size: clamp(32px, 4vw, 48px); font-weight: 800; letter-spacing: -.03em; line-height: 1.1; margin: 6px 0 0; color: var(--foreground); }
.sw .sw-section-header p { color: var(--muted); max-width: 420px; font-size: 15px; margin: 0; }
.sw .sw-nle-console { background: var(--surface); border: 1px solid var(--border-strong); border-radius: 24px; box-shadow: 0 24px 60px rgba(0,0,0,.16), inset 0 1px 0 color-mix(in srgb, var(--foreground) 8%, transparent); overflow: hidden; }
.sw .sw-nle-topbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px; padding: 14px 22px; background: var(--surface-soft); border-bottom: 1px solid var(--border); }
.sw .sw-window-controls { display: flex; align-items: center; gap: 14px; }
.sw .sw-dots { display: flex; gap: 7px; }
.sw .sw-dots span { width: 10px; height: 10px; border-radius: 50%; }
.sw .sw-module-switcher { display: flex; background: var(--background); padding: 4px; border-radius: 12px; border: 1px solid var(--border); gap: 4px; }
.sw .sw-mod-tab { background: transparent; border: none; color: var(--muted); font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 12px; font-weight: 600; padding: 8px 16px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all .25s cubic-bezier(.22,1,.36,1); }
.sw .sw-mod-tab:hover { color: var(--foreground); }
.sw .sw-mod-tab.active[data-mod="captions"] { background: rgba(245,158,11,.16); color: var(--sw-amber-text); box-shadow: inset 0 0 0 1px rgba(245,158,11,.4); }
.sw .sw-mod-tab.active[data-mod="silence"] { background: rgba(244,63,94,.16); color: var(--sw-rose-text); box-shadow: inset 0 0 0 1px rgba(244,63,94,.4); }
.sw .sw-mod-tab.active[data-mod="remux"] { background: rgba(20,184,166,.16); color: var(--sw-teal-text); box-shadow: inset 0 0 0 1px rgba(20,184,166,.4); }
.sw .sw-timecode-readout { display: flex; align-items: center; gap: 12px; }
.sw .sw-tc-box { background: #07080a; border: 1px solid rgba(245,158,11,.35); color: #fbbf24; padding: 6px 12px; border-radius: 8px; font-size: 13px; font-weight: 700; letter-spacing: .08em; }
.sw .sw-nle-stage { display: grid; grid-template-columns: 360px 1fr; min-height: 410px; }
.sw .sw-nle-inspector { padding: 32px 28px; background: var(--surface-soft); border-right: 1px solid var(--border); display: flex; flex-direction: column; justify-content: space-between; }
.sw .sw-inspector-tag { display: inline-flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 700; letter-spacing: .06em; padding: 5px 10px; border-radius: 6px; margin-bottom: 16px; }
.sw .sw-inspector-title { font-size: 26px; font-weight: 700; letter-spacing: -.02em; margin: 0 0 12px; line-height: 1.2; color: var(--foreground); }
.sw .sw-inspector-desc { font-size: 14px; color: var(--muted); line-height: 1.6; margin: 0 0 24px; }
.sw .sw-telemetry-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 24px; }
.sw .sw-tele-item { background: var(--surface); border: 1px solid var(--border); padding: 10px 12px; border-radius: 10px; }
.sw .sw-tele-item span:first-child { display: block; font-size: 10px; color: var(--muted); margin-bottom: 2px; }
.sw .sw-tele-item span:last-child { font-size: 13px; font-weight: 600; color: var(--foreground); }
.sw .sw-action-trigger { width: 100%; padding: 13px 18px; border-radius: 12px; font-weight: 600; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all .25s cubic-bezier(.22,1,.36,1); border: 1px solid transparent; }
.sw .sw-trigger-amber { background: rgba(245,158,11,.14); border-color: rgba(245,158,11,.45); color: var(--sw-amber-text); }
.sw .sw-trigger-amber:hover { background: #f59e0b; color: #090a0d; box-shadow: 0 10px 25px rgba(245,158,11,.35); }
.sw .sw-trigger-rose { background: rgba(244,63,94,.14); border-color: rgba(244,63,94,.45); color: var(--sw-rose-text); }
.sw .sw-trigger-rose:hover { background: #f43f5e; color: #fff; box-shadow: 0 10px 25px rgba(244,63,94,.35); }
.sw .sw-trigger-teal { background: rgba(20,184,166,.14); border-color: rgba(20,184,166,.45); color: var(--sw-teal-text); }
.sw .sw-trigger-teal:hover { background: #14b8a6; color: #07090b; box-shadow: 0 10px 25px rgba(20,184,166,.35); }
.sw .sw-nle-canvas { position: relative; padding: 28px 32px; background: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--foreground) 2%, transparent), transparent 70%), var(--background); display: flex; flex-direction: column; justify-content: center; overflow: hidden; }
.sw .sw-ruler-bar { display: flex; justify-content: space-between; padding-bottom: 10px; margin-bottom: 20px; border-bottom: 1px solid var(--border); font-size: 11px; color: var(--muted); position: relative; }
.sw .sw-playhead-line { position: absolute; top: 0; bottom: -320px; width: 1.5px; background: #f59e0b; box-shadow: 0 0 12px #f59e0b; left: 24%; transition: left .6s cubic-bezier(.22,1,.36,1); pointer-events: none; z-index: 10; }
.sw .sw-playhead-line::before { content: ''; position: absolute; top: -2px; left: -5px; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #f59e0b; }
.sw .sw-mod-view { display: none; animation: sw-view-fade .45s cubic-bezier(.16,1,.3,1) forwards; }
.sw .sw-mod-view.active { display: block; }
@keyframes sw-view-fade { from { opacity: 0; transform: translateY(12px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
.sw .sw-caption-stream { display: flex; flex-direction: column; gap: 14px; }
.sw .sw-cap-clip { background: var(--surface); border: 1px solid var(--border); border-left: 3px solid #f59e0b; border-radius: 12px; padding: 16px 20px; transition: all .35s cubic-bezier(.22,1,.36,1); }
.sw .sw-cap-clip.highlight { background: rgba(245,158,11,.09); border-color: rgba(245,158,11,.45); transform: translateX(6px); }
.sw .sw-cap-meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--sw-amber-text); margin-bottom: 6px; }
.sw .sw-cap-text { font-size: 15px; font-weight: 500; color: var(--foreground); }
.sw .sw-live-wave { display: flex; align-items: center; gap: 4px; height: 36px; margin-top: 18px; padding: 0 12px; background: var(--surface); border-radius: 10px; border: 1px solid var(--border); }
.sw .sw-wave-bar { flex: 1; height: 22px; background: linear-gradient(to top, #f59e0b, #14b8a6); border-radius: 4px; animation: sw-wave-bounce 1.1s ease-in-out infinite; }
@keyframes sw-wave-bounce { 0%,100% { transform: scaleY(.25); opacity: .5; } 50% { transform: scaleY(1); opacity: 1; } }
.sw .sw-timeline-track-box { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 24px 20px; }
.sw .sw-track-header { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); margin-bottom: 16px; }
.sw .sw-clip-lane { display: flex; align-items: center; height: 76px; background: var(--background); border: 1px solid var(--border); border-radius: 12px; padding: 8px; overflow: hidden; }
.sw .sw-vox-clip { flex: 1; min-width: 90px; height: 100%; background: linear-gradient(180deg, rgba(20,184,166,.22) 0%, rgba(20,184,166,.08) 100%); border: 1px solid rgba(20,184,166,.5); border-radius: 8px; padding: 8px 12px; display: flex; flex-direction: column; justify-content: space-between; transition: all .65s cubic-bezier(.34,1.56,.64,1); }
.sw .sw-vox-clip span { font-size: 11px; font-weight: 700; color: var(--sw-teal-text); }
.sw .sw-mini-bars { display: flex; align-items: flex-end; gap: 2px; height: 22px; }
.sw .sw-mini-bars i { display: block; width: 3px; background: var(--sw-teal); border-radius: 2px; }
.sw .sw-dead-air { flex: 0 0 92px; height: 100%; margin: 0 6px; background: repeating-linear-gradient(-45deg, rgba(244,63,94,.14), rgba(244,63,94,.14) 6px, rgba(244,63,94,.05) 6px, rgba(244,63,94,.05) 12px); border: 1px dashed rgba(244,63,94,.55); border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; white-space: nowrap; transition: flex-basis .65s cubic-bezier(.34,1.56,.64,1), margin .65s cubic-bezier(.34,1.56,.64,1), opacity .4s ease, border-width .4s ease; }
.sw .sw-dead-air strong { font-size: 10px; color: var(--sw-rose-text); }
.sw .sw-dead-air small { font-size: 10px; color: var(--sw-rose-text); opacity: .75; }
.sw .sw-dead-air.collapsed { flex-basis: 0px !important; margin-left: 2px !important; margin-right: 2px !important; opacity: 0; border-width: 0; }
.sw .sw-remux-pipeline { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px; padding: 20px 0; }
.sw .sw-file-node { background: var(--surface); border: 1px solid var(--border-strong); border-radius: 16px; padding: 22px; transition: all .4s ease; }
.sw .sw-file-node.target-ready { border-color: rgba(20,184,166,.65); background: rgba(20,184,166,.08); box-shadow: 0 0 35px rgba(20,184,166,.18); }
.sw .sw-pipe-conduit { width: 110px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.sw .sw-pipe-track { width: 100%; height: 6px; background: var(--surface-soft); border-radius: 999px; overflow: hidden; position: relative; }
.sw .sw-pipe-beam { position: absolute; top: 0; bottom: 0; left: -40%; width: 40%; background: linear-gradient(90deg, #f59e0b, #14b8a6); border-radius: 999px; transition: left .75s cubic-bezier(.22,1,.36,1); }
.sw .sw-pipe-beam.firing { left: 100%; }
.sw .sw-install-section { padding: 40px 0 96px; }
.sw .sw-install-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 32px; }
.sw .sw-step-card { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 26px; position: relative; transition: transform .3s ease, border-color .3s ease; }
.sw .sw-step-card:hover { transform: translateY(-4px); border-color: var(--border-strong); }
.sw .sw-step-num { font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; display: inline-block; margin-bottom: 14px; }
.sw .sw-step-card h3 { font-size: 18px; margin: 0 0 8px; color: var(--foreground); }
.sw .sw-step-card p { font-size: 14px; color: var(--muted); margin: 0; }
@keyframes sw-fade-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 920px) {
  .sw .sw-hero { grid-template-columns: 1fr; padding-top: 48px; }
  .sw .sw-nle-stage { grid-template-columns: 1fr; }
  .sw .sw-nle-inspector { border-right: none; border-bottom: 1px solid var(--border); }
  .sw .sw-install-grid { grid-template-columns: 1fr; }
  .sw .sw-remux-pipeline { grid-template-columns: 1fr; }
  .sw .sw-pipe-conduit { width: 100%; }
}
@media (prefers-reduced-motion: reduce) {
  .sw .sw-beam-btn::before, .sw .sw-pulse-dot, .sw .sw-wave-bar { animation: none !important; }
}
`;

export default function SourceWindowPage() {
  return (
    <HomeVideoProvider>
      <main id="main-content" className="aen-product-page sw-anim sw">
        <style>{swStyles}</style>
        <CursorGlow />
        <section>
          <div className="aen-wrap">
            <div className="sw-hero">
              <div>
                <p className="m-0" style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) both" }}>
                  <span className="sw-badge-pill sw-mono">
                    <span className="sw-pulse-dot" />
                    <span>Premiere Pro 14.0+ • 100% Local AI</span>
                  </span>
                </p>
                <h1 style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .08s both" }}>
                  AENural
                  <br />
                  <span className="sw-gradient-text">Source Window</span>
                </h1>
                <p className="sw-lead" style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .16s both" }}>
                  Rough-cut prep, at studio speed. Transcribe dialogue with on-device Whisper AI, ripple-delete dead air, and remux OBS MKV files — directly inside Premiere Pro.
                </p>
                <p className="m-0 sw-hero-actions" style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .24s both" }}>
                  <a href="/api/download/source-window" className="sw-beam-btn">
                    <span>Download for Windows</span>
                    <span className="sw-mono" style={{ fontSize: 11, color: "#fbbf24" }}>v0.6.10 • 249 MB</span>
                  </a>
                  <a href="#engine" className="sw-ghost-btn">Test Live Console ↓</a>
                </p>
                <p className="m-0 sw-spec-line sw-mono" style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .32s both" }}>
                  <span>✓ Zero Cloud Uploads</span>
                  <span>✓ Free Forever</span>
                  <span>✓ Free account required</span>
                </p>
              </div>
              <TiltCard>
                <HomeVideo hero src="/videos/source-window-feature.mp4" poster="/videos/source-window-feature-poster.jpg" label="Source Window features" />
              </TiltCard>
            </div>
          </div>
        </section>

        <section id="engine" className="sw-studio-section">
          <div className="aen-wrap">
            <div className="sw-section-header">
              <div>
                <span className="sw-mono" style={{ fontSize: 12, color: "var(--sw-teal-text)", letterSpacing: ".1em" }}>01 // UNIFIED WORKSPACE</span>
                <h2>
                  One panel. <span className="sw-gradient-text">Three engines.</span>
                </h2>
              </div>
              <p>Switch between modules inside the interactive Premiere console below and trigger each automation live.</p>
            </div>
            <StudioConsole />
          </div>
        </section>

        <section id="deploy" className="sw-install-section">
          <div className="aen-wrap">
            <div className="sw-section-header">
              <div>
                <span className="sw-mono" style={{ fontSize: 12, color: "var(--sw-amber-text)", letterSpacing: ".1em" }}>02 // ZERO-FRICTION DEPLOY</span>
                <h2>Up and running in 60 seconds.</h2>
              </div>
            </div>
            <div className="sw-install-grid">
              {installSteps.map((s, i) => (
                <div key={s.n} className="sw-step-card">
                  <span
                    className="sw-step-num sw-mono"
                    style={
                      i === 0
                        ? { background: "rgba(245,158,11,.15)", color: "var(--sw-amber-text)" }
                        : i === 1
                          ? { background: "rgba(20,184,166,.15)", color: "var(--sw-teal-text)" }
                          : { background: "color-mix(in srgb, var(--foreground) 8%, transparent)", color: "var(--foreground)" }
                    }
                  >
                    {s.n}
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <div className="aen-wrap">
            <div style={{ marginBottom: 28 }}>
              <span className="sw-mono" style={{ fontSize: 12, color: "var(--muted)", letterSpacing: ".1em" }}>03 // SYSTEM SPECS</span>
            </div>
            <div className="aen-tool-page" style={{ paddingBottom: 96 }}>
              <ToolFaq href="/source-window" items={faqs} />
            </div>
          </div>
        </section>
      </main>
    </HomeVideoProvider>
  );
}
