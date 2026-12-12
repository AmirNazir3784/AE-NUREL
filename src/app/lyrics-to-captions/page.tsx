import { ToolHero, ToolLayout, ToolShowcase } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { AudioCaptionWorkspace } from "@/features/audio-captions/podcast-workspace";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /lyrics-to-captions (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="Lyrics to Captions" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Lyrics to Captions Generator, Song to SRT and VTT | MP3 WAV", "Lyrics to captions generator for song to SRT or VTT, MP3 to subtitles, timed lyrics and lyric video captions.", "/lyrics-to-captions", { absoluteTitle: true });

export const dynamic = "force-dynamic";

export default function ToolPage() {
  return (
    <ToolLayout title="Lyrics to Captions" category="Caption Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="Lyrics to Captions: Turn a Song into Timed Subtitles" description="Lyrics to captions generator for song to SRT or VTT, MP3 to subtitles, timed lyrics and lyric video captions." kicker="CAPTION TOOLS · LYRICS TO CAPTIONS" />
      <AudioCaptionWorkspace kind="lyrics" />
      <ToolShowcase ticks={[
  "MP3 / WAV",
  "Phrase captions",
  "Editable captions"
]} />
      <DesignedContent data={content} route="/lyrics-to-captions" />
      <SourceWindowPromo /><MoreTools title="More caption tools and supporting pages" intro="Continue your caption workflow with the tools closest to this one." tools={(relevantRoutes["/lyrics-to-captions"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
