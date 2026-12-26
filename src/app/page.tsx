import Link from "@/components/site/page-link";
import { HomeVideo } from "@/components/home/home-video";
import { HomeVideoProvider } from "@/components/home/home-video-modal";
import { HomeDesignSections } from "@/components/home/home-design-sections";
import { pageMetadata } from "@/lib/site-metadata";
import { JsonLd } from "@/components/site/json-ld";
import { heroVideoJsonLd } from "@/lib/structured-data";
const homepageMetadata = pageMetadata("AI Caption Generator Studio & Free Online Subtitle Translator", "Create and style auto captions, cut dead air, and remove filler words online with AENural AI Caption Generator Studio. Free video, audio & subtitle tools online for editors.", "/");
const homepageTitle = "AI Caption Generator Studio & Free Online Subtitle Translator";
export const metadata = {
  ...homepageMetadata,
  title: { absolute: homepageTitle },
  openGraph: { ...homepageMetadata.openGraph, title: homepageTitle },
  twitter: { ...homepageMetadata.twitter, title: homepageTitle },
};
export default function Home() {
  return <HomeVideoProvider><main id="main-content" className="aen-home"><JsonLd data={heroVideoJsonLd()} />
    <section className="aen-hero aen-hero-exact"><div className="aen-wrap aen-hero-inner"><div className="aen-hero-copy"><span className="aen-hero-crown" aria-hidden="true"><svg viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 38 L4 14 L20 26 L32 8 L44 26 L60 14 L56 38 Z"/><path d="M10 43 H54"/><path d="M13 36 L51 34" opacity=".55"/><path d="M18 29 L25 18 M32 25 L32 13 M46 29 L39 18" opacity=".45"/><circle cx="4" cy="10" r="2.4"/><circle cx="32" cy="4" r="2.4"/><circle cx="60" cy="10" r="2.4"/></svg></span><span className="aen-hero-pill"><span className="aen-hero-stars" aria-hidden="true">★★★★★</span> AENURAL AI CAPTION GENERATOR STUDIO</span><h1><span className="aen-hero-h1-line">AI Caption Generator</span><span className="aen-hero-h1-line">Studio &amp; Free Online</span><em>Subtitle Translator</em></h1><p className="aen-lede">Create and style auto captions, cut dead air, and remove filler words online with AENural AI Caption Generator Studio. Free video, audio &amp; subtitle tools online for editors.</p><div className="aen-hero-actions"><Link className="aen-btn aen-btn-primary aen-btn-lg" href="/auto-caption-generator"><svg className="aen-hero-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/></svg>Launch AI Caption Generator Studio</Link><Link className="aen-btn aen-btn-ghost aen-btn-lg" href="/subtitle-translator-online-free"><svg className="aen-hero-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h9M8.5 3v2c0 3.5-2 6.8-4.5 8.5M6 8.5c1.2 2.6 3.4 4.9 6 6.2"/><path d="M13 21l4-9 4 9M14.6 17.5h4.8"/></svg>Translate Subtitles</Link></div><Link className="aen-hero-account-pill" href="/auto-caption-generator">No account required • Free online editor <span aria-hidden="true">→</span></Link><p className="aen-hero-sub">Instant browser processing, no install. Works with MP4, MOV, MP3 &amp; more.</p></div><HomeVideo hero src="/videos/caption-studio.mp4" poster="/videos/caption-studio-poster.jpg" label="AENural introduction" /></div></section>
    <HomeDesignSections />
  </main></HomeVideoProvider>;
}
