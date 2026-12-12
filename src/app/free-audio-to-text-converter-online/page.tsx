import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SubtitleWorkspace } from "@/features/local-asr/subtitle-workspace";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="Free Audio to Text Converter Online" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("free audio to text converter online | AENural", "free audio to text converter online for MP3, WAV, M4A, AAC, FLAC and OGG. Edit and export SRT or VTT.", "/free-audio-to-text-converter-online", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Free Audio to Text Converter Online" category="Caption Tools" categoryHref="/tools/subtitle-tools">
      <ToolHero title="Free Audio to Text Converter Online for Editable Subtitles" description="free audio to text converter online for MP3, WAV, M4A, AAC, FLAC and OGG. Edit and export SRT or VTT." kicker="CAPTION TOOLS · AUDIO TO TEXT" />
      <div style={{ maxWidth: 960, marginInline: "auto", width: "100%" }}><ToolWorkspace label="Free Audio to Text Converter Online"><SubtitleWorkspace transcript /></ToolWorkspace></div>
      <ToolShowcase ticks={[
  "MP3, WAV, M4A, AAC, FLAC, OGG",
  "Edit every cue before download",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/free-audio-to-text-converter-online" />
      <SourceWindowPromo /><MoreTools title="More caption tools and supporting pages" intro="Continue your caption workflow with the tools closest to this one." tools={(relevantRoutes["/free-audio-to-text-converter-online"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
