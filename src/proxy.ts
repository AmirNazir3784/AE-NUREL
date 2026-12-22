import type { NextRequest } from "next/server";

/**
 * Old /tools/<tool> addresses are permanently gone (Dec 22, 2026).
 * Tools now live at root slugs (e.g. /srt-merger), and the All Tools
 * page itself (/tools) is unaffected — the matcher requires at least
 * one path segment after /tools. A 410 tells Google the old addresses
 * will never come back, so they drop out of the index faster than 404.
 */
export function proxy(_request: NextRequest) {
  return new Response("Gone", {
    status: 410,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

export const config = {
  matcher: "/tools/:path+",
};
