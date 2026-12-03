// POST /api/premiere/auth/device/start (public).
//
// Called when the user enters their email and clicks "Continue with this
// email" in Premiere Pro. Returns the pairing codes: the opaque
// device_code (kept by the extension for polling) and the 10-character
// user_code (shown in the panel for the user to approve on the website).
//
// Public on purpose: the caller is signed out by definition — pairing is
// how they sign in. The membership gate (404 when the account system is
// off) is deliberately NOT applied here: a signed-out user starting
// pairing must not be blocked. The database being unavailable still
// answers 503, like the other API routes. No token is returned here:
// tokens are issued only after the website user approves the code.
import { validatedSiteOrigin, PRODUCTION_SITE_ORIGIN } from "@/lib/site-origin";
import {
  premiereJson,
  premiereOptions,
  premiereErrorResponse,
  premiereClientIp,
  readPremiereBody,
} from "@/lib/premiere-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return premiereOptions();
}

export async function POST(request: Request) {
  try {
    // Per-IP throttle (defence-in-depth, same helper the membership
    // routes use): 10 pairing starts per minute per IP. No header means
    // no throttle rather than one shared bucket for everyone.
    const ip = premiereClientIp(request);
    if (ip) {
      const { checkAnonymousRouteLimit } = await import(
        "../../../../../../../server/membership/pending-verification.mjs"
      );
      if (!checkAnonymousRouteLimit(`premiere-device-start:${ip}`, { max: 10 })) {
        return premiereJson(
          { message: "Too many requests. Please wait a minute and try again.", code: "RATE_LIMIT" },
          429,
        );
      }
    }
    const body = await readPremiereBody(request);
    const { startDevicePairing } = await import(
      "../../../../../../../server/membership/premiere.mjs"
    );
    const { membershipDatabase } = await import(
      "../../../../../../../server/membership/database.mjs"
    );
    const { db } = await membershipDatabase();
    const origin = validatedSiteOrigin(process.env.SITE_URL) ?? PRODUCTION_SITE_ORIGIN;
    const result = await startDevicePairing(db, {
      hubId: body.hub_id,
      email: body.email,
      origin,
    });
    return premiereJson(result);
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
