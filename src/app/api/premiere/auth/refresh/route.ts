// POST /api/premiere/auth/refresh (public).
//
// Exchanges a long-lived refresh token for a fresh access token and a
// ROTATED refresh token. The presented token is revoked as part of the
// rotation, so a stolen refresh token stops working the moment the real
// client refreshes. Returns 401 when the token is invalid, expired, or
// revoked — the extension then has to pair again.
//
// Public on purpose: a refresh is how a signed-out extension regains
// access without pairing again. Only the refresh-token HASH is ever
// looked up; the raw token is never stored or logged.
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
    const ip = premiereClientIp(request);
    if (ip) {
      const { checkAnonymousRouteLimit } = await import(
        "../../../../../../server/membership/pending-verification.mjs"
      );
      if (!checkAnonymousRouteLimit(`premiere-auth-refresh:${ip}`, { max: 30 })) {
        return premiereJson(
          { message: "Too many requests. Please wait a minute and try again.", code: "RATE_LIMIT" },
          429,
        );
      }
    }
    const body = await readPremiereBody(request);
    const { rotateRefreshToken } = await import(
      "../../../../../../server/membership/premiere.mjs"
    );
    const { membershipDatabase } = await import(
      "../../../../../../server/membership/database.mjs"
    );
    const { db, config } = await membershipDatabase();
    const tokens = await rotateRefreshToken(db, config.secret, {
      refreshToken: body.refresh_token,
    });
    return premiereJson(tokens);
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
