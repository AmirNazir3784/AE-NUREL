// POST /api/premiere/captions/usage (auth: Bearer access_token).
//
// Reserve / complete / fail a caption job. Body:
//   { "action": "reserve" | "complete" | "fail", "job_id": "<64-char hex>" }
//
//   * reserve  — checks the remaining Free quota (3 caption videos a
//     day, the real site limit — see server/membership/premiere.mjs) and
//     creates the job in "reserved". Free quota exhausted -> 403
//     { message: "Free quota reached. Upgrade to Pro." }. Premium is
//     unlimited. Repeating a reserve with the same job_id returns the
//     same result without deducting twice.
//   * complete — marks a reserved job "completed".
//   * fail     — releases the reservation and marks it "failed".
// A reserved job older than 60 minutes is expired -> 400/410
// { code: "JOB_EXPIRED", message: "Job expired." }.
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
    // Premium is resolved from the real membership data (paid order or
    // owner email) and passed explicitly: the job functions treat an
    // omitted premium as Free, so a Premium user would wrongly hit the
    // 3-a-day limit without this.
    const { premium } = await service.access(userId);
    const action = body.action;
    const jobId = body.job_id;
    if (action === "reserve") {
      return premiereJson(await reserveUsageJob(db, { userId, toolId: "captions", jobId, premium }));
    }
    if (action === "complete") {
      return premiereJson(await completeUsageJob(db, { userId, toolId: "captions", jobId, premium }));
    }
    if (action === "fail") {
      return premiereJson(await failUsageJob(db, { userId, toolId: "captions", jobId, premium }));
    }
    return premiereJson(
      { message: "Send an action of reserve, complete, or fail.", code: "INVALID_REQUEST" },
      400,
    );
  } catch (error) {
    return premiereErrorResponse(error);
  }
}
