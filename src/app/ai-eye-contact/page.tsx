import { ToolHero, ToolLayout, ToolShowcase } from "@/components/tools/tool-layout";
import { MoreTools } from "@/components/tools/more-tools";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { ToolContent as DesignedContent } from "@/components/tools/tool-content";
import { EyeContact } from "@/features/eye-contact/eye-contact";
import { tools } from "@/lib/tools";
import { relevantRoutes } from "@/lib/discovery";
import { pageMetadata } from "@/lib/site-metadata";
import { content } from "./content-data";
// New content supplied by Faisal (Dec 11, 2026), word for word: the tab
// title IS the content's Meta Title (absoluteTitle, no suffix added), the
// hero H1 is the content's heading and the hero subtitle is the meta
// description. Moved to /ai-eye-contact (Faisal, Dec 11, 2026): new slug,
// no redirect, the old address 404s. ToolLayout
// keeps title="AI Eye Contact" so the tools-registry lookup (JSON-LD)
// still matches; the hero gets the explicit kicker. The tool box is
// widened to 960px, same as the SRT Editor / Timing Adjuster redesigns.
export const metadata = pageMetadata("AI Eye Contact Correction Tool for Video, MP4 and WebM Export | AENural", "AI eye contact correction for video. Compare original frames, adjust gaze strength, export MP4 or WebM.", "/ai-eye-contact", { absoluteTitle: true });

export default function ToolPage() {
  return (
    <ToolLayout title="AI Eye Contact" category="Video Tools" categoryHref="/tools#video-tools">
      <ToolHero title="AI Eye Contact" description="AI eye contact correction for video. Compare original frames, adjust gaze strength, export MP4 or WebM." kicker="VIDEO TOOLS · AI EYE CONTACT" />
      <EyeContact />
      <ToolShowcase ticks={[
  "Automatic correction",
  "MP4 or WebM",
  "Original resolution"
]} />
      <DesignedContent data={content} route="/ai-eye-contact" />
      <SourceWindowPromo /><MoreTools title="More video tools and supporting pages" intro="Continue your video workflow with the tools closest to this one." tools={(relevantRoutes["/ai-eye-contact"] ?? []).map((href) => tools.find((t) => t.href === href)!)} />
    </ToolLayout>
  );
}
