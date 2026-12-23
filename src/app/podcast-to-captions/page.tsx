import { PodcastWorkspace } from "@/features/audio-captions/podcast-workspace";
import { pageMetadata } from "@/lib/site-metadata";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { MoreTools } from "@/components/tools/more-tools";
import { relevantRoutes } from "@/lib/discovery";
import { tools } from "@/lib/tools";

export const metadata = pageMetadata("Podcast to Captions", "Turn podcast audio into timed captions.", "/podcast-to-captions");
export default function PodcastPage() { return <><PodcastWorkspace /><div style={{width:"min(92vw,1500px)",marginInline:"auto"}}><SourceWindowPromo /><MoreTools title="More caption tools and supporting pages" intro="Continue your caption workflow with the tools closest to this one." tools={(relevantRoutes["/podcast-to-captions"] ?? []).map((href) => tools.find((t) => t.href === href)!)} /></div></>; }
