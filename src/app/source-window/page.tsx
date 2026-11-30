import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { Icon } from "@/components/ui/icon";
import { ToolFaq } from "@/components/tools/tool-layout";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata("Source Window — Free Download for Premiere Pro", "Source Window is AENural's free Premiere Pro extension (v0.6.10) — AI captions, Silence Remover and MKV to MP4 conversion, right inside Premiere Pro. Download the ZIP for Windows.", "/source-window");

const faqs = [
  { q: "Does it require internet access?", a: "No, 100% on-device AI. Your footage never leaves your computer." },
  { q: "Which Premiere versions are supported?", a: "Adobe Premiere Pro 14.0 or later on Windows 10 & 11." },
  { q: "Is this really free?", a: "Yes, free to use with full core features. No subscription required." },
  { q: "Why run a .bat file?", a: "It simply registers the extension files in Premiere's CEP directory safely." },
];

// Dense waveform bars (96) — deterministic pattern so server and client match.
const waveHeights = Array.from({ length: 96 }, (_, i) =>
  Math.round(9 + 24 * Math.abs(Math.sin(i * 0.9)) * Math.abs(Math.sin(i * 0.35 + 1.2)))
);

const installSteps = [
  { n: "1", action: "Download the ZIP", detail: "Extract archive to any folder" },
  { n: "2", action: "Run INSTALL_ME.bat", detail: "Double-click script to register Premiere extension" },
  { n: "3", action: "Open Premiere Pro", detail: "Navigate to Window > Extensions > AENural Source Window" },
];

// Page-scoped animations (professional, subtle, motion-safe).
const swStyles = `
@keyframes sw-fade-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
@keyframes sw-wave { 0%, 100% { transform: scaleY(0.45); } 50% { transform: scaleY(1); } }
@keyframes sw-slide-arrow { 0%, 100% { transform: translateX(0); opacity: .55; } 50% { transform: translateX(7px); opacity: 1; } }
@keyframes sw-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
@keyframes sw-ring { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--action) 45%, transparent); } 100% { box-shadow: 0 0 0 9px transparent; } }
@keyframes sw-ring-green { 0% { box-shadow: 0 0 0 0 rgba(74,222,128,.5); } 100% { box-shadow: 0 0 0 7px rgba(74,222,128,0); } }
.sw-card { transition: transform .35s cubic-bezier(.22,1,.36,1), box-shadow .35s cubic-bezier(.22,1,.36,1); }
.sw-card:hover { transform: translateY(-4px); box-shadow: 0 14px 34px rgba(0,0,0,.14); }
/* Force this landing page to the dark look of the design, even when the
   visitor's system is in light mode (the site theme follows
   prefers-color-scheme). Overrides the theme variables for this page only. */
.sw-dark { color-scheme: dark; background-color: #0f1716; --background: #0f1716; --page-surface: #121d1a; --surface: #172422; --surface-soft: #213330; --surface-elevated: #172422; --foreground: #f1f7f4; --muted: #b1c0bb; --placeholder: #9fafa8; --border: #405650; --border-strong: #405650; --control-border: #6e8b83; --orange-ink: #f4ab66; --orange-soft: #382a1c; --accent: #80d2c0; --footer: #121d1a; }
@media (prefers-reduced-motion: reduce) {
  .sw-anim, .sw-anim * { animation: none !important; }
  .sw-card { transition: none; }
}
`;

