import { RelatedTools, ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { SrtEditor } from "@/features/srt-editor/srt-editor";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { SrtContent } from "./srt-content";
export const metadata = pageMetadata("Subtitle Editor", "SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too.", "/tools/srt-editor");
export default function ToolPage() { return <ToolLayout title="Subtitle Editor" category="Subtitle Tools" categoryHref="/tools/subtitle-tools"><ToolHero title="Subtitle Editor" description="Edit SRT or VTT subtitle text and timing, with undo and redo." /><ToolWorkspace label="Subtitle Editor"><SrtEditor /></ToolWorkspace><ToolShowcase ticks={["Edit subtitles online", "Text and timing, with undo", "Free — no signup"]} chipA="draft.srt" chipB={null} chipC="edited.srt" art="edit" /><SrtContent /><RelatedTools title="More subtitle tools" tools={relevantRoutes["/tools/srt-editor"].map((href) => tools.find((t) => t.href === href)!)} /></ToolLayout>; }
