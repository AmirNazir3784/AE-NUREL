import type { Metadata } from "next";
import { PRODUCTION_SITE_ORIGIN, validatedSiteOrigin } from "./site-origin";
import { tools } from "./tools";
export function pageMetadata(title: string, description: string, route: string): Metadata {
  const origin = validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
  const toolRoute = route === "/tools" || route.startsWith("/tools/") || tools.some((tool) => tool.href === route);
  const socialTitle = toolRoute ? "AENural | " + title : title + " | AENural";
  return {
    title: route === "/" || toolRoute ? { absolute: socialTitle } : title, description,
    ...(origin ? { metadataBase: new URL(origin), alternates: { canonical: origin + route } } : {}),
    openGraph: { type: "website", siteName: "AENural", locale: "en_US", title: socialTitle, description, ...(origin ? { url: origin + route, images: [{ url: origin + "/social-card.png", width: 1200, height: 630, alt: "AENural — Tools for People Who Edit" }] } : {}) },
    twitter: { card: origin ? "summary_large_image" : "summary", title: socialTitle, description, ...(origin ? { images: [origin + "/social-card.png"] } : {}) },
  };
}
