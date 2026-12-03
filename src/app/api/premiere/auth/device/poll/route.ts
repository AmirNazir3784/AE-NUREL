// POST /api/premiere/auth/device/poll (public).
//
// Polled every 5 seconds by the extension until the pairing is approved,
// declined, or expired.
//   * pending  -> { "status": "pending" }
//   * approved -> { "status": "approved", "access_token", "refresh_token" }
//   * declined or expired -> { "status": "declined" }
//
// Public on purpose (same reason as device/start): the caller is signed
// out and pairing is how they sign in. Tokens are issued here only after
// the website user approved the code — never on email alone.
//
// Note: each approved poll mints a fresh session (the device-code table
// has no "consumed" state in the spec). The extension must stop polling
// after the first approved response, as the spec flow requires; a lost
// response that is re-polled simply creates a second session for the
// same user, and either refresh token stays valid until logout.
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
    // The extension polls every 5 seconds (12/min), so the per-IP
    // throttle is 60/min — the same bound the membership routes use for
    // anonymous status checks. No header means no throttle.
    const ip = premiereClientIp(request);
    if (ip) {
      const { checkAnonymousRouteLimit } = await import(
        "../../../../../../../server/membership/pending-verification.mjs"
      );
      if (!checkAnonymousRouteLimit(`premiere-device-poll:${ip}`, { max: 60 })) {
        return premiereJson(
          { message: "Too many requests. Please wait a minute and try again.", code: "RATE_LIMIT" },
          429,
        );
      }
    }
    const body = await readPremiereBody(request);
    const { pollDeviceCode, issueTokensForUser } = await import(
      "../../../../../../../server/membership/premiere.mjs"
    );
    const { membershipDatabase } = await import(
      "../../../../../../../server/membership/database.mjs"
    );
    const { db, config } = await membershipDatabase();
    const polled = await pollDeviceCode(db, { deviceCode: body.device_code });
    if (polled.status !== "approved") {
      return premiereJson({ status: polled.status });
    }
    const tokens = await issueTokensForUser(db, config.secret, {
      userId: polled.userId,
      email: polled.email,
    });
    return premiereJson({ status: "approved", ...tokens });
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
