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
// description. Moved to /mov-compressor (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="MOV Compressor" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("MOV compressor: Compress MOV to MP4, reduce file size | AENural", "MOV compressor: Compress QuickTime MOV files to MP4, reduce file size for iPhone video and keep sound.", "/mov-compressor", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="MOV Compressor" category="Video Tools" categoryHref="/tools#video-tools">
      <ToolHero title="MOV Compressor: Create a Smaller MP4 from MOV Video" description="MOV compressor: Compress QuickTime MOV files to MP4, reduce file size for iPhone video and keep sound." kicker="VIDEO TOOLS · MOV COMPRESSOR" />
      <VideoCompressor profile="mov" />
      <ToolShowcase ticks={[
  "MOV in · MP4 out",
  "Keep sound",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/mov-compressor" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/mov-compressor"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
