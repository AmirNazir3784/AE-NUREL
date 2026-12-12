import { notFound } from "next/navigation";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { Icon } from "@/components/ui/icon";
import { CaptionEntry } from "@/features/caption-studio/caption-entry";
import { CaptionMotion } from "@/features/caption-page/caption-motion";
import { configuration } from "../../../server/hybrid/config.mjs";
import "@/features/caption-page/caption-website.css";
import "@/features/caption-page/caption-editorial-visuals.css";
import { autoCaptionAvailable, autoCaptionReleased } from "@/lib/caption-release";
import { AUTO_CAPTION_FREE_FEATURES } from "@/lib/auto-caption-features";
import { pageMetadata } from "@/lib/site-metadata";
import { ToolContent } from "@/components/tools/tool-content";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { content } from "./content-data";

// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle), the hero H1 is the
// content's heading and the hero subtitle is the meta description.
// Indexing restored with the new content (Faisal, Dec 11, 2026): robots
// index follows autoCaptionReleased() again and the sitemap entry is
// back; indexing is re-requested in Search Console after this goes live.
export const metadata = {
  ...pageMetadata("Auto Caption Generator for Video | Free AI Captions | AENural", "Auto caption generator for video makes editable AI captions for Reels, TikTok, Shorts and Facebook.", "/auto-caption-generator", { absoluteTitle: true }),
  robots: { index: autoCaptionReleased(), follow: autoCaptionReleased() },
};
export const dynamic = "force-dynamic";

export default async function AutoCaptionGeneratorPage({searchParams}:{searchParams:Promise<{project?:string}>}) {
  if (!autoCaptionAvailable()) notFound();
  const {project}=await searchParams;
  const projectId=project&&/^[a-f0-9-]{36}$/i.test(project)?project:undefined;
  return <main id="main-content" className="cap-page">
    <CaptionMotion />
    <div className="cap-website-top">
      <div className="cap-tool-hero aen-wrap">
        <header className="cap-website-intro"><span className="cap-kicker">AI Tools · Auto Caption Generator</span><h1>Auto Caption Generator for Video</h1><p>Auto caption generator for video makes editable AI captions for Reels, TikTok, Shorts and Facebook.</p><div className="cap-website-links"><a className="cap-text-link" href="#how-to-use-an-auto-caption-generator">Follow the three-step workflow ↓</a></div></header>
        <section id="caption-studio" className="cap-workbench" aria-label="Video caption workspace"><div className="cap-workbench-bar"><span><i />START WITH YOUR VIDEO</span><span>MP4 · MOV · WebM</span></div><CaptionEntry transcriptionAvailable={!!configuration()} projectId={projectId} accessEnabled freeFeatures={AUTO_CAPTION_FREE_FEATURES} /></section>
        <div className="cap-website-trust"><span><Icon name="check" size={14} />Editable transcription</span><span><Icon name="check" size={14} />Real word timing</span><span><Icon name="check" size={14} />Video + subtitle exports</span></div>
      </div>
      <div className="cap-website-footnote aen-wrap"><span>Up to 2 minutes · 200 MiB · 4K</span><span>Generate, edit and style captions for your video.</span></div>
    </div>
    <div className="aen-wrap"><ToolContent data={content} route="/auto-caption-generator" /><SourceWindowPromo /><MoreTools title="More caption tools and supporting pages" intro="Continue your caption workflow with the tools closest to this one." tools={relevantRoutes["/auto-caption-generator"].map((href) => tools.find((t) => t.href === href)!)} /></div>
  </main>;
}
