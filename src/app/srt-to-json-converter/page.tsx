import { RelatedTools, ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtToJsonConverter } from "@/features/srt-to-json/srt-to-json";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /srt-to-json-converter (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="SRT to JSON Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SRT to JSON Converter", "SRT to JSON Converter online for developers: subtitle cues, JSON array, milliseconds, copy and download.", "/srt-to-json-converter", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SRT to JSON Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SRT to JSON Converter" description="SRT to JSON Converter online for developers: subtitle cues, JSON array, milliseconds, copy and download." kicker="SUBTITLE TOOLS · SRT TO JSON" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SRT to JSON Converter"><SrtToJsonConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert SRT to JSON online", "Structured, with milliseconds", "Free — no signup"]} />
      <DesignedContent data={content} route="/srt-to-json-converter" />
      <RelatedTools title="More subtitle tools" tools={(relevantRoutes["/srt-to-json-converter"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
