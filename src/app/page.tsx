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
    <section className="aen-hero"><div className="aen-wrap aen-hero-inner"><div className="aen-hero-copy"><p className="aen-hero-pill"><svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor" /></svg> Browser tools + Premiere Pro</p><h1>Free Video Tools<br />for Editors and<br /><em>Motion Designers</em></h1><p className="aen-lede">Need to fix late subtitles, pull a quote from an interview or fit a landscape shot into a vertical edit? Open a free AENural tool in your browser and download the file you need.</p><div className="aen-hero-actions"><Link className="aen-btn aen-btn-primary aen-btn-lg" href="/tools">Browse Free Tools <span aria-hidden="true">↓</span></Link><Link className="aen-btn aen-btn-ghost aen-btn-lg" href="/tools/ai-tools">Explore AI Tools <span aria-hidden="true">↗</span></Link></div><p className="aen-hero-sub"><Link href="/source-window">Editing in Premiere Pro? Meet Source Window <span aria-hidden="true">→</span></Link></p></div><HomeVideo hero src="/videos/source-window.mp4" poster="/videos/source-window-poster.jpg" label="Source Window overview" /></div></section>
    <ToolHighlightStrip />
    <section className="aen-band aen-alt"><div className="aen-wrap"><article className="aen-feature"><div className="aen-feature-copy"><span className="aen-tag">Premiere Pro &amp; After Effects</span><h2>Source Window</h2><p>AENural’s main product for Premiere Pro and After Effects. Source Window sits at the heart of AENural, alongside a collection of focused online tools for everyday editing tasks.</p><Link className="aen-btn aen-btn-primary" href="/source-window">Meet Source Window</Link></div><HomeVideo src="/videos/source-window-feature.mp4" poster="/videos/source-window-feature-poster.jpg" label="Source Window features" /></article></div></section>
    <LowerHomepage />
  </main></HomeVideoProvider>;
}
