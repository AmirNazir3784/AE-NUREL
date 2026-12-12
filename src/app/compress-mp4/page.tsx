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
// description. Moved to /compress-mp4 (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="Compress MP4" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Compress MP4 Online Free", "Compress MP4 online free with quality controls, a file size target, H.264 output and sound settings.", "/compress-mp4", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Compress MP4" category="Video Tools" categoryHref="/tools#video-tools">
      <header className="aen-tool-hero aen-tool-hero-compact"><span className="aen-tool-kicker">VIDEO TOOLS · COMPRESS MP4</span><h1>Compress MP4 <span className="aen-hero-accent">Online</span></h1><p>Compress MP4 online free with quality controls, a file size target, H.264 output and sound settings.</p></header>
      <VideoCompressor profile="mp4" />
      <ToolShowcase ticks={[
  "MP4 output",
  "Keep sound",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/compress-mp4" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/compress-mp4"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
