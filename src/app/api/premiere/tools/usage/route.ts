// POST /api/premiere/tools/usage (auth: Bearer access_token).
//
// Reserve / complete / fail a Silence Remover or Format Converter job.
// Body:
//   {
//     "tool_id": "silence_remover" | "format_converter",
//     "action": "reserve" | "complete" | "fail",
//     "job_id": "<64-char hex>"
//   }
//
// Same reserve/complete/fail + idempotency semantics as
// POST /api/premiere/captions/usage (see that route). The Free limit is
// ONE shared counter of 3 uses a day across website Auto Caption,
// Premiere captions, Silence Remover and Format Converter — a reserve
// here consumes 1 of the same 3, and a fail refunds it. Premium is
// unlimited for both tools.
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
    const result = await authenticatePremiere(request, "write");
    if ("response" in result) return result.response;
    const { db, service, userId } = result.auth;
    const body = await readPremiereBody(request);
    const { reserveUsageJob, completeUsageJob, failUsageJob } = await import(
      "../../../../../../server/membership/premiere.mjs"
    );
    // Premium is resolved from the real membership data and passed
    // explicitly — see the note in captions/usage/route.ts.
    const { premium } = await service.access(userId);
    const action = body.action;
    const toolId = body.tool_id;
    const jobId = body.job_id;
    if (action === "reserve") {
      return premiereJson(await reserveUsageJob(db, { userId, toolId, jobId, premium }));
    }
    if (action === "complete") {
      return premiereJson(await completeUsageJob(db, { userId, toolId, jobId, premium }));
    }
    if (action === "fail") {
      return premiereJson(await failUsageJob(db, { userId, toolId, jobId, premium }));
    }
    return premiereJson(
      { message: "Send an action of reserve, complete, or fail.", code: "INVALID_REQUEST" },
      400,
    );
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
