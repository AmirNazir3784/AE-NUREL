import { PRODUCTION_SITE_ORIGIN, validatedSiteOrigin } from "./site-origin";
import type { Tool } from "./tools";

export type FaqItem = { q: string; a: string };

// JSON-LD structured data (schema.org) so search engines can identify the site,
// the publisher and each free tool without guessing from page text alone.
// Absolute URLs use SITE_URL when set and valid, otherwise the confirmed
// production origin — schema must never disappear just because the env var
// is missing (Dec 14, 2026 SEO fix). validatedSiteOrigin rejects localhost,
// so no localhost URL can leak into production schema.
function siteOrigin(): string {
  return validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
}

export function siteJsonLd() {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": origin + "/#organization", name: "AENural", url: origin + "/", logo: origin + "/branding/aenural-icon-180.png" },
      { "@type": "WebSite", "@id": origin + "/#website", name: "AENural", url: origin + "/", publisher: { "@id": origin + "/#organization" } },
    ],
  };
}

export function toolJsonLd(tool: Tool) {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.title,
    url: origin + tool.href,
    description: tool.description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": origin + "/#organization" },
  };
}

// VideoObject data for the homepage hero video, matching the video and
// poster rendered by HomeVideo so Google can identify and index the video.
export function heroVideoJsonLd() {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "AENural AI Caption Generator Studio introduction",
    description:
      "Create and style auto captions, cut dead air, and remove filler words online with AENural AI Caption Generator Studio. Free video, audio & subtitle tools online for editors.",
    thumbnailUrl: [origin + "/videos/caption-studio-poster.jpg"],
    uploadDate: "2026-12-25T08:31:21Z",
    duration: "PT21S",
    contentUrl: origin + "/videos/caption-studio.mp4",
    embedUrl: origin + "/",
    publisher: { "@id": origin + "/#organization" },
  };
}

// FAQPage data for a tool page's visible FAQ section, so the questions and
// answers shown on the page are also available to search engines as data.
export function faqJsonLd(href: string, items: readonly FaqItem[]) {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: origin + href,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
