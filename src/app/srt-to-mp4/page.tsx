import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtToMp4Converter } from "@/features/srt-to-mp4/srt-to-mp4";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /srt-to-mp4 (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="SRT to MP4 Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SRT to MP4 converter online silent caption video generator", "SRT to MP4 converter online for a silent caption video, black or white background and up to 500 subtitle cues.", "/srt-to-mp4", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SRT to MP4 Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SRT to MP4 converter for silent caption videos" description="SRT to MP4 converter online for a silent caption video, black or white background and up to 500 subtitle cues." kicker="SUBTITLE TOOLS · SRT TO MP4" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SRT to MP4 Converter"><SrtToMp4Converter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert SRT to MP4 online", "A silent caption video", "Free — no signup"]} />
      <DesignedContent data={content} route="/srt-to-mp4" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/srt-to-mp4"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
