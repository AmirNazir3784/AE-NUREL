import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { AssToSrtConverter } from "@/features/ass-to-srt/ass-to-srt";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /ass-to-srt (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="ASS / SSA to SRT Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("ASS to SRT converter online for SSA subtitle files | AENural", "ASS to SRT converter online for SSA subtitle files, with Advanced SubStation Alpha to SubRip conversion.", "/ass-to-srt", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="ASS / SSA to SRT Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="ASS to SRT converter for ASS and SSA subtitles" description="ASS to SRT converter online for SSA subtitle files, with Advanced SubStation Alpha to SubRip conversion." kicker="SUBTITLE TOOLS · ASS / SSA TO SRT" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="ASS / SSA to SRT Converter"><AssToSrtConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert ASS / SSA to SRT online", "Just the dialogue", "Free — no signup"]} />
      <DesignedContent data={content} route="/ass-to-srt" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/ass-to-srt"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
