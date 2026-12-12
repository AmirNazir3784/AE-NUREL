import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { SrtEditor } from "@/features/srt-editor/srt-editor";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { SrtContent } from "./srt-content";
import styles from "./page.module.css";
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
// Floating decorative chips (AI design image, Dec 10, 2026): ".SRT" and
// ".VTT" pills tilted at the tool card's top-left, and a "00:01:24" pill
// with a waveform icon at its top-right. Decorative only (aria-hidden).
// They live here, not in ToolShowcase: the current ToolShowcase ignores
// its chipA/chipB/chipC/art props and only renders the trust ticks, and
// the chips must sit on the tool card itself, not in the ticks area.
// The wrapper is the same 960px centered box as the tool frame, so the
// chips align with the card's edges. The announcement bar above the
// header in the AI hero image is NOT added: it is a site-wide header
// element, not part of this page.
export const metadata = pageMetadata("SRT editor online: free SRT file editor | AENural", "SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too.", "/srt-editor-online", { absoluteTitle: true });
export default function ToolPage() { return <ToolLayout title="Subtitle Editor" category="Subtitle Tools" categoryHref="/tools/subtitle-tools"><ToolHero title="SRT editor online: Edit SRT and VTT Subtitle Files" description="SRT editor online to edit subtitles and file text, check timing, and download a free SRT file. Check VTT too." kicker="SUBTITLE TOOLS · SUBTITLE EDITOR" /><div className={styles.heroTool}><span className={`${styles.decoChip} ${styles.decoChipMono} ${styles.heroChipVtt}`} aria-hidden="true">.VTT</span><span className={`${styles.decoChip} ${styles.decoChipMono} ${styles.heroChipSrt}`} aria-hidden="true">.SRT</span><span className={`${styles.decoChip} ${styles.decoChipMono} ${styles.heroChipTime}`} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12h2l2-7 4 14 4-14 4 14 2-7h2" /></svg>00:01:24</span><ToolWorkspace label="Subtitle Editor"><SrtEditor /></ToolWorkspace></div><ToolShowcase ticks={["Edit subtitles online", "Text and timing, with undo", "Free — no signup"]} chipA="draft.srt" chipB={null} chipC="edited.srt" art="edit" /><SrtContent /><SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={relevantRoutes["/srt-editor-online"].map((href) => tools.find((t) => t.href === href)!)} /></ToolLayout>; }
