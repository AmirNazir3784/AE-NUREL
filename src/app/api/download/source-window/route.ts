import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { membershipEnabled } from "@/lib/membership-config";
import { memberFromHeaders } from "@/lib/member-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE_NAME = "AENural_Premiere_0.6.10.exe";

// HIDDEN (Dec 7, 2026): the setup file is being updated, so the download
// is blocked until the new setup file is ready. The /source-window page
// shows a "Coming Soon" page instead (not a 404). Set back to false only
// when the new setup file is ready and the full page is restored.
const SOURCE_WINDOW_HIDDEN = true;

// The installer lives in a PRIVATE folder outside the web root — never in public/.
// That way there is no direct URL for the file and no folder listing to browse.
// Set SOURCE_WINDOW_ZIP_PATH in hPanel to the absolute file path on the server.
// NOTE: the env var keeps its old name (SOURCE_WINDOW_ZIP_PATH) but it now
// points to the setup installer .exe, not a ZIP (switched Dec 4, 2026).
// Local dev fallback: <project>/private/downloads/<file> (gitignored).
function candidatePaths(): string[] {
  const paths: string[] = [];
  if (process.env.SOURCE_WINDOW_ZIP_PATH) paths.push(process.env.SOURCE_WINDOW_ZIP_PATH);
  paths.push(join(process.cwd(), "private", "downloads", FILE_NAME));
  return paths;
}

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };
  if (SOURCE_WINDOW_HIDDEN) {
    return Response.json({ message: "Not found." }, { status: 404, headers });
  }
  if (!membershipEnabled()) {
    return Response.json({ message: "Account services are unavailable." }, { status: 404, headers });
  }
  // Route 1 (confirmed): sign in first, then download. Free product, so
  // sign-in is the only gate here. A paid product adds a license check
  // after this step (sign in -> pay -> download).
  const member = await memberFromHeaders(request.headers);
  if (!member) {
    // Send signed-out visitors to a short interstitial that explains the
    // download needs a free sign-in, instead of dropping them on the
    // sign-in page with no context. Use the public site URL: request.url
    // can be the server's internal address (e.g. 0.0.0.0:3000) behind a
    // reverse proxy, which would send visitors to a broken address.
    const siteUrl = process.env.SITE_URL ?? process.env.BETTER_AUTH_URL;
    const interstitialUrl = siteUrl
      ? new URL("/source-window/sign-in-required", siteUrl)
      : new URL("/source-window/sign-in-required", request.url);
    return Response.redirect(interstitialUrl, 302);
  }
  for (const filePath of candidatePaths()) {
    try {
      const info = await stat(filePath);
      const stream = Readable.toWeb(createReadStream(filePath));
      return new Response(stream, {
        headers: {
          ...headers,
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${FILE_NAME}"`,
          "Content-Length": String(info.size),
        },
      });
    } catch {
      // Try the next candidate path.
    }
  }
  console.error("[download/source-window] installer not found in any candidate path.");
  return Response.json(
    { message: "The download is not available right now. Please try again later." },
    { status: 503, headers }
  );
}

