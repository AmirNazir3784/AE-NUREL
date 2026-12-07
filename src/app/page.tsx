import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { LowerHomepage } from "@/components/home/lower-homepage";
import { pageMetadata } from "@/lib/site-metadata";
const homepageMetadata = pageMetadata("Premiere Pro Auto Captions & Silence Remover | AENural", "Premiere Pro auto captions, silence remover and OBS MKV to MP4 conversion in a free Windows extension.", "/");
const homepageTitle = "Premiere Pro Auto Captions & Silence Remover | AENural";
export const metadata = {
  ...homepageMetadata,
  title: { absolute: homepageTitle },
  openGraph: { ...homepageMetadata.openGraph, title: homepageTitle },
  twitter: { ...homepageMetadata.twitter, title: homepageTitle },
};
export default function Home() {
  return <HomeVideoProvider><main id="main-content" className="aen-home">
    <section className="aen-hero"><div className="aen-wrap aen-hero-inner"><div className="aen-hero-copy"><p className="aen-hero-pill">SOURCE WINDOW · ADOBE PREMIERE PRO</p><h1>AI Captions &amp; Silence Removal in <em>Premiere Pro</em></h1><p className="aen-lede">Source Window brings Premiere Pro auto captions, silence removal, and OBS MKV-to-MP4 conversion into one Windows extension. Generate timed captions from dialogue, clean up pauses, and prepare OBS recordings for editing without leaving your Premiere Pro workflow.</p><div className="aen-hero-actions"><Link className="aen-btn aen-btn-primary aen-btn-lg" href="/source-window"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1.5 2h5.7v5.7H1.5zM8.8 2H14.5v5.7H8.8zM1.5 8.8h5.7V14.5H1.5zM8.8 8.8H14.5v5.7H8.8z"/></svg>Download for Windows</Link><Link className="aen-btn aen-btn-browser aen-btn-lg" href="/tools">Explore Free Online Tools <span aria-hidden="true">→</span></Link></div><div className="aen-hero-browser"><Link className="aen-btn aen-btn-ghost" href="/auto-caption-generator">Auto Caption Generator <span aria-hidden="true">→</span></Link></div><p className="aen-hero-sub">Free for Windows · Premiere Pro 14.0 or later · Local Whisper AI · No cloud uploads.</p></div><HomeVideo hero src="/videos/source-window.mp4" poster="/videos/source-window-poster.jpg" label="Source Window overview" /></div></section>
    <LowerHomepage />
  </main></HomeVideoProvider>;
}
