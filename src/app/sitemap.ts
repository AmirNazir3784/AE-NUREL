import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools";
import { PRODUCTION_SITE_ORIGIN, validatedSiteOrigin } from "@/lib/site-origin";
import { publishedPosts } from "@/content/blog/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
  // Only indexable public pages and the released tool registry belong here.
  // Preview, account, API and redirect routes deliberately stay excluded.
  const routes = [
    "/",
    "/tools",
    "/free-audio-to-text-converter-online",
    // Auto Caption Generator indexing resumed with its new content
    // (Faisal, Dec 11, 2026).
    "/auto-caption-generator",
    // Subtitle Translator is also in the tools registry below; listed
    // explicitly so it can never drop out of the sitemap (deduped).
    "/subtitle-translator-online-free",
    "/about",
    "/help",
    "/privacy",
    ...tools.map((tool) => tool.href),
  ];

  // Tool/static pages carry the date of their last real content update so
  // Google knows when to recrawl (Dec 25, 2026 homepage/tool content,
  // keyword and design bundle). Bump this constant only when page content
  // actually changes — never a daily-changing date.
  const CONTENT_UPDATED = "2026-12-25";
  // Unpublished guides (registry UNPUBLISHED_BLOG_SLUGS) are already
  // excluded by publishedPosts().
  const posts = publishedPosts();
  return [
    ...Array.from(new Set([...routes, ...(posts.length ? ["/blog"] : [])]), (route) => ({ url: origin + route, lastModified: CONTENT_UPDATED })),
    ...posts.map(post => ({ url: `${origin}/blog/${post.slug}`, lastModified: post.updatedAt ?? post.publishedAt })),
  ];
}
