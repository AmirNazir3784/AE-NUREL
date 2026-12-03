// POST /api/premiere/captions/authorize (auth: Bearer access_token).
//
// Pre-flight check before generating captions. Body: { "job_id" }.
// Returns { "ok": true } when the job is reserved (or can be reserved)
// and the account has quota; 403 { message } when the Free quota is
// exhausted, 400/410 { code: "JOB_EXPIRED" } when the job expired.
//
// This is a read-only gate — it does not reserve quota itself. The
// extension calls /captions/usage with action "reserve" before it.
import {
  premiereJson,
  premiereOptions,
  premiereErrorResponse,
  authenticatePremiere,
  readPremiereBody,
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
    const body = await readPremiereBody(request);
    const { authorizeUsageJob } = await import(
      "../../../../../../server/membership/premiere.mjs"
    );
    const { premium } = await service.access(userId);
    return premiereJson(await authorizeUsageJob(db, { userId, toolId: "captions", jobId: body.job_id, premium }));
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
