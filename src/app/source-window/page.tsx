import { pageMetadata } from "@/lib/site-metadata";

// HIDDEN (Dec 7, 2026): the Source Window setup file is being updated.
// The page shows a "Coming Soon" message until the new setup file is
// ready. The download route is blocked separately (see
// src/app/api/download/source-window/route.ts). This page is excluded
// from the sitemap and from indexing (robots index: false) while it is
// in this state. Restore the full page when the new setup file is ready.
export const metadata = {
  ...pageMetadata("Source Window — Coming Soon", "AENural Source Window for Premiere Pro is coming soon. We're updating the setup file — the new version will be available shortly.", "/source-window"),
  robots: { index: false, follow: false },
};

export default function SourceWindowPage() {
  return (
    <main id="main-content" className="aen-product-page">
      <div className="aen-wrap">
        <section
          style={{
            minHeight: "70vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "96px 16px",
          }}
        >
          <p
            style={{
              margin: "0 0 16px",
              fontSize: 12,
              letterSpacing: ".1em",
              textTransform: "uppercase",
              color: "var(--muted)",
            }}
          >
            AENural Source Window
          </p>
          <h1
            style={{
              margin: "0 0 16px",
              fontSize: "clamp(42px, 5.2vw, 66px)",
              fontWeight: 800,
              letterSpacing: "-.035em",
              lineHeight: 1.04,
              color: "var(--foreground)",
            }}
          >
            Coming Soon
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 17,
              lineHeight: 1.6,
              color: "var(--muted)",
              maxWidth: 520,
            }}
          >
            We&rsquo;re updating the Source Window setup file. The new version will be available soon &mdash; check back in a bit.
          </p>
        </section>
      </div>
    </main>
  );
}
