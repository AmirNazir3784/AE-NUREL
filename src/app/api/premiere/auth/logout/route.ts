// POST /api/premiere/auth/logout (public).
//
// Body: `{ "refresh_token": "..." }` or `{ "access_token": "..." }`.
//   * refresh_token -> revokes exactly that session.
//   * access_token  -> verifies the JWT, then revokes ALL of that user's
//     Premiere sessions. (A stateless access token carries no session id
//     — the spec's session table has no access-token column — so the
//     conservative reading is to end every session for the account.)
// Always answers `{ "ok": true }` for a well-formed request, even when
// the token is already dead: logout is idempotent, and answering
// differently would let anyone probe whether a token exists.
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
      if (!checkAnonymousRouteLimit(`premiere-auth-logout:${ip}`, { max: 30 })) {
        return premiereJson(
          { message: "Too many requests. Please wait a minute and try again.", code: "RATE_LIMIT" },
          429,
        );
      }
    }
    const body = await readPremiereBody(request);
    const { verifyAccessToken, revokeSessionByRefreshToken, revokeSessionsForUser } = await import(
      "../../../../../../server/membership/premiere.mjs"
    );
    const { membershipDatabase } = await import(
      "../../../../../../server/membership/database.mjs"
    );
    const { db, config } = await membershipDatabase();
    if (typeof body.refresh_token === "string" && body.refresh_token) {
      await revokeSessionByRefreshToken(db, { refreshToken: body.refresh_token });
    } else if (typeof body.access_token === "string" && body.access_token) {
      try {
        const verified = verifyAccessToken(config.secret, body.access_token);
        await revokeSessionsForUser(db, { userId: verified.userId });
      } catch {
        // The access token is already dead — logout is a no-op success.
      }
    } else {
      return premiereJson(
        { message: "Send a refresh_token or an access_token.", code: "INVALID_REQUEST" },
        400,
      );
    }
    return premiereJson({ ok: true });
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
