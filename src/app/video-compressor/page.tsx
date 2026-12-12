import { ToolHero, ToolLayout, ToolShowcase } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { VideoCompressor } from "@/features/video-compressor/video-compressor";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="Video Compressor" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Video Compressor | AENural", "Video compressor for MP4, MOV, M4V, WebM and MKV, with quality, resolution, sound and size controls.", "/video-compressor", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Video Compressor" category="Video Tools" categoryHref="/tools#video-tools">
      <header className="aen-tool-hero aen-tool-hero-compact"><span className="aen-tool-kicker">VIDEO TOOLS · VIDEO COMPRESSOR</span><h1>Free <span className="aen-hero-accent">Video Compressor</span></h1><p>Video compressor for MP4, MOV, M4V, WebM and MKV, with quality, resolution, sound and size controls.</p></header>
      <VideoCompressor minimal />
      <ToolShowcase ticks={[
  "MP4 or WebM",
  "Keep sound",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/video-compressor" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/video-compressor"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
