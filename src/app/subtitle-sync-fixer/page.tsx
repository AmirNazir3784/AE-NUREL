import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SubtitleSyncFixer } from "@/features/subtitle-sync-fixer/subtitle-sync-fixer";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="Subtitle Sync Fixer" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("subtitle sync fixer online, SRT and VTT two point tool | AENural", "subtitle sync fixer online: free SRT and VTT timing correction, two point sync and preview for drift.", "/subtitle-sync-fixer", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Subtitle Sync Fixer" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="Subtitle Sync Fixer: Correct Gradual Subtitle Drift" description="subtitle sync fixer online: free SRT and VTT timing correction, two point sync and preview for drift." kicker="SUBTITLE TOOLS · SUBTITLE SYNC FIXER" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="Subtitle Sync Fixer"><SubtitleSyncFixer /></ToolWorkspace></div>
      <ToolShowcase ticks={["Fix drifting subtitles online", "Two reference times", "Free — no signup"]} />
      <DesignedContent data={content} route="/subtitle-sync-fixer" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/subtitle-sync-fixer"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
