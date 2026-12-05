"use client";
import { useState } from "react";
import { signInWithGoogle } from "./member-client";

// The official multicolour Google "G" logo (inline SVG, not a generic
// icon), shared by every "Continue with Google" button on the site.
export function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

// "Continue with Google" button. Starts the Google OAuth flow and
// navigates to Google's sign-in page; Google sends the user back to
// callbackURL. While the redirect is pending the button is disabled
// and shows "Please wait…". On error it calls onError (the caller
// shows the message in its own notice area) instead of navigating.
// callbackURL may be a function so it is read at click time (the
// button is a client component, but reading location during render
// would break server-side rendering). Inline styles use the site's
// theme variables so the same button looks right in the sign-in form
// and in the Source Window popup, in both light and dark themes.
export function GoogleSignInButton({ callbackURL, onError, disabled }: { callbackURL: string | (() => string); onError?: (message: string) => void; disabled?: boolean }) {
  const [pending, setPending] = useState(false);
  const busy = pending || !!disabled;
  async function start() {
    if (busy) return;
    setPending(true);
    try {
      await signInWithGoogle(typeof callbackURL === "function" ? callbackURL() : callbackURL);
    } catch (failure) {
      setPending(false);
      onError?.(failure instanceof Error ? failure.message : "Please try again.");
    }
  }
  return (
    <button
      type="button"
      onClick={start}
      disabled={busy}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        padding: "12px 16px",
        borderRadius: 10,
        border: "1px solid var(--border-strong)",
        background: "var(--surface)",
        color: "var(--foreground)",
        fontSize: 15,
        fontWeight: 600,
        cursor: busy ? "wait" : "pointer",
      }}
    >
      <GoogleLogo />
      {pending ? "Please wait…" : "Continue with Google"}
    </button>
  );
}
