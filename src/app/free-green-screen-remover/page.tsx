import { ToolHero, ToolLayout, ToolShowcase } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { GreenScreenRemover } from "@/features/green-screen-remover/green-screen-remover";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. URL unchanged — no slug change, no redirect. ToolLayout
// keeps title="Free Green Screen Remover" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("Free Green Screen Remover Online for Video Backgrounds", "Free green screen remover online for video background removal, chroma key and transparent PNG export.", "/free-green-screen-remover", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="Free Green Screen Remover" category="Video Tools" categoryHref="/tools#video-tools">
      <header className="aen-tool-hero aen-tool-hero-compact"><span className="aen-tool-kicker">VIDEO TOOLS · GREEN SCREEN REMOVER</span><h1>Free <span className="aen-hero-accent">Green Screen</span> Remover</h1><p className="aen-hero-subhead">Change Your Video Background Online</p><p>Free green screen remover online for video background removal, chroma key and transparent PNG export.</p></header>
      <GreenScreenRemover />
      <ToolShowcase ticks={[
  "Green screen",
  "Video + PNG export",
  "Free — no signup"
]} />
      <DesignedContent data={content} route="/free-green-screen-remover" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/free-green-screen-remover"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
