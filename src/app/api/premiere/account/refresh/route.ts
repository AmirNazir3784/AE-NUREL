// POST /api/premiere/account/refresh (auth: Bearer access_token).
//
// Same payload as GET /me: the extension calls this on startup, after
// sign-in, on window focus, every 60 seconds, and when the user clicks
// "Refresh account". The request body is `{}` and is ignored.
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

export async function POST(request: Request) {
  try {
    const result = await authenticatePremiere(request, "read");
    if ("response" in result) return result.response;
    const { db, service, userId } = result.auth;
    const { getPremiereAccount } = await import(
      "../../../../../../server/membership/premiere.mjs"
    );
    return premiereJson(await getPremiereAccount(db, service, userId));
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
