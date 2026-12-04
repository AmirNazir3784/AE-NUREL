import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["better-auth", "mysql2", "nodemailer", "kysely"],
  outputFileTracingExcludes: { "/*": ["./.aenural-local/**/*", "./artifacts/**/*", "./references/Audio/**/*", "./references/audio/**/*"] },
  // Avoid repeated multi-second cache compactions on the owner's Windows disk.
  // Compilation remains cached in memory while dev runs. SSD users can opt in.
  experimental: { turbopackFileSystemCacheForDev: process.platform !== "win32" || process.env.AENURAL_DEV_DISK_CACHE === "1" },
  // Separate opt-in loopback QA instance; ordinary development/production stay unchanged.
  ...(process.env.NODE_ENV === "development" && process.env.AENURAL_HYBRID_QA === "1" ? { distDir: ".next-hybrid-dev" } : {}),
  // Naveed (Dec 4, 2026): 21 tool pages moved from /tools/<slug> to
  // /<slug> (slugs unchanged). Permanent (301) redirects keep old links,
  // bookmarks and search results working. The 8 Google-indexed tools are
  // NOT redirected — they stay at /tools/<slug>.
  async redirects() {
    return [
      { source: "/tools/srt-timing-adjuster", destination: "/srt-timing-adjuster", permanent: true },
      { source: "/tools/srt-merger", destination: "/srt-merger", permanent: true },
      { source: "/tools/srt-splitter", destination: "/srt-splitter", permanent: true },
      { source: "/tools/subtitle-sync-fixer", destination: "/subtitle-sync-fixer", permanent: true },
      { source: "/tools/subtitle-overlap-fixer", destination: "/subtitle-overlap-fixer", permanent: true },
      { source: "/tools/srt-to-vtt", destination: "/srt-to-vtt", permanent: true },
      { source: "/tools/vtt-to-srt", destination: "/vtt-to-srt", permanent: true },
      { source: "/tools/srt-to-txt", destination: "/srt-to-txt", permanent: true },
      { source: "/tools/ass-to-srt", destination: "/ass-to-srt", permanent: true },
      { source: "/tools/srt-to-ass", destination: "/srt-to-ass", permanent: true },
      { source: "/tools/sbv-to-srt", destination: "/sbv-to-srt", permanent: true },
      { source: "/tools/srt-to-sbv", destination: "/srt-to-sbv", permanent: true },
      { source: "/tools/srt-to-mp4", destination: "/srt-to-mp4", permanent: true },
      { source: "/tools/video-compressor", destination: "/video-compressor", permanent: true },
      { source: "/tools/video-cropper", destination: "/video-cropper", permanent: true },
      { source: "/tools/free-green-screen-remover", destination: "/free-green-screen-remover", permanent: true },
      { source: "/tools/free-audio-to-text-converter-online", destination: "/free-audio-to-text-converter-online", permanent: true },
      { source: "/tools/auto-caption-generator", destination: "/auto-caption-generator", permanent: true },
      { source: "/tools/compress-video-to-10mb", destination: "/compress-video-to-10mb", permanent: true },
      { source: "/tools/reduce-video-file-size", destination: "/reduce-video-file-size", permanent: true },
      { source: "/tools/compress-video-for-whatsapp", destination: "/compress-video-for-whatsapp", permanent: true },
    ];
  },
  // Product videos change rarely: let browsers keep them for 30 days and the CDN for a year,
  // instead of re-downloading ~3 MB per video on repeat visits.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Limit embedding and document injection without restricting the
          // speech/video workers, WASM, model downloads or caption exports.
          // Step 5 (S5-18): style-src is tightened to same-origin plus the
          // inline styles the app already uses ('unsafe-inline' preserves
          // every current style= attribute and styled-jsx block; no
          // external stylesheet exists in the tree). script-src /
          // default-src are deliberately NOT set here yet: Next.js App
          // Router streams inline RSC scripts and the caption studio
          // compiles WASM, so a script-src without a per-request nonce
          // (or 'wasm-unsafe-eval') would break the app. Tightening
          // script-src needs nonce-based CSP via middleware plus a full
          // `next build` and a caption-studio regression pass — tracked
          // as follow-up, not silently dropped (see
          // tests/security-hardening.test.mjs).
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "production" ? "; upgrade-insecure-requests" : "") },
          ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
        ],
      },
      {
        source: "/videos/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, s-maxage=31536000, stale-while-revalidate=86400" },
        ],
      },
      { source: "/images/caption-studio/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/models/eye-contact/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/api/membership/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/api/auth/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" },{key:"Referrer-Policy",value:"no-referrer"}] },
      { source: "/reset-password", headers: [{ key: "Referrer-Policy", value: "no-referrer" },{key:"Cache-Control",value:"private, no-store"}] },
      ...["/account/:path*", "/sign-in", "/sign-up", "/verify-email", "/forgot-password"].map(source => ({ source, headers: [{ key: "Cache-Control", value: "private, no-store" }] })),
    ];
  },
};

export default nextConfig;
