// Shared HTTP helpers for the Premiere Pro extension API
// (src/app/api/premiere/*). Follows the patterns of the other API routes:
//   * `runtime = "nodejs"`, `dynamic = "force-dynamic"` (set per route).
//   * JSON errors shaped `{ message, code? }` (see MembershipError in
//     server/membership/service.mjs and the [...path] membership route).
//   * `Cache-Control: no-store`, `Vary: Cookie` on every response.
//
// Two deliberate differences from the browser API routes, both required
// because the caller is a desktop extension, not a web page:
//   * No browser Origin check. The CEP panel is not an aenural.com page,
//     so its Origin is absent (or a local scheme); the Bearer access
//     token IS the authentication. CSRF via Origin does not apply to a
//     non-browser client presenting a Bearer token.
//   * CORS headers (`Access-Control-Allow-Origin: *`) on every response,
//     plus an OPTIONS preflight answer, so the panel's Chromium runtime
//     can call this API cross-origin. `*` is safe here because the
//     extension authenticates with an Authorization header, not cookies.

// PremiereError (server/membership/premiere.mjs) is a plain Error with a
// numeric `status` and an optional `code`. It is re-declared here
// structurally so this helper needs no import of the server module.
type PremiereIssueError = Error & { status?: number; code?: string };

import { membershipEnabled } from "./membership-config";
import { memberService } from "./member-server";

export const PREMIERE_RESPONSE_HEADERS = {
  "Cache-Control": "no-store",
  Vary: "Cookie",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
} as const;

export function premiereJson(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: PREMIERE_RESPONSE_HEADERS });
}

export function premiereOptions(): Response {
  return new Response(null, { status: 204, headers: PREMIERE_RESPONSE_HEADERS });
}

type PremiereIssue = { status?: number; message?: string; code?: string };

export function premiereErrorResponse(error: unknown): Response {
  const issue = error as PremiereIssue;
  if (issue && typeof issue.status === "number" && issue.status >= 400 && issue.status < 500) {
    return premiereJson({ message: issue.message || "That request could not be completed.", code: issue.code }, issue.status);
  }
  if (error instanceof SyntaxError) {
    return premiereJson({ message: "The information could not be read. Try again." }, 400);
  }
  // Unexpected (5xx) failures are logged server-side with the error
  // name/code/message only — the client still gets a generic 503.
  console.error(
    "[premiere] Premiere API failed:",
    (error as Error)?.name || "Error",
    issue?.code || (error as Error)?.message || "UNKNOWN",
  );
  return premiereJson({ message: "Account services are temporarily unavailable. Try again shortly." }, 503);
}

// Read a JSON request body with the same 512 KiB cap the membership API
// route uses. Throws a 415 for a non-JSON body, 413 when oversized, and
// a 400 when the JSON is malformed or the body is not an object.
export async function readPremiereBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw Object.assign(new Error("Send the request as JSON."), { status: 415, code: "INVALID_REQUEST" }) as PremiereIssueError;
  }
  const reader = request.body?.getReader();
  if (!reader) {
    throw Object.assign(new Error("Send the required information."), { status: 400, code: "INVALID_REQUEST" }) as PremiereIssueError;
  }
  const parts: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const next = await reader.read();
    if (next.done) break;
    length += next.value.length;
    if (length > 512 * 1024) {
      await reader.cancel();
      throw Object.assign(new Error("Keep request data under 512 KiB."), { status: 413, code: "INVALID_REQUEST" }) as PremiereIssueError;
    }
    parts.push(next.value);
  }
  const bytes = new Uint8Array(length);
  let cursor = 0;
  for (const part of parts) {
    bytes.set(part, cursor);
    cursor += part.length;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw Object.assign(new Error("The information could not be read. Try again."), { status: 400, code: "INVALID_REQUEST" }) as PremiereIssueError;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw Object.assign(new Error("Send the required information."), { status: 400, code: "INVALID_REQUEST" }) as PremiereIssueError;
  }
  return parsed as Record<string, unknown>;
}

// `Authorization: Bearer <token>` — the only credential the extension
// sends. Returns null when the header is missing or malformed.
export function premiereBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer\s+(\S+)$/.exec(header.trim());
  return match ? match[1] : null;
}

// Client IP for the per-IP throttles on the public endpoints. Mirrors the
// membership route: x-real-ip is the Hostinger-confirmed trusted header;
// x-forwarded-for is only a fallback and only its leftmost entry is used.
// No header means no throttle (one shared bucket would punish everyone).
export function premiereClientIp(request: Request): string | null {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null
  );
}

export function premiereUnauthorized(): Response {
  return premiereJson({ message: "Sign in to continue.", code: "UNAUTHORIZED" }, 401);
}

// Shared authentication for the protected Premiere endpoints (GET /me,
// POST /account/refresh, POST /captions/usage, POST /captions/authorize,
// POST /tools/usage). Steps, in order:
//   1. Membership gate (same 404 as the other API routes when the
//      account system is off).
//   2. Bearer access token present, else 401.
//   3. Token signature + expiry verified against BETTER_AUTH_SECRET.
//   4. Per-user rate limit (120/min reads, 30/min writes — the same
//      bounds the membership API route uses), via the member service.
// Returns the auth context, or a Response the route must return as-is.
// Rate-limit (429) and database (503) failures throw and are handled by
// the route's catch via premiereErrorResponse().
export type PremiereAuthContext = {
  db: unknown;
  service: { access: (userId: string) => Promise<{ premium: boolean }> };
  userId: string;
  email: string;
};

export async function authenticatePremiere(
  request: Request,
  scope: "read" | "write",
): Promise<{ auth: PremiereAuthContext } | { response: Response }> {
  if (!membershipEnabled()) {
    return {
      response: premiereJson({ message: "Account services are unavailable." }, 404),
    };
  }
  const token = premiereBearerToken(request);
  if (!token) return { response: premiereUnauthorized() };
  const { membershipDatabase } = await import("../../server/membership/database.mjs");
  const { verifyAccessToken } = await import("../../server/membership/premiere.mjs");
  const { db, config } = await membershipDatabase();
  let verified: { userId: string; email: string };
  try {
    verified = verifyAccessToken(config.secret, token);
  } catch {
    return { response: premiereUnauthorized() };
  }
  const service = await memberService();
  await service.limitOperation(
    verified.userId,
    scope === "read" ? "api-read" : "api-write",
    scope === "read" ? 120 : 30,
  );
  return { auth: { db, service, userId: verified.userId, email: verified.email } };
}
