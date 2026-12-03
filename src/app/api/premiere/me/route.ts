// GET /api/premiere/me (auth: Bearer access_token).
//
// Returns the signed-in user's plan, entitlements, and remaining quota
// for the Premiere Pro extension. Called on startup, after sign-in, on
// window focus, every 60 seconds, and when the user clicks "Refresh
// account". A 200 with a valid user and entitlements unlocks the
// Captions, Silence Remover, and Format Converter buttons in the panel.
import {
  premiereJson,
  premiereOptions,
  premiereErrorResponse,
  authenticatePremiere,
} from "@/lib/premiere-http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return premiereOptions();
}

export async function GET(request: Request) {
  try {
    const result = await authenticatePremiere(request, "read");
    if ("response" in result) return result.response;
    const { db, service, userId } = result.auth;
    const { getPremiereAccount } = await import(
      "../../../../../server/membership/premiere.mjs"
    );
    return premiereJson(await getPremiereAccount(db, service, userId));
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
