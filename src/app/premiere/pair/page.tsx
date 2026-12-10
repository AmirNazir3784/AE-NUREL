// GET /premiere/pair — approve (or decline) a Premiere Pro pairing.
//
// The extension opens this page after the user enters their email in
// Premiere Pro, with ?code=<10-char user_code>&email=<email>. The page
// shows the code so the user can match it with the one in Premiere, then:
//
//   * Signed out -> a sign-in prompt (the existing /sign-in flow is
//     reused; it has no return parameter, so after signing in the user
//     comes back to this page with the browser back button).
//   * Signed in  -> Approve / Decline buttons. Approval verifies the
//     code is still pending and unexpired, then sets user_id to the
//     signed-in user and status to "approved" — only then can the
//     extension poll for tokens. Decline marks it "declined".
//
// Approval and decline are Server Actions in this file (not a new
// public API route) so the API surface stays exactly as specced.
// NOT in the sitemap: this is a user-specific pairing page, like
// sign-in/checkout. robots: noindex.
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { membershipEnabled } from "@/lib/membership-config";
import { memberFromHeaders } from "@/lib/member-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connect Premiere Pro",
  description:
    "Approve the pairing code from Premiere Pro to connect the AE Nural extension to your AENural account.",
  openGraph: { title: "Connect Premiere Pro | AENural" },
  twitter: { title: "Connect Premiere Pro | AENural" },
  robots: { index: false, follow: false },
};

type PairParams = { code?: string; email?: string; result?: string };

async function approveAction(formData: FormData) {
  "use server";
  const code = String(formData.get("code") || "").trim();
  const member = await memberFromHeaders(await headers());
  if (!member) redirect("/sign-in");
  const { membershipDatabase } = await import(
    "../../../../server/membership/database.mjs"
  );
  const { approveDeviceCode } = await import(
    "../../../../server/membership/premiere.mjs"
  );
  const { db } = await membershipDatabase();
  try {
    await approveDeviceCode(db, { userCode: code, userId: member.id });
  } catch {
    redirect(`/premiere/pair?code=${encodeURIComponent(code)}&result=error`);
  }
  redirect(`/premiere/pair?code=${encodeURIComponent(code)}&result=approved`);
}

async function declineAction(formData: FormData) {
  "use server";
  const code = String(formData.get("code") || "").trim();
  const member = await memberFromHeaders(await headers());
  if (!member) redirect("/sign-in");
  const { membershipDatabase } = await import(
    "../../../../server/membership/database.mjs"
  );
  const { declineDeviceCode } = await import(
    "../../../../server/membership/premiere.mjs"
  );
  const { db } = await membershipDatabase();
  try {
    await declineDeviceCode(db, { userCode: code, userId: member.id });
  } catch {
    redirect(`/premiere/pair?code=${encodeURIComponent(code)}&result=error`);
  }
  redirect(`/premiere/pair?code=${encodeURIComponent(code)}&result=declined`);
}

export default async function PremierePairPage({
  searchParams,
}: {
  searchParams: Promise<PairParams>;
}) {
  const params = await searchParams;
  const code = (params.code || "").trim().toUpperCase();
  const email = (params.email || "").trim();
  const result = params.result || "";

  if (!membershipEnabled()) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          Pairing is unavailable right now
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Account services are unavailable. Please try again shortly.
        </p>
      </main>
    );
  }

  // After an action, show the outcome without re-reading the code
  // (an approved code is no longer "pending", so a lookup would fail).
  if (result === "approved") {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          Premiere Pro is connected
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Your AENural account is now linked to Premiere Pro. Go back to
          Premiere Pro — it will sign in automatically.
        </p>
      </main>
    );
  }
  if (result === "declined") {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          Pairing declined
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Premiere Pro was not connected to your account. You can start a
          new pairing from Premiere Pro whenever you like.
        </p>
      </main>
    );
  }
  if (result === "error") {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          This pairing code could not be used
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          The code may have expired (codes last 10 minutes) or already been
          used. Start a new pairing from Premiere Pro to get a fresh code.
        </p>
      </main>
    );
  }

  // Look up the pending code so the page can show it and its email.
  let pending: { user_code: string; email: string } | null = null;
  if (code || email) {
    const { membershipDatabase } = await import(
      "../../../../server/membership/database.mjs"
    );
    const { findPendingDeviceCode } = await import(
      "../../../../server/membership/premiere.mjs"
    );
    const { db } = await membershipDatabase();
    try {
      const row = await findPendingDeviceCode(db, { userCode: code || undefined, email: email || undefined });
      if (row) pending = { user_code: row.user_code, email: row.email };
    } catch {
      pending = null;
    }
  }

  if (!pending) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          No pairing code found
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          {code || email
            ? "This pairing code has expired (codes last 10 minutes) or was already used. Start a new pairing from Premiere Pro to get a fresh code."
            : "Open this page from Premiere Pro after entering your email there, and your pairing code will appear here."}
        </p>
      </main>
    );
  }

  const member = await memberFromHeaders(await headers());
  const shownCode = pending.user_code;

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
          Connect Premiere Pro
        </h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-300">
          Premiere Pro is asking to connect to your AENural account
          {pending.email ? (
            <>
              {" "}
              for <span className="font-medium text-neutral-900 dark:text-neutral-50">{pending.email}</span>
            </>
          ) : null}
          . Check the code below matches the one shown in Premiere Pro,
          then approve it.
        </p>

        <p className="mt-6 text-center font-mono text-4xl font-bold tracking-[0.3em] text-neutral-900 dark:text-neutral-50">
          {shownCode}
        </p>
        <p className="mt-2 text-center text-sm text-neutral-500 dark:text-neutral-400">
          This code expires after 10 minutes.
        </p>

        {member ? (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <form action={approveAction} className="flex-1">
              <input type="hidden" name="code" value={shownCode} />
              <button
                type="submit"
                className="w-full rounded-lg bg-teal-600 px-4 py-3 font-medium text-white transition hover:bg-teal-700"
              >
                Approve and connect
              </button>
            </form>
            <form action={declineAction} className="flex-1">
              <input type="hidden" name="code" value={shownCode} />
              <button
                type="submit"
                className="w-full rounded-lg border border-neutral-300 px-4 py-3 font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                Decline
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-8">
            <Link
              href="/sign-in"
              className="block w-full rounded-lg bg-teal-600 px-4 py-3 text-center font-medium text-white transition hover:bg-teal-700"
            >
              Sign in to approve
            </Link>
            <p className="mt-3 text-center text-sm text-neutral-500 dark:text-neutral-400">
              Sign in (or create a free account), then come back to this
              page to approve the code.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
