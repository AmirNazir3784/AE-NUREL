import type { Metadata } from "next";
import { PRODUCTION_SITE_ORIGIN, validatedSiteOrigin } from "./site-origin";
export function pageMetadata(title: string, description: string, route: string): Metadata {
  const origin = validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
  // Tool pages that live at the site root (moved out of /tools/ Dec 4, 2026).
// They get the tool title format ("AENural | Title").
// NOTE: free-audio-to-text-converter-online is NOT in the tools registry
// (tools.ts only imports autoCaptionTool from ai-tools.ts), so the registry
// cannot be used here — the moved routes are listed explicitly.
const ROOT_TOOL_ROUTES = new Set([
  "/srt-timing-adjuster",
  "/srt-merger",
  "/srt-splitter",
  "/subtitle-sync-fixer",
  "/subtitle-overlap-fixer",
  "/srt-to-vtt",
  "/vtt-to-srt",
  "/srt-to-txt",
  "/ass-to-srt",
  "/srt-to-ass",
  "/sbv-to-srt",
  "/srt-to-sbv",
  "/srt-to-mp4",
  "/video-compressor",
  "/video-cropper",
  "/free-green-screen-remover",
  "/free-audio-to-text-converter-online",
  "/auto-caption-generator",
  "/compress-video-to-10mb",
  "/reduce-video-file-size",
  "/compress-video-for-whatsapp",
]);
const toolRoute = route === "/tools" || route.startsWith("/tools/") || ROOT_TOOL_ROUTES.has(route);
  const socialTitle = toolRoute ? "AENural | " + title : title + " | AENural";
  return {
    title: route === "/" || toolRoute ? { absolute: socialTitle } : title, description,
    ...(origin ? { metadataBase: new URL(origin), alternates: { canonical: origin + route } } : {}),
    openGraph: { type: "website", siteName: "AENural", locale: "en_US", title: socialTitle, description, ...(origin ? { url: origin + route, images: [{ url: origin + "/social-card.png", width: 1200, height: 630, alt: "AENural — Tools for People Who Edit" }] } : {}) },
    twitter: { card: origin ? "summary_large_image" : "summary", title: socialTitle, description, ...(origin ? { images: [origin + "/social-card.png"] } : {}) },
  };
}