export default function SourceWindowPage() {
  return (
    <HomeVideoProvider>
      <main id="main-content" className="aen-product-page sw-anim sw-dark">
        <style>{swStyles}</style>
        <section className="aen-hero">
          <div className="aen-wrap">
            <div className="grid items-center gap-10 lg:grid-cols-2" style={{ textAlign: "left" }}>
              <div className="flex flex-col gap-5">
                <p className="m-0" style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) both" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 13px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, letterSpacing: ".04em", color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>✦ NOW AVAILABLE FOR WINDOWS — v0.6.10</span>
                </p>
                <h1 className="m-0" style={{ animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .08s both" }}>AENural<br /><span>Source Window</span></h1>
                <p className="m-0" style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.6, animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .16s both" }}>A free Premiere Pro extension — AI captions, Silence Remover and MKV to MP4 conversion, right inside Premiere Pro.</p>
                <p className="m-0" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .24s both" }}>
                  <a href="/api/download/source-window" className="aen-btn aen-btn-primary">Download Free — v0.6.10</a>
                  <span style={{ color: "var(--muted)", fontSize: 15 }}>249 MB</span>
                </p>
                <p className="m-0" style={{ color: "var(--muted)", fontSize: 13.5, animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .32s both" }}>Run installer • Free account required</p>
                <p className="m-0" style={{ display: "flex", gap: 8, flexWrap: "wrap", animation: "sw-fade-up .7s cubic-bezier(.22,1,.36,1) .4s both" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "var(--foreground)", background: "var(--surface)", border: "1px solid var(--border)" }}><Icon name="shield" size={13} />100% Offline AI</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "var(--foreground)", background: "var(--surface)", border: "1px solid var(--border)" }}><Icon name="check" size={13} />Zero Cloud Uploads</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "var(--foreground)", background: "var(--surface)", border: "1px solid var(--border)" }}><Icon name="video" size={13} />Premiere 14.0+</span>
                </p>
              </div>
              <div style={{ animation: "sw-fade-up .8s cubic-bezier(.22,1,.36,1) .2s both" }}>
                <HomeVideo hero src="/videos/source-window-feature.mp4" poster="/videos/source-window-feature-poster.jpg" label="Source Window features" />
              </div>
            </div>
          </div>
        </section>
        <section className="aen-band aen-alt">
          <div className="aen-wrap flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <h2 className="m-0" style={{ fontSize: 32, lineHeight: 1.2, letterSpacing: "-.02em" }}>What it does</h2>
              <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>AI captions, silence removal and format conversion — three tools in one Premiere Pro panel.</p>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <article className="sw-card flex flex-col gap-4 lg:row-span-2" style={{ background: "var(--surface)", border: "1px solid color-mix(in srgb, var(--action) 45%, transparent)", borderRadius: 16, padding: 24, boxShadow: "0 0 0 1px color-mix(in srgb, var(--action) 18%, transparent), 0 0 44px color-mix(in srgb, var(--action) 14%, transparent)" }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 11, background: "color-mix(in srgb, var(--action) 12%, transparent)", color: "var(--action)", flex: "none" }}><Icon name="subtitle" size={22} /></span>
                  <h3 className="m-0" style={{ fontSize: 16.5, fontWeight: 650, lineHeight: 1.35 }}>AI Captions</h3>
                  <span style={{ marginLeft: "auto", flex: "none", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>100% Offline</span>
                </div>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>Transcribe dialogue into timeline captions using private, on-device AI in dozens of languages.</p>
                <div style={{ background: "var(--nav-bg)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column", flex: 1 }}>
                  <div className="flex items-center gap-2" style={{ padding: "10px 12px", borderBottom: "1px solid var(--dark-border)" }}>
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#f87171" }} />
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#fbbf24" }} />
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#4ade80" }} />
                    <span style={{ marginLeft: 8, color: "var(--nav-muted)", fontSize: 12, fontWeight: 600 }}>AENural — Captions</span>
                  </div>
                  <div style={{ margin: "12px 12px 0", borderRadius: 8, height: 132, background: "linear-gradient(135deg, #274b73 0%, #12242e 55%, #2c5364 100%)", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                    <span style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ width: 0, height: 0, borderTop: "8px solid transparent", borderBottom: "8px solid transparent", borderLeft: "13px solid #fff", marginLeft: 3 }} />
                    </span>
                    <span style={{ position: "absolute", left: 10, right: 10, bottom: 8, color: "#fff", fontSize: 12, lineHeight: 1.5, background: "rgba(0,0,0,.55)", borderRadius: 6, padding: "6px 9px" }}>“Captions generated on-device — no upload.”</span>
                  </div>
                  <div style={{ margin: 12, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", gap: 3 }}>
                      {[52, 34, 44, 28, 38, 22, 30, 46].map((w, i) => (
                        <span key={i} style={{ height: 8, width: `${w}px`, borderRadius: 4, background: i % 3 === 0 ? "var(--action)" : "color-mix(in srgb, var(--action) 55%, transparent)", opacity: 0.9 }} />
                      ))}
                    </div>
                    <div style={{ height: 2, background: "var(--border)", borderRadius: 2, position: "relative" }}>
                      <span style={{ position: "absolute", left: "38%", top: -4, width: 2, height: 10, background: "var(--action)", borderRadius: 2 }} />
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      {[26, 18, 30, 22, 34, 16].map((w, i) => (
                        <span key={i} style={{ height: 6, width: `${w}px`, borderRadius: 3, background: "color-mix(in srgb, var(--action) 40%, transparent)" }} />
                      ))}
                    </div>
                  </div>
                  <div style={{ padding: "0 12px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
                    <p className="m-0" style={{ color: "var(--nav-muted)", fontSize: 13, lineHeight: 1.6 }}>“The quick brown fox jumps over the lazy dog.”</p>
                    <p className="m-0" style={{ color: "var(--nav-text)", fontSize: 13, lineHeight: 1.6, background: "color-mix(in srgb, var(--action) 14%, transparent)", borderRadius: 8, padding: "8px 10px" }}>“Captions generated on-device — no upload.”<span style={{ animation: "sw-blink 1.1s steps(1) infinite", color: "var(--action)", fontWeight: 700 }}>▍</span></p>
                  </div>
                </div>
              </article>
              <article className="sw-card flex flex-col gap-4" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 11, background: "color-mix(in srgb, var(--action) 12%, transparent)", color: "var(--action)", flex: "none" }}><Icon name="audio" size={22} /></span>
                  <h3 className="m-0" style={{ fontSize: 16.5, fontWeight: 650, lineHeight: 1.35 }}>Silence Remover</h3>
                  <span style={{ marginLeft: "auto", flex: "none", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>Non-destructive</span>
                </div>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>Analyze dialogue tracks, preview detected pauses, and batch-remove dead air in one click.</p>
                <svg viewBox="0 0 480 72" className="w-full" role="img" aria-label="Audio waveform with two silence cuts">
                  <defs>
                    <linearGradient id="sw-wave-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="50%" stopColor="#ea580c" />
                      <stop offset="100%" stopColor="#f59e0b" />
                    </linearGradient>
                  </defs>
                  {waveHeights.map((h, i) => (
                    <rect key={i} x={i * 5 + 1} y={36 - h / 2} width={3} height={h} rx={1.5} fill="url(#sw-wave-grad)" opacity={0.85} style={{ transformBox: "fill-box", transformOrigin: "center", animation: `sw-wave ${1.3 + (i % 5) * 0.18}s ease-in-out ${(i % 7) * 0.11}s infinite` }} />
                  ))}
                  <line x1={157} y1={18} x2={157} y2={70} stroke="#dc2626" strokeWidth={1.5} strokeDasharray="3 3" opacity={0.8} />
                  <line x1={317} y1={18} x2={317} y2={70} stroke="#dc2626" strokeWidth={1.5} strokeDasharray="3 3" opacity={0.8} />
                  <rect x={140} y={2} width={34} height={14} rx={7} fill="#dc2626" />
                  <text x={157} y={12} textAnchor="middle" fontSize={8} fontWeight={700} fill="#fff">CUT</text>
                  <rect x={300} y={2} width={34} height={14} rx={7} fill="#dc2626" />
                  <text x={317} y={12} textAnchor="middle" fontSize={8} fontWeight={700} fill="#fff">CUT</text>
                  <g stroke="#dc2626" strokeWidth={2} strokeLinecap="round">
                    <line x1={153} y1={58} x2={161} y2={66} />
                    <line x1={161} y1={58} x2={153} y2={66} />
                    <line x1={313} y1={58} x2={321} y2={66} />
                    <line x1={321} y1={58} x2={313} y2={66} />
                  </g>
                </svg>
              </article>
              <article className="sw-card flex flex-col gap-4" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 11, background: "color-mix(in srgb, var(--action) 12%, transparent)", color: "var(--action)", flex: "none" }}><Icon name="video" size={22} /></span>
                  <h3 className="m-0" style={{ fontSize: 16.5, fontWeight: 650, lineHeight: 1.35 }}>Format Converter</h3>
                  <span style={{ marginLeft: "auto", flex: "none", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>No re-importing</span>
                </div>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>Convert stubborn MKV files to edit-ready MP4 (H.264, AAC audio) directly inside Premiere.</p>
                <div className="flex items-center justify-center gap-3" style={{ padding: "8px 0" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600, color: "var(--foreground)", background: "var(--surface-soft)", border: "1px solid var(--border)" }}><Icon name="file" size={16} />.mkv</span>
                  <svg viewBox="0 0 72 48" style={{ width: 64, flex: "none", animation: "sw-slide-arrow 1.8s ease-in-out infinite" }} aria-hidden="true">
                    <path d="M4 10 C 26 2, 46 4, 64 16" stroke="var(--action)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.9} />
                    <path d="M4 24 C 26 18, 46 20, 64 24" stroke="var(--action)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.65} />
                    <path d="M4 38 C 26 46, 46 44, 64 32" stroke="var(--action)" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.45} />
                    <path d="M58 18 L 68 24 L 58 30" stroke="var(--action)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1.5px solid var(--action)", animation: "sw-ring 2.2s ease-out infinite" }}>H.264 .mp4 <Icon name="check" size={15} /></span>
                </div>
              </article>
            </div>
          </div>
        </section>
        <section className="aen-band">
          <div className="aen-wrap flex flex-col gap-8">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div className="flex flex-col gap-3">
                <h2 className="m-0" style={{ fontSize: 32, lineHeight: 1.2, letterSpacing: "-.02em" }}>Installation — Up in 60 seconds</h2>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>No complex setup, no subscription needed</p>
              </div>
              <div style={{ background: "var(--nav-bg)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
                <div className="flex items-center gap-2" style={{ padding: "12px 16px", borderBottom: "1px solid var(--dark-border)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#f87171" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#fbbf24" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#4ade80" }} />
                  <span style={{ marginLeft: 8, color: "var(--nav-muted)", fontSize: 12.5, fontWeight: 600 }}>AENural Source Window Installer</span>
                </div>
                <div className="flex flex-col gap-3" style={{ padding: 20 }}>
                  {installSteps.map((s) => (
                    <p key={s.n} className="m-0" style={{ display: "flex", alignItems: "baseline", gap: 8, color: "var(--nav-text)", fontSize: 14, lineHeight: 1.55 }}>
                      <span style={{ color: "var(--action)", fontWeight: 700, flex: "none" }}>{s.n}.</span>
                      <span style={{ fontWeight: 600, flex: "none" }}>{s.action}</span>
                      <span style={{ color: "var(--nav-muted)" }}>→</span>
                      <span style={{ color: "var(--nav-muted)" }}>{s.detail}</span>
                    </p>
                  ))}
                  <p className="m-0" style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 8, borderTop: "1px solid var(--dark-border)", color: "#4ade80", fontSize: 13.5, fontWeight: 600 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80", flex: "none", animation: "sw-ring-green 2s ease-out infinite" }} /><Icon name="check" size={15} />Extension active • Ready to edit<span style={{ animation: "sw-blink 1.1s steps(1) infinite", color: "#4ade80", fontWeight: 700 }}>▍</span></p>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center gap-4">
              <p className="m-0" style={{ color: "var(--muted)" }}>Free to download and use.</p>
              <Link href="/tools#free-tools" className="aen-btn aen-btn-primary">Explore free tools</Link>
            </div>
          </div>
        </section>
        <div className="aen-wrap aen-tool-page" style={{ paddingBottom: 54 }}>
          <ToolFaq href="/source-window" items={faqs} />
        </div>
      </main>
    </HomeVideoProvider>
  );
}
