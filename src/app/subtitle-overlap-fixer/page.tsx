import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SubtitleOverlapFixer } from "@/features/subtitle-overlap-fixer/subtitle-overlap-fixer";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="Subtitle Overlap Fixer" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("subtitle overlap fixer online for SRT and VTT timing correction", "subtitle overlap fixer online checks SRT and VTT timing conflicts and previews repairs before download.", "/subtitle-overlap-fixer", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Subtitle Overlap Fixer" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="Subtitle Overlap Fixer: Find and Repair SRT and VTT Timing Conflicts" description="subtitle overlap fixer online checks SRT and VTT timing conflicts and previews repairs before download." kicker="SUBTITLE TOOLS · SUBTITLE OVERLAP FIXER" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="Subtitle Overlap Fixer"><SubtitleOverlapFixer /></ToolWorkspace></div>
      <ToolShowcase ticks={["Fix overlapping subtitles online", "Find every overlap", "Free — no signup"]} />
      <DesignedContent data={content} route="/subtitle-overlap-fixer" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/subtitle-overlap-fixer"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
