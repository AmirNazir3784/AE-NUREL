import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SbvToSrtConverter } from "@/features/sbv-to-srt/sbv-to-srt";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /sbv-to-srt (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="SBV to SRT Converter" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("SBV to SRT converter YouTube captions subtitle format SubRip", "SBV to SRT converter for YouTube captions, SubViewer subtitle timestamps, UTF-8 files and SRT download.", "/sbv-to-srt", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="SBV to SRT Converter" category="Subtitle Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="SBV to SRT converter for YouTube captions" description="SBV to SRT converter for YouTube captions, SubViewer subtitle timestamps, UTF-8 files and SRT download." kicker="SUBTITLE TOOLS · SBV TO SRT" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="SBV to SRT Converter"><SbvToSrtConverter /></ToolWorkspace></div>
      <ToolShowcase ticks={["Convert SBV to SRT online", "Exact timing kept", "Free — no signup"]} />
      <DesignedContent data={content} route="/sbv-to-srt" />
      <SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={(relevantRoutes["/sbv-to-srt"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
