// AE Nural Premiere Pro extension backend (v0.6.11+) — server-side logic.
//
// This module holds ALL of the Premiere backend's database and token logic
// in one dependency-free place (only node:crypto + the Kysely `db` passed
// in by the caller). The thin Next.js route handlers under
// src/app/api/premiere/* and the /premiere/pair page actions call these
// functions; they do no SQL or crypto of their own.
//
// Why dependency-free: the same functions are unit-tested directly with an
// in-memory SQLite Kysely instance, without booting Better Auth or the
// Next.js server. The caller (route / page action) is responsible for
// resolving the database (membershipDatabase()) and the member's premium
// flag (memberService().access()).
//
// Security rules (from the project brief, enforced here):
//   * Never return tokens based on `email` alone. A device code only
//     yields tokens after the website user signed in and approved it.
//   * Never store raw tokens. Refresh tokens are stored as SHA-256 hashes
//     only; access tokens are stateless HS256 JWTs (short-lived).
//   * Access-token signing key is derived from BETTER_AUTH_SECRET with a
//     domain-separation label, so a Premiere token can never be mistaken
//     for a Better Auth token and vice versa.
//
// Timestamp convention: the application tables store UTC ISO strings
// (varchar(32)), exactly like the other aenural_* tables — never MySQL
// TIMESTAMP columns, so reads return identical strings on MySQL and on
// the SQLite dev database (mysql2 returns TIMESTAMP columns as Date
// objects, SQLite as strings; varchar avoids that split entirely).
import { randomBytes, randomUUID, createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const PREMIERE_HUB_ID = 'aenural-premiere-captions';
export const PREMIERE_TOOL_IDS = ['captions', 'silence_remover', 'format_converter'];
// ONE shared daily counter (Faisal's decision, Dec 3, 2026): Premiere
// and the website draw from the same aenural_daily_usage row — Free 3
// uses a day in total across website Auto Caption, Premiere captions,
// Silence Remover and Format Converter; Premium unlimited. The limit
// mirrors the website plan (src/lib/plan-limits.ts
// VIDEO_FREE_DAILY_LIMIT = 3). There is deliberately only ONE limit
// constant: a second one would let the counters drift apart again.
export const PREMIERE_FREE_DAILY_LIMIT = 3;
export const DEVICE_CODE_TTL_SECONDS = 600; // 10 min; spec allows 1..900.
export const ACCESS_TOKEN_TTL_SECONDS = 900; // 15 min, short-lived.
export const REFRESH_TOKEN_TTL_DAYS = 30;
export const USAGE_JOB_TTL_MINUTES = 60; // A reserve older than this is stale.
export const PREMIERE_ISSUER = 'aenural-premiere';
export const PREMIERE_AUDIENCE = 'premiere';

export class PremiereError extends Error {
  constructor(message, status = 400, code = 'INVALID_REQUEST') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Mirrors isUniqueViolation() in server/membership/service.mjs (kept local
// so this module stays dependency-free): MySQL reports ER_DUP_ENTRY
// (1062); SQLite reports SQLITE_CONSTRAINT_UNIQUE / "UNIQUE constraint
// failed". Kysely surfaces the driver error, so match on code + message.
export function isPremiereUniqueViolation(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const message = String(error.message || '');
  return code === 'ER_DUP_ENTRY' || code === 'SQLITE_CONSTRAINT_UNIQUE'
    || /UNIQUE constraint failed/i.test(message) || /Duplicate entry/i.test(message);
}

const iso = (nowMs) => new Date(nowMs).toISOString();
const dayOf = (nowMs) => new Date(nowMs).toISOString().slice(0, 10);
const toMs = (value) => {
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
};

// --- Validation -------------------------------------------------------------

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidUserCode(value) {
  return typeof value === 'string' && /^[A-F0-9]{10}$/.test(value);
}

export function isValidJobId(value) {
  return typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value);
}

export function isValidVersion(value) {
  return typeof value === 'string' && /^\d+\.\d+\.\d+$/.test(value);
}

export function newUserCode() {
  // 5 random bytes -> 10 uppercase hex chars, exactly /^[A-F0-9]{10}$/.
  return randomBytes(5).toString('hex').toUpperCase();
}

export function newDeviceCode() {
  // Opaque secret, 32 random bytes, base64url (43 chars). Never shown to
  // the user; only the extension holds it for polling.
  return randomBytes(32).toString('base64url');
}

export function newRefreshToken() {
  return randomBytes(32).toString('hex');
}

export function hashRefreshToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// --- Access tokens (stateless HS256 JWT, node:crypto only) ------------------

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

function base64urlJson(value) {
  return base64url(JSON.stringify(value));
}

// Domain-separated signing key: a Premiere token can never validate as a
// Better Auth token (and a leaked Better Auth secret alone is not the key).
export function deriveAccessKey(secret) {
  return createHmac('sha256', secret).update('aenural-premiere-access-v1').digest();
}

export function signAccessToken(secret, { userId, email, nowMs = Date.now() }) {
  const key = deriveAccessKey(secret);
  const header = base64urlJson({ alg: 'HS256', typ: 'JWT' });
  const payload = base64urlJson({
    sub: userId,
    email,
    iss: PREMIERE_ISSUER,
    aud: PREMIERE_AUDIENCE,
    iat: Math.floor(nowMs / 1000),
    exp: Math.floor(nowMs / 1000) + ACCESS_TOKEN_TTL_SECONDS,
  });
  const signature = createHmac('sha256', key).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${signature}`;
}

export function verifyAccessToken(secret, token, nowMs = Date.now()) {
  if (typeof token !== 'string' || !token) {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  const [header, payload, signature] = parts;
  const key = deriveAccessKey(secret);
  const expected = createHmac('sha256', key).update(`${header}.${payload}`).digest();
  let given;
  try {
    given = Buffer.from(signature, 'base64url');
  } catch {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  let claims;
  try {
    claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  if (claims.iss !== PREMIERE_ISSUER || claims.aud !== PREMIERE_AUDIENCE
    || typeof claims.sub !== 'string' || !claims.sub
    || typeof claims.email !== 'string' || !claims.email
    || typeof claims.exp !== 'number' || claims.exp * 1000 <= nowMs) {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  return { userId: claims.sub, email: claims.email };
}

// --- Device pairing ---------------------------------------------------------

async function uniqueUserCode(db, nowMs) {
  // user_code is UNIQUE in the table, so a collision (with any row,
  // pending or expired) must regenerate. 16^10 combinations make a
  // collision near-impossible, but the loop keeps it impossible.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const userCode = newUserCode();
    const clash = await db.selectFrom('premiere_device_codes').select('device_code')
      .where('user_code', '=', userCode).executeTakeFirst();
    if (!clash) return userCode;
  }
  throw new PremiereError('Could not create a pairing code. Try again.', 503, 'PAIRING_UNAVAILABLE');
}

export async function startDevicePairing(db, { hubId, email, origin, nowMs = Date.now() }) {
  if (hubId !== PREMIERE_HUB_ID) {
    throw new PremiereError('Unknown Premiere hub.', 400, 'INVALID_HUB');
  }
  if (!isValidEmail(email)) {
    throw new PremiereError('Enter a valid email address.', 400, 'INVALID_EMAIL');
  }
  const address = email.trim().toLowerCase();
  const expiresAt = iso(nowMs + DEVICE_CODE_TTL_SECONDS * 1000);
  // device_code is the primary key: a (near-impossible) collision is a
  // unique violation, so regenerate the whole pair and retry.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const deviceCode = newDeviceCode();
    const userCode = await uniqueUserCode(db, nowMs);
    try {
      await db.insertInto('premiere_device_codes').values({
        device_code: deviceCode,
        user_code: userCode,
        hub_id: PREMIERE_HUB_ID,
        email: address,
        user_id: null,
        status: 'pending',
        expires_at: expiresAt,
        created_at: iso(nowMs),
      }).execute();
      return {
        device_code: deviceCode,
        user_code: userCode,
        verification_uri: `${origin}/premiere/pair`,
        expires_in: DEVICE_CODE_TTL_SECONDS,
      };
    } catch (error) {
      if (!isPremiereUniqueViolation(error)) throw error;
    }
  }
  throw new PremiereError('Could not create a pairing code. Try again.', 503, 'PAIRING_UNAVAILABLE');
}

function isExpired(row, nowMs) {
  return toMs(row.expires_at) <= nowMs;
}

async function expireStaleCode(db, row, nowMs) {
  // A pending code past its expiry can never be approved afterwards:
  // mark it declined so later reads agree and the pair page shows the
  // same "expired" outcome as the poll response.
  await db.updateTable('premiere_device_codes').set({ status: 'declined' })
    .where('device_code', '=', row.device_code).where('status', '=', 'pending').execute();
  return { ...row, status: 'declined' };
}

export async function pollDeviceCode(db, { deviceCode, nowMs = Date.now() }) {
  if (typeof deviceCode !== 'string' || !deviceCode) {
    throw new PremiereError('A device code is required.', 400, 'INVALID_DEVICE_CODE');
  }
  const row = await db.selectFrom('premiere_device_codes').selectAll()
    .where('device_code', '=', deviceCode).executeTakeFirst();
  if (!row) return { status: 'declined' };
  if (row.status === 'pending' && isExpired(row, nowMs)) {
    await expireStaleCode(db, row, nowMs);
    return { status: 'declined' };
  }
  if (row.status === 'approved') {
    return { status: 'approved', userId: row.user_id, email: row.email };
  }
  return { status: row.status === 'pending' ? 'pending' : 'declined' };
}

// Pair page lookup: by the 10-char code when the user typed/pasted it,
// otherwise the newest pending, unexpired code for the email the panel
// sent (the extension appends only ?email= to the pairing URL).
export async function findPendingDeviceCode(db, { email, userCode, nowMs = Date.now() }) {
  if (userCode !== undefined) {
    if (!isValidUserCode(userCode)) return null;
    const row = await db.selectFrom('premiere_device_codes').selectAll()
      .where('user_code', '=', userCode).where('status', '=', 'pending').executeTakeFirst();
    if (!row) return null;
    if (isExpired(row, nowMs)) {
      await expireStaleCode(db, row, nowMs);
      return null;
    }
    if (email !== undefined && row.email !== email.trim().toLowerCase()) return null;
    return row;
  }
  if (!isValidEmail(email)) return null;
  const rows = await db.selectFrom('premiere_device_codes').selectAll()
    .where('email', '=', email.trim().toLowerCase()).where('status', '=', 'pending')
    .orderBy('created_at', 'desc').limit(5).execute();
  for (const row of rows) {
    if (isExpired(row, nowMs)) {
      await expireStaleCode(db, row, nowMs);
      continue;
    }
    return row;
  }
  return null;
}

export async function approveDeviceCode(db, { userCode, userId, nowMs = Date.now() }) {
  if (!isValidUserCode(userCode)) {
    throw new PremiereError('That pairing code was not found.', 404, 'CODE_NOT_FOUND');
  }
  const row = await db.selectFrom('premiere_device_codes').selectAll()
    .where('user_code', '=', userCode).executeTakeFirst();
  if (!row) throw new PremiereError('That pairing code was not found.', 404, 'CODE_NOT_FOUND');
  if (row.status === 'approved') {
    if (row.user_id !== userId) throw new PremiereError('That pairing code belongs to a different account.', 403, 'CODE_OWNER_MISMATCH');
    return row;
  }
  if (row.status !== 'pending') {
    throw new PremiereError('That pairing code is no longer valid.', 410, 'CODE_EXPIRED');
  }
  if (isExpired(row, nowMs)) {
    await expireStaleCode(db, row, nowMs);
    throw new PremiereError('That pairing code has expired. Generate a new one in Premiere Pro.', 410, 'CODE_EXPIRED');
  }
  await db.updateTable('premiere_device_codes')
    .set({ user_id: userId, status: 'approved' })
    .where('device_code', '=', row.device_code).where('status', '=', 'pending').execute();
  return { ...row, user_id: userId, status: 'approved' };
}

export async function declineDeviceCode(db, { userCode, userId, nowMs = Date.now() }) {
  if (!isValidUserCode(userCode)) {
    throw new PremiereError('That pairing code was not found.', 404, 'CODE_NOT_FOUND');
  }
  const row = await db.selectFrom('premiere_device_codes').selectAll()
    .where('user_code', '=', userCode).executeTakeFirst();
  if (!row) throw new PremiereError('That pairing code was not found.', 404, 'CODE_NOT_FOUND');
  if (row.status === 'approved' && row.user_id !== userId) {
    throw new PremiereError('That pairing code belongs to a different account.', 403, 'CODE_OWNER_MISMATCH');
  }
  if (row.status === 'pending' || (row.status === 'approved' && row.user_id === userId)) {
    await db.updateTable('premiere_device_codes').set({ status: 'declined' })
      .where('device_code', '=', row.device_code).execute();
    return { ...row, status: 'declined' };
  }
  return row;
}

// --- Sessions (refresh tokens) ----------------------------------------------

export async function createPremiereSession(db, { userId, nowMs = Date.now() }) {
  const refreshToken = newRefreshToken();
  const id = randomUUID();
  const expiresAt = iso(nowMs + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  await db.insertInto('premiere_sessions').values({
    id,
    user_id: userId,
    refresh_token_hash: hashRefreshToken(refreshToken),
    revoked: 0,
    expires_at: expiresAt,
    created_at: iso(nowMs),
  }).execute();
  return { id, refreshToken, expiresAt };
}

// Issue a token pair for an approved device code. The caller has already
// confirmed the code is approved (pollDeviceCode) for this user.
export async function issueTokensForUser(db, secret, { userId, email, nowMs = Date.now() }) {
  const session = await createPremiereSession(db, { userId, nowMs });
  return {
    access_token: signAccessToken(secret, { userId, email, nowMs }),
    refresh_token: session.refreshToken,
  };
}

export async function rotateRefreshToken(db, secret, { refreshToken, nowMs = Date.now() }) {
  if (typeof refreshToken !== 'string' || !refreshToken) {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  const hash = hashRefreshToken(refreshToken);
  const row = await db.selectFrom('premiere_sessions').selectAll()
    .where('refresh_token_hash', '=', hash).executeTakeFirst();
  if (!row || row.revoked !== 0 || isExpired(row, nowMs)) {
    throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  }
  // Rotate: revoke the presented token and mint a fresh one, so a stolen
  // refresh token stops working the moment the real client refreshes.
  const next = await createPremiereSession(db, { userId: row.user_id, nowMs });
  await db.updateTable('premiere_sessions').set({ revoked: 1 })
    .where('id', '=', row.id).execute();
  const user = await db.selectFrom('user').select(['id', 'email'])
    .where('id', '=', row.user_id).executeTakeFirst();
  if (!user) throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  return {
    access_token: signAccessToken(secret, { userId: user.id, email: user.email, nowMs }),
    refresh_token: next.refreshToken,
  };
}

export async function revokeSessionByRefreshToken(db, { refreshToken }) {
  if (typeof refreshToken !== 'string' || !refreshToken) return false;
  const result = await db.updateTable('premiere_sessions').set({ revoked: 1 })
    .where('refresh_token_hash', '=', hashRefreshToken(refreshToken)).where('revoked', '=', 0).execute();
  return Number(result.numUpdatedRows) > 0;
}

export async function revokeSessionsForUser(db, { userId }) {
  const result = await db.updateTable('premiere_sessions').set({ revoked: 1 })
    .where('user_id', '=', userId).where('revoked', '=', 0).execute();
  return Number(result.numUpdatedRows);
}

// --- Account & quotas -------------------------------------------------------

function usageShape(unlimited, used, limit) {
  return unlimited
    ? { unlimited: true, remaining: null, limit: null }
    : { unlimited: false, remaining: Math.max(0, limit - used), limit };
}

// --- The ONE shared daily counter -----------------------------------------
//
// Single source of truth: `aenural_daily_usage` — the exact table the
// website's Auto Caption reserve() reads and writes
// (server/membership/service.mjs). One row per user per UTC day, id
// `<userId>:<YYYY-MM-DD>`, `used` = videos/jobs consumed today.
// A Premiere reserve increments the same row the website increments, so
// a caption used in Premiere reduces the website's remaining count by 1
// and vice versa. Free limit 3/day total across website Auto Caption +
// Premiere captions + Silence Remover + Format Converter; Premium
// unlimited (the counter is still incremented for Premium so `used`
// stays an honest count, but the cap never blocks them).
//
// premiere_usage_jobs stays as the IDEMPOTENCY record only (one row per
// client-generated 64-char hex job_id, states reserved/completed/failed).
// It is never counted for quota — the remaining/limit numbers always
// come from aenural_daily_usage.
//
// Stale jobs: the website never refunds an abandoned caption job (its
// counter is only decremented on the reserve-race refund paths), so a
// stale Premiere reservation likewise keeps holding its 1 unit until the
// job is touched again (any action on that job_id settles it as failed
// and refunds) or the UTC day rolls over. The /me numbers therefore
// always agree with the website's numbers for the same user and day.

function dailyIdFor(userId, nowMs) {
  return `${userId}:${dayOf(nowMs)}`;
}

async function readSharedUsed(dbOrTx, { userId, nowMs }) {
  const row = await dbOrTx.selectFrom('aenural_daily_usage').select('used')
    .where('id', '=', dailyIdFor(userId, nowMs)).executeTakeFirst();
  return row ? Number(row.used) || 0 : 0;
}

// Atomically consume ONE unit of the shared counter. Insert the daily
// row if it does not exist yet (a unique-violation catch keeps this
// dialect-agnostic — the same pattern service.mjs reserve() uses via
// onConflict / onDuplicateKeyUpdate), then a single conditional UPDATE
// enforces the Free cap inside the database, so concurrent reserves can
// never push `used` past 3. Returns true when a unit was consumed,
// false when the Free quota is exhausted. MUST run inside the caller's
// transaction.
async function incrementSharedCounter(tx, { userId, premium, nowMs }) {
  const day = dayOf(nowMs);
  const dailyId = dailyIdFor(userId, nowMs);
  try {
    await tx.insertInto('aenural_daily_usage')
      .values({ id: dailyId, owner_id: userId, day, used: 0 }).execute();
  } catch (error) {
    if (!isPremiereUniqueViolation(error)) throw error;
    // The daily row already exists — the normal path after the first
    // use of the day.
  }
  const increment = await tx.updateTable('aenural_daily_usage')
    .set((eb) => ({ used: eb('used', '+', 1) }))
    .where('id', '=', dailyId)
    .$if(!premium, (q) => q.where('used', '<', PREMIERE_FREE_DAILY_LIMIT))
    .executeTakeFirst();
  return Number(increment.numUpdatedRows) > 0;
}

// Release ONE unit back to the shared counter (a fail, or settling a
// stale reserved job). Guarded by `used > 0` so the count can never go
// negative even if a refund is ever attempted twice. MUST run inside
// the caller's transaction, next to the job-state flip, so a job can
// never be marked failed without its refund (or vice versa).
async function decrementSharedCounter(tx, { userId, nowMs }) {
  const result = await tx.updateTable('aenural_daily_usage')
    .set((eb) => ({ used: eb('used', '-', 1) }))
    .where('id', '=', dailyIdFor(userId, nowMs))
    .where('used', '>', 0)
    .executeTakeFirst();
  return Number(result.numUpdatedRows) > 0;
}

// All three slots report the SAME shared counter: one Free limit (3)
// for captions, Silence Remover and Format Converter together, matching
// the website plan (12 major tools share one daily quota).
export async function getPremiereUsage(db, { userId, premium, nowMs = Date.now() }) {
  const used = await readSharedUsed(db, { userId, nowMs });
  return {
    caption_usage: usageShape(premium, used, PREMIERE_FREE_DAILY_LIMIT),
    tool_usage: {
      silence_remover: usageShape(premium, used, PREMIERE_FREE_DAILY_LIMIT),
      format_converter: usageShape(premium, used, PREMIERE_FREE_DAILY_LIMIT),
    },
  };
}

// Full /me payload. `service` is the member service (memberService()):
// its access() is the single source of truth for "premium" (owner email
// or a paid aenural_orders row), so Premiere plan checks can never drift
// from the website's.
export async function getPremiereAccount(db, service, userId, nowMs = Date.now()) {
  const user = await db.selectFrom('user').select(['id', 'email'])
    .where('id', '=', userId).executeTakeFirst();
  if (!user) throw new PremiereError('Sign in to continue.', 401, 'UNAUTHORIZED');
  const access = await service.access(userId);
  const premium = Boolean(access.premium);
  const usage = await getPremiereUsage(db, { userId, premium, nowMs });
  return {
    user: { id: user.id, email: user.email },
    plan: premium ? 'premium' : 'free',
    entitlements: [
      { tool_id: 'captions', allowed: true },
      { tool_id: 'silence_remover', allowed: true },
      { tool_id: 'format_converter', allowed: true },
    ],
    ...usage,
  };
}

// --- Usage jobs (reserve -> complete / fail) --------------------------------

function jobIsExpired(row, nowMs) {
  return row.state === 'reserved' && nowMs - toMs(row.created_at) > USAGE_JOB_TTL_MINUTES * 60 * 1000;
}

// Settle a stale reserved job as failed AND refund its 1 unit of the
// shared counter. The state flip is guarded by `state = 'reserved'`,
// so the refund happens exactly once per job no matter how many times
// the job is touched. `executor` is the caller's transaction (or db) —
// the flip and the refund must land together, so callers that need
// atomicity pass a transaction.
async function settleExpiredJob(executor, row, nowMs) {
  const flipped = await executor.updateTable('premiere_usage_jobs')
    .set({ state: 'failed', settled_at: iso(nowMs) })
    .where('job_id', '=', row.job_id).where('state', '=', 'reserved').executeTakeFirst();
  if (Number(flipped.numUpdatedRows) > 0) {
    await decrementSharedCounter(executor, { userId: row.user_id, nowMs });
  }
}

// Settle a stale job in its OWN transaction so the flip + refund COMMIT
// even though the caller then throws JOB_EXPIRED. A throw inside a
// transaction rolls that transaction back, so settling inside the
// caller's transaction (and then throwing) would silently undo the
// refund and the job would hold its shared unit until the day rolls
// over. Call this OUTSIDE any transaction, before throwing.
async function settleExpiredJobCommitted(db, row, nowMs) {
  await db.transaction().execute(async (tx) => { await settleExpiredJob(tx, row, nowMs); });
}

async function loadJobForUser(db, { userId, toolId, jobId }) {
  const row = await db.selectFrom('premiere_usage_jobs').selectAll()
    .where('job_id', '=', jobId).executeTakeFirst();
  if (!row) throw new PremiereError('That job was not found.', 404, 'JOB_NOT_FOUND');
  if (row.user_id !== userId) {
    throw new PremiereError('That job belongs to a different account.', 403, 'JOB_OWNER_MISMATCH');
  }
  if (row.tool_id !== toolId) {
    throw new PremiereError('That job belongs to a different tool.', 400, 'JOB_TOOL_MISMATCH');
  }
  return row;
}

async function usageAfter(db, { userId, toolId, premium, nowMs }) {
  const usage = await getPremiereUsage(db, { userId, premium, nowMs });
  return toolId === 'captions' ? usage.caption_usage : usage.tool_usage[toolId];
}

export async function reserveUsageJob(db, { userId, toolId, jobId, premium, nowMs = Date.now() }) {
  if (!PREMIERE_TOOL_IDS.includes(toolId)) {
    throw new PremiereError('Unknown tool.', 400, 'INVALID_TOOL');
  }
  if (!isValidJobId(jobId)) {
    throw new PremiereError('A job id is required.', 400, 'INVALID_JOB_ID');
  }
  // 1. If the job already exists, answer from it — outside any
  // transaction, so a stale job can be settled (flip + refund) in its
  // own committed transaction before we throw JOB_EXPIRED. (Settling
  // inside a transaction that then throws would roll the refund back.)
  const existing = await db.selectFrom('premiere_usage_jobs').selectAll()
    .where('job_id', '=', jobId).executeTakeFirst();
  if (existing) {
    if (existing.user_id !== userId) {
      throw new PremiereError('That job belongs to a different account.', 403, 'JOB_OWNER_MISMATCH');
    }
    if (existing.tool_id !== toolId) {
      throw new PremiereError('That job belongs to a different tool.', 400, 'JOB_TOOL_MISMATCH');
    }
    if (jobIsExpired(existing, nowMs)) {
      await settleExpiredJobCommitted(db, existing, nowMs);
      throw new PremiereError('Job expired.', 410, 'JOB_EXPIRED');
    }
    // Idempotent: repeating a reserve returns the same state, and a
    // completed/failed job is never deducted twice. (The shared
    // counter was already consumed when the job was first reserved.)
    return { state: existing.state, usage: await usageAfter(db, { userId, toolId, premium, nowMs }) };
  }
  // 2. New job: consume ONE unit of the SHARED daily counter first,
  // then insert the job — in one transaction, so the increment and
  // the insert land together. The capped UPDATE is atomic, so
  // concurrent reserves can never push a Free user past 3 — the same
  // counter the website's Auto Caption reserve() increments.
  return db.transaction().execute(async (tx) => {
    const consumed = await incrementSharedCounter(tx, { userId, premium, nowMs });
    if (!consumed) {
      throw new PremiereError('Free quota reached. Upgrade to Pro.', 403, 'QUOTA_EXCEEDED');
    }
    try {
      await tx.insertInto('premiere_usage_jobs').values({
        job_id: jobId,
        user_id: userId,
        tool_id: toolId,
        state: 'reserved',
        created_at: iso(nowMs),
        settled_at: null,
      }).execute();
    } catch (error) {
      if (!isPremiereUniqueViolation(error)) throw error;
      // A concurrent reserve for the same job won the race: refund OUR
      // increment (the winner's job holds its own unit) and return the
      // winner's state instead of failing — same as service.mjs reserve.
      await decrementSharedCounter(tx, { userId, nowMs });
      const raced = await tx.selectFrom('premiere_usage_jobs').selectAll()
        .where('job_id', '=', jobId).executeTakeFirst();
      if (!raced) throw error;
      if (raced.user_id !== userId) {
        throw new PremiereError('That job belongs to a different account.', 403, 'JOB_OWNER_MISMATCH');
      }
      if (raced.tool_id !== toolId) {
        throw new PremiereError('That job belongs to a different tool.', 400, 'JOB_TOOL_MISMATCH');
      }
      // The winner's job was created moments ago by the concurrent
      // reserve, so it cannot be 60 minutes old; if it somehow is
      // stale, report expiry without settling here — the next touch of
      // this job goes through step 1 above and settles it for real.
      if (jobIsExpired(raced, nowMs)) {
        throw new PremiereError('Job expired.', 410, 'JOB_EXPIRED');
      }
      return { state: raced.state, usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
    }
    return { state: 'reserved', usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
  });
}

export async function completeUsageJob(db, { userId, toolId, jobId, premium, nowMs = Date.now() }) {
  if (!PREMIERE_TOOL_IDS.includes(toolId)) {
    throw new PremiereError('Unknown tool.', 400, 'INVALID_TOOL');
  }
  if (!isValidJobId(jobId)) {
    throw new PremiereError('A job id is required.', 400, 'INVALID_JOB_ID');
  }
  // Terminal states and expiry are checked outside the transaction:
  // a stale job is settled (flip + refund) in its own committed
  // transaction before we throw JOB_EXPIRED, so the refund survives.
  // (Settling inside a transaction that then throws would roll the
  // refund back and the job would hold its shared unit until the day
  // rolls over.)
  const row = await loadJobForUser(db, { userId, toolId, jobId });
  if (row.state === 'completed') {
    return { state: 'completed', usage: await usageAfter(db, { userId, toolId, premium, nowMs }) };
  }
  if (row.state === 'failed') {
    return { state: 'failed', usage: await usageAfter(db, { userId, toolId, premium, nowMs }) };
  }
  if (jobIsExpired(row, nowMs)) {
    await settleExpiredJobCommitted(db, row, nowMs);
    throw new PremiereError('Job expired.', 410, 'JOB_EXPIRED');
  }
  return db.transaction().execute(async (tx) => {
    // Complete only if still reserved — a concurrent complete/fail
    // flips 0 rows here, and we answer with the job's real state.
    const flipped = await tx.updateTable('premiere_usage_jobs')
      .set({ state: 'completed', settled_at: iso(nowMs) })
      .where('job_id', '=', jobId).where('state', '=', 'reserved').executeTakeFirst();
    if (Number(flipped.numUpdatedRows) === 0) {
      const fresh = await loadJobForUser(tx, { userId, toolId, jobId });
      return { state: fresh.state, usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
    }
    return { state: 'completed', usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
  });
}

export async function failUsageJob(db, { userId, toolId, jobId, premium, nowMs = Date.now() }) {
  if (!PREMIERE_TOOL_IDS.includes(toolId)) {
    throw new PremiereError('Unknown tool.', 400, 'INVALID_TOOL');
  }
  if (!isValidJobId(jobId)) {
    throw new PremiereError('A job id is required.', 400, 'INVALID_JOB_ID');
  }
  return db.transaction().execute(async (tx) => {
    const row = await loadJobForUser(tx, { userId, toolId, jobId });
    if (row.state === 'failed') {
      return { state: 'failed', usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
    }
    if (row.state === 'completed') {
      return { state: 'completed', usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
    }
    // Release the reservation: flip reserved -> failed AND refund its 1
    // unit of the shared counter in the same transaction. The state
    // guard makes the refund exactly-once even if fail is called twice
    // concurrently (the second flip updates 0 rows and skips the refund).
    const flipped = await tx.updateTable('premiere_usage_jobs')
      .set({ state: 'failed', settled_at: iso(nowMs) })
      .where('job_id', '=', jobId).where('state', '=', 'reserved').executeTakeFirst();
    if (Number(flipped.numUpdatedRows) > 0) {
      await decrementSharedCounter(tx, { userId, nowMs });
    }
    return { state: 'failed', usage: await usageAfter(tx, { userId, toolId, premium, nowMs }) };
  });
}

// POST /captions/authorize — called right before creating captions on the
// Premiere timeline. An empty job_id means "no reservation, just check
// the account can use captions right now".
export async function authorizeUsageJob(db, { userId, toolId = 'captions', jobId, premium, nowMs = Date.now() }) {
  if (toolId !== 'captions') {
    throw new PremiereError('Unknown tool.', 400, 'INVALID_TOOL');
  }
  if (jobId === '' || jobId === undefined || jobId === null) {
    const usage = await getPremiereUsage(db, { userId, premium, nowMs });
    if (!premium && usage.caption_usage.remaining <= 0) {
      throw new PremiereError('Free quota reached. Upgrade to Pro.', 403, 'QUOTA_EXCEEDED');
    }
    return { ok: true };
  }
  if (!isValidJobId(jobId)) {
    throw new PremiereError('A job id is required.', 400, 'INVALID_JOB_ID');
  }
  const row = await loadJobForUser(db, { userId, toolId, jobId });
  if (row.state === 'completed') return { ok: true };
  if (row.state === 'failed') {
    throw new PremiereError('This caption job was cancelled. Start a new job to continue.', 403, 'JOB_FAILED');
  }
  if (jobIsExpired(row, nowMs)) {
    // Settle + refund atomically: the flip and the counter refund must
    // land together, so run them in a transaction.
    await db.transaction().execute(async (tx) => { await settleExpiredJob(tx, row, nowMs); });
    throw new PremiereError('Job expired.', 410, 'JOB_EXPIRED');
  }
  return { ok: true };
}

// --- Auto-update ------------------------------------------------------------

// GET /hub/releases/latest — no installer .exe exists yet, so there is
// never a newer release to offer. The release metadata (download_url,
// sha256, size) will be wired here once the setup installer is built.
export function validateReleaseQuery(hubId, version) {
  if (hubId !== PREMIERE_HUB_ID) {
    throw new PremiereError('Unknown Premiere hub.', 400, 'INVALID_HUB');
  }
  if (!isValidVersion(version)) {
    throw new PremiereError('A version such as 0.6.11 is required.', 400, 'INVALID_VERSION');
  }
  return { release: null };
}
