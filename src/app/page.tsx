import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { HeroAccents } from "@/components/home/hero-accents";
import { HomeDesignSections } from "@/components/home/home-design-sections";
import { pageMetadata } from "@/lib/site-metadata";
const homepageMetadata = pageMetadata("AI Captions & Silence Removal in Premiere Pro", "Download Source Window for AI captions and silence removal in Premiere Pro. Explore free online subtitle, audio transcription and video editing tools.", "/");
const homepageTitle = "AI Captions & Silence Removal in Premiere Pro | AENural";
export const metadata = {
  ...homepageMetadata,
  title: { absolute: homepageTitle },
  openGraph: { ...homepageMetadata.openGraph, title: homepageTitle },
  twitter: { ...homepageMetadata.twitter, title: homepageTitle },
};
export default function Home() {
  return <HomeVideoProvider><main id="main-content" className="aen-home">
    <section className="aen-hero"><HeroAccents /><div className="aen-wrap aen-hero-inner"><div className="aen-hero-copy"><span className="aen-hero-pill"><svg viewBox="0 0 24 24" width="16" height="16" fill="#f5b301" aria-hidden="true"><path d="M3 18h18l-1.5-9L14 13l-2-6-2 6-5.5-4L3 18Zm0 2h18v2H3v-2Z"/></svg>AENural</span><h1>AI Captions &amp; Silence Removal in <em>Premiere Pro</em></h1><p className="aen-lede">AENural’s Auto Caption Generator brings on-device AI captions, styling, silence removal, and filler-word cleanup to Premiere Pro on Windows—plus browser video to text and quick video editing tools.</p><div className="aen-hero-actions"><Link className="aen-btn aen-btn-primary aen-btn-lg" href="/source-window"><svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1.5 2h5.7v5.7H1.5zM8.8 2H14.5v5.7H8.8zM1.5 8.8h5.7V14.5H1.5zM8.8 8.8H14.5v5.7H8.8z"/></svg>Download for Windows</Link><Link className="aen-btn aen-btn-ghost aen-btn-lg" href="/auto-caption-generator">Auto Caption Generator <span aria-hidden="true">→</span></Link><Link className="aen-hero-inline-link" href="/tools">Explore Free Online Tools <span aria-hidden="true">→</span></Link></div><p className="aen-hero-sub">Free for Windows · Premiere Pro 14.0 or later · Free AENural account required.</p></div><HomeVideo hero src="/videos/source-window.mp4" poster="/videos/source-window-poster.jpg" label="AENural introduction" /></div></section>
    <HomeDesignSections />
  </main></HomeVideoProvider>;
}
