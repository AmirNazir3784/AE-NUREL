// GET /api/premiere/hub/releases/latest?hub_id=...&version=... (public).
//
// The extension polls this every 5 minutes to check for a newer hub
// release. Returns `{ "release": null }` when the extension is up to
// date (or the hub is unknown); otherwise returns the release object
// `{ hub_id, version, download_url, sha256, size }`.
//
// TODO (installer step): no Windows installer `.exe` exists yet, so
// this endpoint always returns `{ "release": null }` for now. When the
// installer is built and hosted under https://aenural.com/downloads/…,
// wire its metadata in here: look up the latest release for `hub_id`
// (from a releases table or a server-side constant — do NOT fetch it
// from an untrusted source at request time), compare its version to the
// `version` query parameter, and return the release object with the
// real `download_url`, `sha256`, and `size` (bytes). The validation in
// server/membership/premiere.mjs (`validateReleaseQuery`) already
// rejects bad hub_id/version values with a 400.
import {
  premiereJson,
  premiereOptions,
  premiereErrorResponse,
  premiereClientIp,
} from "@/lib/premiere-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return premiereOptions();
}

export async function GET(request: Request) {
  try {
    const ip = premiereClientIp(request);
    if (ip) {
      const { checkAnonymousRouteLimit } = await import(
        "../../../../../../../server/membership/pending-verification.mjs"
      );
      if (!checkAnonymousRouteLimit(`premiere-hub-releases:${ip}`, { max: 60 })) {
        return premiereJson(
          { message: "Too many requests. Please wait a minute and try again.", code: "RATE_LIMIT" },
          429,
        );
      }
    }
    const { searchParams } = new URL(request.url);
    const { validateReleaseQuery } = await import(
      "../../../../../../../server/membership/premiere.mjs"
    );
    // No installer release exists yet — validateReleaseQuery returns
    // `{ release: null }` until the installer step wires real metadata
    // in (see the TODO in the header).
    return premiereJson(
      validateReleaseQuery(searchParams.get("hub_id"), searchParams.get("version")),
    );
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
