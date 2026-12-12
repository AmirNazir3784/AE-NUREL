import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtToSbvConverter } from "@/features/srt-to-sbv/srt-to-sbv";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /srt-to-sbv (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="SRT to SBV Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SRT to SBV converter for YouTube captions and subtitle files", "SRT to SBV converter for SubRip subtitles and YouTube captions, with subtitle timing and line breaks.", "/srt-to-sbv", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SRT to SBV Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SRT to SBV converter for YouTube captions" description="SRT to SBV converter for SubRip subtitles and YouTube captions, with subtitle timing and line breaks." kicker="SUBTITLE TOOLS · SRT TO SBV" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SRT to SBV Converter"><SrtToSbvConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert SRT to SBV online", "Ready for YouTube", "Free — no signup"]} />
      <DesignedContent data={content} route="/srt-to-sbv" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/srt-to-sbv"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
