import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtSplitter } from "@/features/srt-splitter/srt-splitter";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="SRT Splitter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SRT splitter online, split SRT by time or subtitle count | AENural", "SRT splitter online: split files by time or subtitle count, keep or reset times, download split parts as ZIP.", "/srt-splitter", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SRT Splitter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SRT Splitter: Split Subtitle Files by Parts, Count, or Time" description="SRT splitter online: split files by time or subtitle count, keep or reset times, download split parts as ZIP." kicker="SUBTITLE TOOLS · SRT SPLITTER" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SRT Splitter"><SrtSplitter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Split SRT files online", "By parts, count or time", "Free — no signup"]} />
      <DesignedContent data={content} route="/srt-splitter" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/srt-splitter"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
