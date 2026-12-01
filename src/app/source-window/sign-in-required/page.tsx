import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Sign in to continue download — AENural Source Window",
  description:
    "Sign in with your free AENural account to download Source Window for Premiere Pro.",
};

export default function SignInRequiredPage() {
  // HIDDEN (Dec 1, 2026): same as the Source Window page — restore
  // together with it by deleting this notFound() call.
  notFound();
  return (
    <main
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 16px",
        background: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: "32px 28px",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            margin: "0 0 12px",
            fontSize: 28,
            lineHeight: 1.25,
            fontWeight: 700,
          }}
        >
          Sign in to continue download
        </h1>
        <p
          style={{
            margin: "0 0 24px",
            fontSize: 16,
            lineHeight: 1.6,
            color: "var(--muted)",
          }}
        >
          Source Window is free. Sign in with your free AENural account to
          download the extension for Premiere Pro (v0.6.10, 249 MB).
        </p>
        <Link
          href="/sign-in"
          style={{
            display: "inline-block",
            padding: "12px 28px",
            borderRadius: 999,
            background: "#0f172a",
            color: "#fff",
            fontWeight: 600,
            fontSize: 16,
            textDecoration: "none",
          }}
        >
          Sign in
        </Link>
        <div style={{ marginTop: 16 }}>
          <Link
            href="/source-window"
            style={{ color: "var(--muted)", fontSize: 15 }}
          >
            Back to Source Window
          </Link>
        </div>
        <p
          style={{
            margin: "24px 0 0",
            fontSize: 14,
            lineHeight: 1.5,
            color: "var(--muted)",
          }}
        >
          After signing in, return to the Source Window page and click
          Download again.
        </p>
      </div>
    </main>
  );
}
