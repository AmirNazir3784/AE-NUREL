import type { Metadata } from "next";
import { PRODUCTION_SITE_ORIGIN, validatedSiteOrigin } from "./site-origin";
export function pageMetadata(title: string, description: string, route: string, options?: { absoluteTitle?: boolean }): Metadata {
  const origin = validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
  // Site-wide title rule (Dec 8, 2026): every page's tab title is its H1
  // followed by " | AENural". Callers must therefore pass the page's H1
  // text as `title`. OG/Twitter titles use the same string. The old
  // tool-route "AENural | Title" prefix format is gone.
  // Exception (Dec 10, 2026, Faisal): a redesigned page with new supplied
  // content uses the content's Meta Title verbatim as the tab title, so
  // callers pass `absoluteTitle: true` and `title` is used as-is, with no
  // " | AENural" suffix added (the Meta Title already ends with it).
  const socialTitle = options?.absoluteTitle ? title : title + " | AENural";
  return {
    title: { absolute: socialTitle },
    description,
    ...(origin ? { metadataBase: new URL(origin), alternates: { canonical: origin + route } } : {}),
    openGraph: { type: "website", siteName: "AENural", locale: "en_US", title: socialTitle, description, ...(origin ? { url: origin + route, images: [{ url: origin + "/social-card.png", width: 1200, height: 630, alt: "AENural — Tools for People Who Edit" }] } : {}) },
    twitter: { card: origin ? "summary_large_image" : "summary", title: socialTitle, description, ...(origin ? { images: [origin + "/social-card.png"] } : {}) },
  };
}
