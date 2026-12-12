import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtToVttConverter } from "@/features/srt-to-vtt/srt-to-vtt";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /srt-to-vtt (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="SRT to VTT Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SRT to VTT converter online free subtitle file WebVTT format", "SRT to VTT converter online free: convert subtitles online from a subtitle file or SRT file to WebVTT format.", "/srt-to-vtt", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SRT to VTT Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SRT to VTT converter for web video" description="SRT to VTT converter online free: convert subtitles online from a subtitle file or SRT file to WebVTT format." kicker="SUBTITLE TOOLS · SRT TO VTT" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SRT to VTT Converter"><SrtToVttConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert SRT to VTT online", "Text and timing kept", "Free — no signup"]} />
      <DesignedContent data={content} route="/srt-to-vtt" variant="panel" eyebrows={["Using the converter", "Why WebVTT", "Format changes", "Before you publish", "HTML5 video", "Troubleshooting"]} />
      <SourceWindowPromo />
      <MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this converter." tools={(relevantRoutes["/srt-to-vtt"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
