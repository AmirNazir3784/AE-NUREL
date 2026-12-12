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
// keeps title="Compress to 10MB" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Compress Video to 10MB", "Compress video to 10MB with AENural. Choose settings, preview quality, and download a checked file.", "/compress-video-to-10mb", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Compress to 10MB" category="Video Tools" categoryHref="/tools#video-tools">
      <ToolHero title="Compress Video to 10MB Online with AENural" description="Compress video to 10MB with AENural. Choose settings, preview quality, and download a checked file." kicker="VIDEO TOOLS · COMPRESS TO 10MB" />
      <VideoCompressor tenMB />
      <ToolShowcase ticks={[
  "Size checked",
  "Keep sound",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/compress-video-to-10mb" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/compress-video-to-10mb"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
