import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { SrtTranslator } from "@/features/srt-translator/srt-translator";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
export const metadata = pageMetadata("SRT Translator Online — Translate Subtitles, Keep Timings | AENural",
  "Translate an SRT subtitle file into 100 languages online for free. Cue numbers and timestamps stay exactly the same, translated accurately with Gemini AI.",
  "/subtitle-translator-online-free", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Subtitle Translator" category="Subtitle Tools" categoryHref="/tools">
      <ToolHero title="Subtitle Translator: Translate Subtitles Into Another Language"
        description="Translate an SRT subtitle file into 100 languages online for free. Cue numbers and timestamps stay exactly the same, translated accurately with Gemini AI."
        kicker="SUBTITLE TOOLS · SUBTITLE TRANSLATOR" />
      <div style={{ maxWidth: 1180, marginInline: "auto", width: "100%" }}>
        <ToolWorkspace label="Subtitle Translator"><SrtTranslator /></ToolWorkspace></div>
      <ToolShowcase ticks={["Translate SRT subtitles online", "Timings stay unchanged", "Free — no signup"]} />
      <DesignedContent data={content} route="/subtitle-translator-online-free" />
      <MoreTools title="More subtitle tools and supporting pages"
        intro="Continue your subtitle workflow with the tools closest to this one."
        tools={(relevantRoutes["/subtitle-translator-online-free"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
