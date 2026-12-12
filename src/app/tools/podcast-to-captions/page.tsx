import { notFound } from "next/navigation";
import { PodcastWorkspace } from "@/features/audio-captions/podcast-workspace";
import { pageMetadata } from "@/lib/site-metadata";
import { SourceWindowPromo } from "@/components/tools/source-window-promo";
import { MoreTools } from "@/components/tools/more-tools";
import { relevantRoutes } from "@/lib/discovery";
import { tools } from "@/lib/tools";

export const metadata = { ...pageMetadata("Podcast to Captions", "Development preview of the podcast caption workflow.", "/tools/podcast-to-captions"), robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function PodcastPage() { if (process.env.NODE_ENV !== "development") notFound(); return <><PodcastWorkspace /><div style={{maxWidth:1200,marginInline:"auto",paddingInline:16}}><SourceWindowPromo /><MoreTools title="More caption tools and supporting pages" intro="Continue your caption workflow with the tools closest to this one." tools={(relevantRoutes["/tools/podcast-to-captions"] ?? []).map((href) => tools.find((t) => t.href === href)!)} /></div></>; }
