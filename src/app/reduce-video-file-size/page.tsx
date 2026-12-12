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
// keeps title="Reduce Video File Size" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Reduce Video File Size Online | Video Compressor MP4", "Reduce video file size online with MP4 or WebM quality controls. Preview the result and keep your original.", "/reduce-video-file-size", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Reduce Video File Size" category="Video Tools" categoryHref="/tools#video-tools">
      <ToolHero title="Reduce Video File Size Without Cutting Your Clip" description="Reduce video file size online with MP4 or WebM quality controls. Preview the result and keep your original." kicker="VIDEO TOOLS · REDUCE VIDEO FILE SIZE" />
      <VideoCompressor profile="reduce" />
      <ToolShowcase ticks={[
  "MP4 or WebM",
  "Original preserved",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/reduce-video-file-size" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/reduce-video-file-size"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
