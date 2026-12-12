import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { VttToSrtConverter } from "@/features/vtt-to-srt/vtt-to-srt";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /vtt-to-srt (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="VTT to SRT Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("VTT to SRT converter online, free for YouTube and Premiere Pro", "VTT to SRT converter online free: convert a WebVTT file for YouTube and Premiere Pro, then download.", "/vtt-to-srt", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="VTT to SRT Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="VTT to SRT Converter Online" description="VTT to SRT converter online free: convert a WebVTT file for YouTube and Premiere Pro, then download." kicker="SUBTITLE TOOLS · VTT TO SRT" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="VTT to SRT Converter"><VttToSrtConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert VTT to SRT online", "Text and timing kept", "Free — no signup"]} />
      <DesignedContent data={content} route="/vtt-to-srt" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/vtt-to-srt"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
