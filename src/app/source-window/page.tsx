import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { Icon } from "@/components/ui/icon";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata("Source Window — Free Download for Premiere Pro", "Source Window is AENural's free Premiere Pro extension (v0.6.10) — AI captions, Silence Remover and MKV to MP4 conversion, right inside Premiere Pro. Download the ZIP for Windows.", "/source-window");

const features = [
  { icon: "subtitle", title: "AI Captions", text: "Transcribe dialogue into timeline captions using private, on-device AI in dozens of languages.", badge: "100% Offline" },
  { icon: "audio", title: "Silence Remover", text: "Analyze dialogue tracks, preview detected pauses, and batch-remove dead air in one click.", badge: "Non-destructive" },
  { icon: "video", title: "Format Converter", text: "Convert stubborn MKV files to edit-ready MP4 (H.264, AAC audio) directly inside Premiere.", badge: "No re-importing" },
] as const;

const steps = [
  { n: "1", title: "Download & Unzip", text: "Download the free ZIP archive and extract all files to a folder." },
  { n: "2", title: "Close Premiere", text: "Make sure Adobe Premiere Pro is completely closed before installing." },
  { n: "3", title: "Run INSTALL_ME.bat", text: "Double-click the INSTALL_ME.bat file inside the extracted folder." },
  { n: "4", title: "Open Extension", text: "Relaunch Premiere and go to Window > Extensions > AENural." },
];

const faqs = [
  { q: "Does it require internet access?", a: "No, 100% on-device AI. Your footage never leaves your computer." },
  { q: "Which Premiere versions are supported?", a: "Adobe Premiere Pro 14.0 or later on Windows 10 & 11." },
  { q: "Is this really free?", a: "Yes, free to use with full core features. No subscription required." },
  { q: "Why run a .bat file?", a: "It simply registers the extension files in Premiere's CEP directory safely." },
];

export default function SourceWindowPage() {
  return (
    <HomeVideoProvider>
      <main id="main-content" className="aen-product-page">
        <section className="aen-hero">
          <div className="aen-wrap aen-hero-inner">
            <span className="aen-eyebrow"><i />Free download</span>
            <h1>AENural<br /><span>Source Window</span></h1>
            <p className="aen-lede">Cut hours of rough-cut prep in seconds. Offline AI captions, auto-silence removal, and MKV conversion right inside Premiere Pro.</p>
            <p><a href="/downloads/AENural_Premiere_0.6.10.zip" download className="aen-btn aen-btn-primary">Download free — v0.6.10</a></p>
            <p>249 MB · 100% Free · Runs Locally On-Device · Windows &amp; Premiere Pro 14.0+</p>
            <HomeVideo hero src="/videos/source-window-feature.mp4" poster="/videos/source-window-feature-poster.jpg" label="Source Window features" />
          </div>
        </section>
        <section className="aen-band aen-alt">
          <div className="aen-wrap">
            <div className="aen-product-copy" style={{ textAlign: "center" }}>
              <h2>What it does</h2>
              <p>Save hours of manual prep inside Premiere Pro</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3" style={{ marginTop: 32 }}>
              {features.map((f) => (
                <div key={f.title} className="aen-tool-card">
                  <span className="icon-tile icon-tile-feature"><Icon name={f.icon} size={22} /></span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                  <p><span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 999, border: "1px solid var(--border)", fontSize: 12, color: "var(--muted)" }}>{f.badge}</span></p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="aen-band">
          <div className="aen-wrap">
            <div className="aen-product-copy" style={{ textAlign: "center" }}>
              <h2>How to install (Windows)</h2>
              <p>Up and running in under 60 seconds</p>
            </div>
            <div className="grid gap-6 md:grid-cols-4" style={{ marginTop: 32 }}>
              {steps.map((s) => (
                <div key={s.n} style={{ textAlign: "center" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "50%", background: "var(--action)", color: "#fff", fontWeight: 700 }}>{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
            <p style={{ textAlign: "center", marginTop: 32 }}>Free to download and use.</p>
            <p style={{ textAlign: "center" }}><Link href="/tools#free-tools" className="aen-btn aen-btn-primary">Explore free tools</Link></p>
          </div>
        </section>
        <section className="aen-band aen-alt">
          <div className="aen-wrap">
            <div className="aen-product-copy" style={{ textAlign: "center" }}>
              <h2>Frequently Asked Questions</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2" style={{ marginTop: 32 }}>
              {faqs.map((f) => (
                <div key={f.q} className="aen-tool-card">
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </HomeVideoProvider>
  );
}
