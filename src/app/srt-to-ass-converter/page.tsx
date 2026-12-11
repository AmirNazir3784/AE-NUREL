import { RelatedTools, ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtToAssConverter } from "@/features/srt-to-ass-converter/srt-to-ass-converter";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /srt-to-ass-converter (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="SRT to ASS Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SRT to ASS converter online SubRip subtitle format | AENural", "SRT to ASS converter online for SubRip subtitle files, default style, subtitle timing, and Aegisub styling.", "/srt-to-ass-converter", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SRT to ASS Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SRT to ASS Converter: Create Styled Subtitle Files" description="SRT to ASS converter online for SubRip subtitle files, default style, subtitle timing, and Aegisub styling." kicker="SUBTITLE TOOLS · SRT TO ASS" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SRT to ASS Converter"><SrtToAssConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert SRT to ASS online", "A clean default style", "Free — no signup"]} />
      <DesignedContent data={content} route="/srt-to-ass-converter" />
      <RelatedTools title="More subtitle tools" tools={(relevantRoutes["/srt-to-ass-converter"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
