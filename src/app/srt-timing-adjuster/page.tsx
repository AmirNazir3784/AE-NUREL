import { ToolHero, ToolLayout, ToolShowcase, ToolWorkspace } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { SrtTimingAdjuster } from "@/features/srt-timing-adjuster/srt-timing-adjuster";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { SrtContent } from "./srt-content";
import styles from "./page.module.css";
// Meta title and description are Faisal's supplied content
// (SRT_Timing_Adjuster__1.md), word for word. The tab title IS the
// content's Meta Title (Faisal, Dec 10, 2026): absoluteTitle keeps the
// " | AENural" suffix off, because the Meta Title already ends with it.
// The MD writes "online| AENural" (no space before |); the spaced version
// is used here because it matches the site pattern and the supplied design
// file's <title>. The hero H1 is the content's heading and the hero
// subtitle is the meta description. ToolLayout keeps title="SRT Timing
// Adjuster" so the tools-registry lookup (JSON-LD) still matches;
// ToolHero gets the explicit kicker because the registry lookup by the
// new H1 would not find the tool.
// URL unchanged (Faisal, Dec 11, 2026): the page stays at
// /srt-timing-adjuster. No redirect. The tool box is widened from 760px
// to 960px for this page only (same pattern as the SRT Editor).
// Design (Faisal, Dec 11, 2026): the supplied design file's teal accent
// maps to AENural blue, and its dark section 04 and dark section 05 code
// panels are LIGHT, per the blue/white-only rule (Faisal, Dec 10, 2026).
export const metadata = pageMetadata("SRT timing adjuster online: subtitle shifter, shift SRT timing online | AENural", "SRT timing adjuster online to shift subtitle timing, adjust subtitle delay, and fix subtitle delay with a time shift.", "/srt-timing-adjuster", { absoluteTitle: true });
export default function ToolPage() { return <ToolLayout title="SRT Timing Adjuster" category="Subtitle Tools" categoryHref="/tools/subtitle-tools"><ToolHero title="SRT timing adjuster: fix a constant subtitle delay" description="SRT timing adjuster online to shift subtitle timing, adjust subtitle delay, and fix subtitle delay with a time shift." kicker="SUBTITLE TOOLS · SRT TIMING ADJUSTER" /><div className={styles.heroTool}><ToolWorkspace label="SRT Timing Adjuster"><SrtTimingAdjuster /></ToolWorkspace></div><ToolShowcase ticks={["Shift SRT timing online", "Part-second precision", "Free — no signup"]} chipA="late.srt" chipB={null} chipC="on-time.srt" art="shift" /><SrtContent /><SourceWindowPromo /><MoreTools title="More subtitle tools and supporting pages" intro="Continue your subtitle workflow with the tools closest to this one." tools={relevantRoutes["/srt-timing-adjuster"].map((href) => tools.find((t) => t.href === href)!)} /></ToolLayout>; }
