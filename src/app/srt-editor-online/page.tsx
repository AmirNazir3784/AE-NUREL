import { RelatedTools, ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { SrtEditor } from "@/features/srt-editor/srt-editor";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { SrtContent } from "./srt-content";
// Meta title and description are Faisal's supplied content (SRT_Editor.md),
// word for word. The tab title IS the content's Meta Title (Faisal,
// Dec 10, 2026): absoluteTitle keeps the " | AENural" suffix off, because
// the Meta Title already ends with it. The hero H1 is the content's
// heading and the hero subtitle is the meta description. ToolLayout keeps
// title="Subtitle Editor" so the tools-registry lookup (JSON-LD) still
// matches; ToolHero gets the explicit kicker because the registry lookup
// by the new H1 would not find the tool.
// URL move (Faisal, Dec 10, 2026): this page moved from
// /tools/srt-editor to /srt-editor-online. NO redirects ever: the old
// route returns a 404 (see src/app/tools/srt-editor/page.tsx). The old
// folder is dead code until Faisal deletes it locally.
export const metadata = pageMetadata("SRT editor online: free SRT file editor | AENural", "SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too.", "/srt-editor-online", { absoluteTitle: true });
export default function ToolPage() { return <ToolLayout title="Subtitle Editor" category="Subtitle Tools" categoryHref="/tools/subtitle-tools"><ToolHero title="SRT editor online: Edit SRT and VTT Subtitle Files" description="SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too." kicker="SUBTITLE TOOLS · SUBTITLE EDITOR" /><ToolWorkspace label="Subtitle Editor"><SrtEditor /></ToolWorkspace><ToolShowcase ticks={["Edit subtitles online", "Text and timing, with undo", "Free — no signup"]} chipA="draft.srt" chipB={null} chipC="edited.srt" art="edit" /><SrtContent /><RelatedTools title="More subtitle tools" tools={relevantRoutes["/srt-editor-online"].map((href) => tools.find((t) => t.href === href)!)} /></ToolLayout>; }
