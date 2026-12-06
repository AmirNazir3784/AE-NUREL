import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { LowerHomepage } from "@/components/home/lower-homepage";
import { ToolHighlightStrip } from "@/components/home/review-strip";
import { pageMetadata } from "@/lib/site-metadata";
const homepageMetadata = pageMetadata("Free Video Tools for Editors & Motion Designers", "Free online subtitle tools to edit, fix timing, merge, split, and convert SRT and VTT files — with no signup. Plus Source Window, AENural's free extension for Premiere Pro and After Effects.", "/");
const homepageTitle = "AENural | Free Video Tools for Editors & Motion Designers";
export const metadata = {
  ...homepageMetadata,
  title: { absolute: homepageTitle },
  openGraph: { ...homepageMetadata.openGraph, title: homepageTitle },
  twitter: { ...homepageMetadata.twitter, title: homepageTitle },
};
export default function Home() {
  return <HomeVideoProvider><main id="main-content" className="aen-home">
    <section className="aen-hero"><div className="aen-wrap aen-hero-inner"><div className="aen-hero-copy"><p className="aen-hero-pill">Auto Caption for Premiere Pro &amp; After Effects</p><h1>Captions for<br />Premiere Pro &amp;<br /><em>After Effects</em></h1><p className="aen-lede">AI captions, silence remover, and format converter for Premiere Pro and After Effects — free to try.</p><div className="aen-hero-actions"><Link className="aen-btn aen-btn-primary aen-btn-lg" href="/source-window"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1.5 2h5.7v5.7H1.5zM8.8 2H14.5v5.7H8.8zM1.5 8.8h5.7V14.5H1.5zM8.8 8.8H14.5v5.7H8.8z"/></svg>Download for Windows</Link><Link className="aen-btn aen-btn-browser aen-btn-lg" href="/tools">Caption in your browser <span aria-hidden="true">→</span></Link></div><p className="aen-hero-sub">Free to try, no credit card required.</p></div><HomeVideo hero src="/videos/source-window.mp4" poster="/videos/source-window-poster.jpg" label="Source Window overview" /></div></section>
    <ToolHighlightStrip />
    <LowerHomepage />
  </main></HomeVideoProvider>;
}
