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

const waveHeights = [14, 22, 30, 18, 26, 34, 20, 28, 16, 24, 32, 18, 26, 12, 20, 28, 36, 24, 16, 30, 22, 14, 26, 34, 20, 28, 18, 24, 32, 16, 22, 30, 26, 18, 34, 22, 28, 14, 24, 32, 20, 26, 18, 30, 16, 24, 28, 22];

const installSteps = [
  { n: "1", action: "Download the ZIP", detail: "Extract archive to any folder" },
  { n: "2", action: "Run INSTALL_ME.bat", detail: "Double-click script to register Premiere extension" },
  { n: "3", action: "Open Premiere Pro", detail: "Navigate to Window > Extensions > AENural Source Window" },
];

export default function SourceWindowPage() {
  return (
    <HomeVideoProvider>
      <main id="main-content" className="aen-product-page">
        <section className="aen-hero">
          <div className="aen-wrap">
            <div className="grid items-center gap-10 lg:grid-cols-2" style={{ textAlign: "left" }}>
              <div className="flex flex-col gap-5">
                <p className="m-0">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 13px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, letterSpacing: ".04em", color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>✦ NOW AVAILABLE FOR WINDOWS — v0.6.10</span>
                </p>
                <h1 className="m-0">Stop doing<br />rough-cut<br /><span>busywork.</span></h1>
                <p className="m-0" style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.6 }}>Offline AI captions, one-click silence cutting, and OBS MKV conversion right inside Premiere Pro. Free forever.</p>
                <p className="m-0" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <a href="/downloads/AENural_Premiere_0.6.10.zip" download className="aen-btn aen-btn-primary">Download Free — v0.6.10</a>
                  <span style={{ color: "var(--muted)", fontSize: 15 }}>249 MB</span>
                </p>
                <p className="m-0" style={{ color: "var(--muted)", fontSize: 13.5 }}>Run installer • No account required</p>
                <p className="m-0" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "var(--foreground)", background: "var(--surface)", border: "1px solid var(--border)" }}><Icon name="shield" size={13} />100% Offline AI</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "var(--foreground)", background: "var(--surface)", border: "1px solid var(--border)" }}><Icon name="check" size={13} />Zero Cloud Uploads</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: "var(--foreground)", background: "var(--surface)", border: "1px solid var(--border)" }}><Icon name="video" size={13} />Premiere 14.0+</span>
                </p>
              </div>
              <div>
                <HomeVideo hero src="/videos/source-window-feature.mp4" poster="/videos/source-window-feature-poster.jpg" label="Source Window features" />
              </div>
            </div>
          </div>
        </section>
        <section className="aen-band aen-alt">
          <div className="aen-wrap flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <p className="m-0" style={{ color: "var(--action)", fontSize: 12.5, fontWeight: 700, letterSpacing: ".08em" }}>FEATURES — BUILT FOR SPEED</p>
              <h2 className="m-0" style={{ fontSize: 32, lineHeight: 1.2, letterSpacing: "-.02em" }}>Three tools. One panel. Zero distraction.</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <article className="flex flex-col gap-4 lg:row-span-2" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 11, background: "color-mix(in srgb, var(--action) 12%, transparent)", color: "var(--action)", flex: "none" }}><Icon name="subtitle" size={22} /></span>
                  <h3 className="m-0" style={{ fontSize: 16.5, fontWeight: 650, lineHeight: 1.35 }}>Offline Whisper AI Captions</h3>
                  <span style={{ marginLeft: "auto", flex: "none", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>0 MB Uploaded • Private AI</span>
                </div>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>Transcribe audio instantly into native Premiere captions. High accuracy, offline on your GPU. 40+ languages supported.</p>
                <div style={{ background: "var(--nav-bg)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
                  <p className="m-0" style={{ color: "var(--nav-muted)", fontSize: 13, lineHeight: 1.6 }}>“The quick brown fox jumps over the lazy dog.”</p>
                  <p className="m-0" style={{ color: "var(--nav-text)", fontSize: 13, lineHeight: 1.6, background: "color-mix(in srgb, var(--action) 14%, transparent)", borderRadius: 8, padding: "8px 10px" }}>“Captions generated on-device — no upload.”</p>
                  <p className="m-0" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--nav-muted)", fontSize: 12.5 }}><span style={{ color: "var(--action)", fontWeight: 700 }}>98.4%</span> accuracy • 40+ languages</p>
                </div>
              </article>
              <article className="flex flex-col gap-4" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 11, background: "color-mix(in srgb, var(--action) 12%, transparent)", color: "var(--action)", flex: "none" }}><Icon name="audio" size={22} /></span>
                  <h3 className="m-0" style={{ fontSize: 16.5, fontWeight: 650, lineHeight: 1.35 }}>Waveform Silence Trimmer</h3>
                  <span style={{ marginLeft: "auto", flex: "none", padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1px solid color-mix(in srgb, var(--action) 30%, transparent)" }}>Saved 4m 12s of dead air</span>
                </div>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>Slice dead air automatically. Set silence threshold and preview trimmed gaps instantly.</p>
                <svg viewBox="0 0 480 72" className="w-full" role="img" aria-label="Audio waveform with two silence cuts">
                  {waveHeights.map((h, i) => (
                    <rect key={i} x={i * 10 + 2} y={36 - h / 2} width={5} height={h} rx={2.5} fill="var(--action)" opacity={0.75} />
                  ))}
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
              <article className="flex flex-col gap-4" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24 }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 11, background: "color-mix(in srgb, var(--action) 12%, transparent)", color: "var(--action)", flex: "none" }}><Icon name="video" size={22} /></span>
                  <h3 className="m-0" style={{ fontSize: 16.5, fontWeight: 650, lineHeight: 1.35 }}>Instant MKV to MP4 Remux</h3>
                </div>
                <p className="m-0" style={{ color: "var(--muted)", lineHeight: 1.65 }}>No more re-encoding. Drop OBS .mkv files and remux to edit-ready MP4 in seconds.</p>
                <div className="flex items-center justify-center gap-3" style={{ padding: "8px 0" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600, color: "var(--foreground)", background: "var(--surface-soft)", border: "1px solid var(--border)" }}><Icon name="file" size={16} />.mkv</span>
                  <span style={{ color: "var(--action)", display: "inline-flex" }}><Icon name="arrow" size={20} /></span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600, color: "var(--orange-ink)", background: "var(--orange-soft)", border: "1.5px solid var(--action)" }}>H.264 .mp4 <Icon name="check" size={15} /></span>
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
                  <p className="m-0" style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 8, borderTop: "1px solid var(--dark-border)", color: "#4ade80", fontSize: 13.5, fontWeight: 600 }}><Icon name="check" size={15} />Extension active • Ready to edit</p>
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
