import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { HeroAccents } from "@/components/home/hero-accents";
import { HomeDesignSections } from "@/components/home/home-design-sections";
import { pageMetadata } from "@/lib/site-metadata";
const homepageMetadata = pageMetadata("AI Caption Generator & Free Online Subtitle Translator", "Create and style auto captions, cut dead air, and remove filler words online with AENural Caption Generator Studio. Free video, audio & subtitle tools online for editors.", "/");
const homepageTitle = "AI Caption Generator & Free Online Subtitle Translator";
export const metadata = {
  ...homepageMetadata,
  title: { absolute: homepageTitle },
  openGraph: { ...homepageMetadata.openGraph, title: homepageTitle },
  twitter: { ...homepageMetadata.twitter, title: homepageTitle },
};
export default function Home() {
  return <HomeVideoProvider><main id="main-content" className="aen-home">
    <section className="aen-hero"><HeroAccents /><div className="aen-wrap aen-hero-inner"><div className="aen-hero-copy"><span className="aen-hero-pill">AENURAL AUTO CAPTION STUDIO</span><h1>Free Auto Caption Generator &amp; <em>AI Subtitle Editor in Your Browser</em></h1><p className="aen-lede">Turn spoken audio into accurate, styled captions in seconds-no Premiere Pro, plugins, or sign-up required. Edit on a clean multi-track timeline, trim pauses automatically, and export MP4, WebM, SRT, or VTT.</p><div className="aen-hero-actions"><Link className="aen-btn aen-btn-primary aen-btn-lg" href="/auto-caption-generator">Open Auto Caption Studio <span aria-hidden="true">→</span></Link><Link className="aen-btn aen-btn-ghost aen-btn-lg" href="/subtitle-translator-online-free">Translate Subtitles</Link></div><p className="aen-hero-sub">Free to start · Runs in your browser · No watermark</p><Link className="aen-hero-inline-link aen-hero-explore" href="/tools">Explore Free Online Tools <span aria-hidden="true">→</span></Link></div><HomeVideo hero src="/videos/source-window.mp4" poster="/videos/source-window-poster.jpg" label="AENural introduction" /></div></section>
    <HomeDesignSections />
  </main></HomeVideoProvider>;
}
