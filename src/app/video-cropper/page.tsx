import { ToolHero, ToolLayout, ToolShowcase } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { VideoCropper } from "@/features/video-cropper/video-cropper";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="Video Cropper" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Video Cropper Online Free MP4 MOV WebM TikTok 9:16 1:1 4:5", "Video Cropper online free: crop MP4, MOV and WebM to 9:16, 1:1 or 4:5, with sound and without watermark.", "/video-cropper", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Video Cropper" category="Video Tools" categoryHref="/tools#video-tools">
      <header className="aen-tool-hero aen-tool-hero-compact"><span className="aen-tool-kicker">VIDEO TOOLS · VIDEO CROPPER</span><h1>Video <span className="aen-hero-accent">Cropper</span></h1><p className="aen-hero-subhead">Crop and Reframe Videos Online</p><p>Video Cropper online free: crop MP4, MOV and WebM to 9:16, 1:1 or 4:5, with sound and without watermark.</p></header>
      <VideoCropper />
      <ToolShowcase ticks={[
  "Exact pixel controls",
  "MP4 or WebM",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/video-cropper" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/video-cropper"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
