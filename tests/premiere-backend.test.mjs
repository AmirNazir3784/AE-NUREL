// Tests for the Premiere Pro extension backend (AE Nural v0.6.11+).
//
// Covers server/membership/premiere.mjs (the dependency-free core) plus
// the migration 003 SQL file and the schema.mjs additions, against a
// real Kysely + in-memory SQLite database built by the repo's own
// ensureMembershipSchema(). The HTTP routes (src/app/api/premiere/*)
// and the pair page are thin wrappers over these functions — their
// shapes are covered by the logic tests here, and the end-to-end HTTP
// flow must be checked against a running dev server (see README.md).
//
// Run: node --test tests/premiere-backend.test.mjs
// (from the repository root; needs the repo's dev dependencies —
// kysely is already a production dependency.)
import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Kysely, SqliteDialect } from "kysely";
import { DatabaseSync } from "node:sqlite";

import { ensureMembershipSchema } from "../server/membership/schema.mjs";
import { createMemberService } from "../server/membership/service.mjs";
import {
  PremiereError,
  startDevicePairing,
  pollDeviceCode,
  findPendingDeviceCode,
  approveDeviceCode,
  declineDeviceCode,
  issueTokensForUser,
  verifyAccessToken,
  rotateRefreshToken,
  revokeSessionByRefreshToken,
  revokeSessionsForUser,
  getPremiereUsage,
  getPremiereAccount,
  reserveUsageJob,
  completeUsageJob,
  failUsageJob,
  authorizeUsageJob,
  validateReleaseQuery,
  PREMIERE_HUB_ID,
  DEVICE_CODE_TTL_SECONDS,
} from "../server/membership/premiere.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SECRET = "test-better-auth-secret-that-is-long-enough-for-hs256";
const ORIGIN = "https://aenural.com";
const USER_ID = "11111111-2222-3333-4444-555555555555";
const OTHER_USER_ID = "99999999-8888-7777-6666-555555555555";
const EMAIL = "faisal@example.com";

const freeService = { access: async () => ({ premium: false }) };
const premiumService = { access: async () => ({ premium: true }) };

async function makeDb() {
  // Same SQLite wiring as server/membership/database.mjs: Kysely's
  // better-sqlite3 protocol over Node's built-in SQLite, via an adapter
  // that SPREADS the parameter array. Passing the array straight to
  // node:sqlite makes it read it as named parameters
  // ("Unknown named parameter '0'").
  const native = new DatabaseSync(":memory:");
  native.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  const database = {
    close: () => native.close(),
    prepare(sql) {
      const statement = native.prepare(sql);
      return {
        reader: statement.columns().length > 0,
        all: (parameters) => statement.all(...parameters),
        run: (parameters) => statement.run(...parameters),
        iterate: (parameters) => statement.iterate(...parameters),
      };
    },
  };
  const db = new Kysely({ dialect: new SqliteDialect({ database }) });
  // The Premiere tables FK to the Better Auth `user` table, and the
  // dev database enforces foreign keys — so the test users must exist.
  const now = new Date().toISOString();
  await db.schema.createTable("user").ifNotExists()
    .addColumn("id", "varchar(36)", (c) => c.primaryKey())
    .addColumn("email", "varchar(255)", (c) => c.notNull())
    .addColumn("emailVerified", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("createdAt", "varchar(32)", (c) => c.notNull())
    .addColumn("updatedAt", "varchar(32)", (c) => c.notNull())
    .execute();
  await db.insertInto("user").values([
    { id: USER_ID, email: EMAIL, emailVerified: 1, createdAt: now, updatedAt: now },
    { id: OTHER_USER_ID, email: "other@example.com", emailVerified: 1, createdAt: now, updatedAt: now },
  ]).execute();
  await ensureMembershipSchema(db);
  return db;
}

function jobId() {
  return randomBytes(32).toString("hex");
}

// The WEBSITE side of the shared counter: the repo's real member
// service (Auto Caption reserve/access). Its `reserve` is the only
// server-enforced website quota, and it reads/writes the same
// aenural_daily_usage row the Premiere reserve functions use.
function websiteService(db) {
  return createMemberService(db, { local: true, sqlite: true, ownerEmail: "", testMode: true });
}

// Give a user a paid test order so the website service sees Premium
// (test_mode 1, matching testMode: true above).
async function makePremium(db, userId) {
  const now = new Date().toISOString();
  await db.insertInto("aenural_orders").values({
    id: randomUUID(),
    owner_id: userId,
    provider: "test",
    provider_order_id: `test-${userId}`,
    status: "paid",
    amount_minor: 2000,
    currency: "USD",
    test_mode: 1,
    provider_updated_at: now,
    created_at: now,
  }).execute();
}

async function startPairing(db, overrides = {}) {
  return startDevicePairing(db, {
    hubId: PREMIERE_HUB_ID,
    email: EMAIL,
    origin: ORIGIN,
    ...overrides,
  });
}

async function assertThrowsPremiere(promise, status, code) {
  await assert.rejects(promise, (error) => {
    assert.ok(error instanceof PremiereError, `expected PremiereError, got ${error}`);
    assert.equal(error.status, status, `expected status ${status}, got ${error.status} (${error.message})`);
    if (code !== undefined) assert.equal(error.code, code, `expected code ${code}, got ${error.code}`);
    assert.equal(typeof error.message, "string");
    assert.ok(error.message.length > 0);
    return true;
  });
}

// ---------------------------------------------------------------- device/start

test("device/start returns the pairing codes with expires_in 600 and a valid user_code", async () => {
  const db = await makeDb();
  const result = await startPairing(db);
  assert.equal(typeof result.device_code, "string");
  assert.ok(result.device_code.length >= 32, "device_code must be 32+ bytes of entropy");
  assert.match(result.user_code, /^[A-F0-9]{10}$/, "user_code must be exactly 10 uppercase hex chars");
  assert.equal(result.verification_uri, "https://aenural.com/premiere/pair");
  assert.equal(result.expires_in, 600);
  assert.ok(result.expires_in >= 1 && result.expires_in <= 900, "expires_in must be within the spec's 1-900 range");
  assert.equal(DEVICE_CODE_TTL_SECONDS, 600);
  const row = await db.selectFrom("premiere_device_codes").selectAll().where("device_code", "=", result.device_code).executeTakeFirst();
  assert.equal(row.status, "pending");
  assert.equal(row.email, EMAIL);
  assert.equal(row.hub_id, PREMIERE_HUB_ID);
  await db.destroy();
});

test("device/start validates hub_id and email", async () => {
  const db = await makeDb();
  await assertThrowsPremiere(startPairing(db, { hubId: "wrong-hub" }), 400, "INVALID_HUB");
  await assertThrowsPremiere(startPairing(db, { hubId: "" }), 400, "INVALID_HUB");
  await assertThrowsPremiere(startPairing(db, { email: "not-an-email" }), 400, "INVALID_EMAIL");
  await assertThrowsPremiere(startPairing(db, { email: "" }), 400, "INVALID_EMAIL");
  await assertThrowsPremiere(startPairing(db, { email: undefined }), 400, "INVALID_EMAIL");
  await db.destroy();
});

test("device/start lowercases the email and mints distinct user codes", async () => {
  const db = await makeDb();
  const first = await startPairing(db, { email: "User@Example.COM" });
  const second = await startPairing(db, { email: "user@example.com" });
  assert.notEqual(first.user_code, second.user_code);
  assert.notEqual(first.device_code, second.device_code);
  const row = await db.selectFrom("premiere_device_codes").selectAll().where("device_code", "=", first.device_code).executeTakeFirst();
  assert.equal(row.email, "user@example.com");
  await db.destroy();
});

// ---------------------------------------------------------------- device/poll

test("device/poll returns pending until approval, then approved with tokens", async () => {
  const db = await makeDb();
  const started = await startPairing(db);
  assert.deepEqual(await pollDeviceCode(db, { deviceCode: started.device_code }), { status: "pending" });
  await approveDeviceCode(db, { userCode: started.user_code, userId: USER_ID, email: EMAIL });
  const polled = await pollDeviceCode(db, { deviceCode: started.device_code });
  assert.equal(polled.status, "approved");
  assert.equal(polled.userId, USER_ID);
  assert.equal(polled.email, EMAIL);
  const tokens = await issueTokensForUser(db, SECRET, { userId: USER_ID, email: EMAIL });
  assert.equal(typeof tokens.access_token, "string");
  assert.equal(typeof tokens.refresh_token, "string");
  const verified = verifyAccessToken(SECRET, tokens.access_token);
  assert.equal(verified.userId, USER_ID);
  assert.equal(verified.email, EMAIL);
  // Only the SHA-256 hash of the refresh token is stored — never the token.
  const session = await db.selectFrom("premiere_sessions").selectAll().executeTakeFirst();
  assert.equal(session.refresh_token_hash, createHash("sha256").update(tokens.refresh_token).digest("hex"));
  assert.equal(session.revoked, 0);
  await db.destroy();
});

test("device/poll returns declined for a declined, expired, or unknown code", async () => {
  const db = await makeDb();
  const declined = await startPairing(db);
  await declineDeviceCode(db, { userCode: declined.user_code, userId: USER_ID, email: EMAIL });
  assert.deepEqual(await pollDeviceCode(db, { deviceCode: declined.device_code }), { status: "declined" });

  const expired = await startPairing(db);
  await db.updateTable("premiere_device_codes").set({ expires_at: new Date(Date.now() - 1000).toISOString() }).where("device_code", "=", expired.device_code).execute();
  assert.deepEqual(await pollDeviceCode(db, { deviceCode: expired.device_code }), { status: "declined" });

  // An unknown code is declined, not a 404 — the extension just keeps
  // polling until the code is approved or gives up.
  assert.deepEqual(await pollDeviceCode(db, { deviceCode: "no-such-code" }), { status: "declined" });
  await assertThrowsPremiere(pollDeviceCode(db, { deviceCode: "" }), 400, "INVALID_DEVICE_CODE");
  await db.destroy();
});

test("pair page lookup finds a pending code by code or by email", async () => {
  const db = await makeDb();
  const started = await startPairing(db);
  const byCode = await findPendingDeviceCode(db, { userCode: started.user_code });
  assert.equal(byCode.user_code, started.user_code);
  const byEmail = await findPendingDeviceCode(db, { email: EMAIL });
  assert.equal(byEmail.user_code, started.user_code);
  assert.equal(await findPendingDeviceCode(db, { userCode: "FFFFFFFFFF" }), null);
  assert.equal(await findPendingDeviceCode(db, { email: "nobody@example.com" }), null);
  await db.destroy();
});

test("approve is idempotent for the same user and 403 for another user", async () => {
  const db = await makeDb();
  const started = await startPairing(db);
  const first = await approveDeviceCode(db, { userCode: started.user_code, userId: USER_ID, email: EMAIL });
  assert.equal(first.status, "approved");
  assert.equal(first.user_id, USER_ID);
  const second = await approveDeviceCode(db, { userCode: started.user_code, userId: USER_ID, email: EMAIL });
  assert.equal(second.status, "approved");
  await assertThrowsPremiere(
    approveDeviceCode(db, { userCode: started.user_code, userId: OTHER_USER_ID, email: "other@example.com" }),
    403,
    "CODE_OWNER_MISMATCH",
  );
  await assertThrowsPremiere(approveDeviceCode(db, { userCode: "FFFFFFFFFF", userId: USER_ID, email: EMAIL }), 404, "CODE_NOT_FOUND");
  await db.destroy();
});

// ---------------------------------------------------------------- refresh / logout

test("auth/refresh rotates the refresh token; the old token then gets 401", async () => {
  const db = await makeDb();
  const first = await issueTokensForUser(db, SECRET, { userId: USER_ID, email: EMAIL });
  const rotated = await rotateRefreshToken(db, SECRET, { refreshToken: first.refresh_token });
  assert.equal(typeof rotated.access_token, "string");
  assert.equal(typeof rotated.refresh_token, "string");
  assert.notEqual(rotated.refresh_token, first.refresh_token);
  assert.equal(verifyAccessToken(SECRET, rotated.access_token).userId, USER_ID);
  // The old refresh token is revoked by the rotation.
  await assertThrowsPremiere(rotateRefreshToken(db, SECRET, { refreshToken: first.refresh_token }), 401, "UNAUTHORIZED");
  // The new one still works.
  await rotateRefreshToken(db, SECRET, { refreshToken: rotated.refresh_token });
  await assertThrowsPremiere(rotateRefreshToken(db, SECRET, { refreshToken: "not-a-token" }), 401, "UNAUTHORIZED");
  await assertThrowsPremiere(rotateRefreshToken(db, SECRET, { refreshToken: "" }), 401, "UNAUTHORIZED");
  await db.destroy();
});

test("auth/logout revokes by refresh token and by access token", async () => {
  const db = await makeDb();
  const first = await issueTokensForUser(db, SECRET, { userId: USER_ID, email: EMAIL });
  const second = await issueTokensForUser(db, SECRET, { userId: USER_ID, email: EMAIL });
  await revokeSessionByRefreshToken(db, { refreshToken: first.refresh_token });
  await assertThrowsPremiere(rotateRefreshToken(db, SECRET, { refreshToken: first.refresh_token }), 401, "UNAUTHORIZED");
  // The other session is untouched.
  await rotateRefreshToken(db, SECRET, { refreshToken: second.refresh_token });
  // Logout with an access token revokes ALL of the user's sessions.
  const third = await issueTokensForUser(db, SECRET, { userId: USER_ID, email: EMAIL });
  await revokeSessionsForUser(db, { userId: USER_ID });
  await assertThrowsPremiere(rotateRefreshToken(db, SECRET, { refreshToken: second.refresh_token }), 401, "UNAUTHORIZED");
  await assertThrowsPremiere(rotateRefreshToken(db, SECRET, { refreshToken: third.refresh_token }), 401, "UNAUTHORIZED");
  // Revoking an unknown token is a no-op success (logout is idempotent).
  await revokeSessionByRefreshToken(db, { refreshToken: "not-a-token" });
  await db.destroy();
});

test("access tokens expire and reject the wrong secret (401)", async () => {
  const db = await makeDb();
  const tokens = await issueTokensForUser(db, SECRET, { userId: USER_ID, email: EMAIL });
  assert.throws(() => verifyAccessToken("a-different-secret", tokens.access_token), (error) => error.status === 401);
  assert.throws(() => verifyAccessToken(SECRET, "not-a-jwt"), (error) => error.status === 401);
  assert.throws(() => verifyAccessToken(SECRET, ""), (error) => error.status === 401);
  // A token minted an hour ago (15-min TTL) is already expired.
  const { signAccessToken } = await import("../server/membership/premiere.mjs");
  const expired = signAccessToken(SECRET, { userId: USER_ID, email: EMAIL, nowMs: Date.now() - 60 * 60 * 1000 });
  assert.throws(() => verifyAccessToken(SECRET, expired), (error) => error.status === 401);
  await db.destroy();
});

// ---------------------------------------------------------------- /me

test("me returns the account shape for Free and Premium", async () => {
  const db = await makeDb();
  const free = await getPremiereAccount(db, freeService, USER_ID);
  assert.equal(free.user.id, USER_ID);
  assert.equal(free.plan, "free");
  assert.deepEqual(free.entitlements, [
    { tool_id: "captions", allowed: true },
    { tool_id: "silence_remover", allowed: true },
    { tool_id: "format_converter", allowed: true },
  ]);
  // The real site limit: 3 caption videos a day (not the spec example's 5).
  assert.deepEqual(free.caption_usage, { unlimited: false, remaining: 3, limit: 3 });
  assert.deepEqual(free.tool_usage.silence_remover, { unlimited: false, remaining: 3, limit: 3 });
  assert.deepEqual(free.tool_usage.format_converter, { unlimited: false, remaining: 3, limit: 3 });

  const premium = await getPremiereAccount(db, premiumService, USER_ID);
  assert.equal(premium.plan, "premium");
  assert.deepEqual(premium.caption_usage, { unlimited: true, remaining: null, limit: null });
  assert.deepEqual(premium.tool_usage.silence_remover, { unlimited: true, remaining: null, limit: null });
  await db.destroy();
});

test("me usage reflects a reserved job on the SHARED counter", async () => {
  const db = await makeDb();
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  const account = await getPremiereAccount(db, freeService, USER_ID);
  // CHANGED (shared counter, Dec 3, 2026): there is ONE counter of 3/day
  // for the whole account, so a captions reserve drops EVERY slot to 2 —
  // captions, Silence Remover and Format Converter alike. The old test
  // expected the tools to stay at 3 (per-tool counters); that is gone.
  assert.deepEqual(account.caption_usage, { unlimited: false, remaining: 2, limit: 3 });
  assert.deepEqual(account.tool_usage.silence_remover, { unlimited: false, remaining: 2, limit: 3 });
  assert.deepEqual(account.tool_usage.format_converter, { unlimited: false, remaining: 2, limit: 3 });
  await db.destroy();
});

// ---------------------------------------------------------------- usage

test("captions/usage reserve/complete/fail with idempotency", async () => {
  const db = await makeDb();
  const id = jobId();
  const reserved = await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal(reserved.state, "reserved");
  assert.deepEqual(reserved.usage, { unlimited: false, remaining: 2, limit: 3 });

  // Repeating the same reserve returns the same result without deducting twice.
  const repeated = await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal(repeated.state, "reserved");
  assert.deepEqual(repeated.usage, { unlimited: false, remaining: 2, limit: 3 });

  const completed = await completeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal(completed.state, "completed");
  assert.deepEqual(completed.usage, { unlimited: false, remaining: 2, limit: 3 });
  // Completing again is the same result (idempotent).
  const completedAgain = await completeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal(completedAgain.state, "completed");

  // Failing a different job releases its reservation.
  const failedId = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: failedId, premium: false });
  assert.deepEqual((await getPremiereUsage(db, { userId: USER_ID, premium: false })).caption_usage, { unlimited: false, remaining: 1, limit: 3 });
  const failed = await failUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: failedId, premium: false });
  assert.equal(failed.state, "failed");
  assert.deepEqual(failed.usage, { unlimited: false, remaining: 2, limit: 3 });
  await db.destroy();
});

test("captions/usage reserve returns 403 when the Free quota is exhausted", async () => {
  const db = await makeDb();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  await assertThrowsPremiere(
    reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false }),
    403,
    "QUOTA_EXCEEDED",
  );
  // Premium is unlimited — the same user can keep reserving.
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: true });
  const premiumUsage = await getPremiereUsage(db, { userId: USER_ID, premium: true });
  assert.deepEqual(premiumUsage.caption_usage, { unlimited: true, remaining: null, limit: null });
  await db.destroy();
});

test("usage validates job_id and tool_id, and rejects unknown jobs", async () => {
  const db = await makeDb();
  await assertThrowsPremiere(reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: "short", premium: false }), 400, "INVALID_JOB_ID");
  await assertThrowsPremiere(reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: "zzzz".repeat(16), premium: false }), 400, "INVALID_JOB_ID");
  await assertThrowsPremiere(reserveUsageJob(db, { userId: USER_ID, toolId: "unknown_tool", jobId: jobId(), premium: false }), 400, "INVALID_TOOL");
  await assertThrowsPremiere(completeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false }), 404, "JOB_NOT_FOUND");
  await assertThrowsPremiere(failUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false }), 404, "JOB_NOT_FOUND");
  // A job reserved by one user cannot be settled by another.
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  await assertThrowsPremiere(completeUsageJob(db, { userId: OTHER_USER_ID, toolId: "captions", jobId: id, premium: false }), 403, "JOB_OWNER_MISMATCH");
  await db.destroy();
});

test("usage jobs expire after 60 minutes (JOB_EXPIRED)", async () => {
  const db = await makeDb();
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  await db.updateTable("premiere_usage_jobs").set({ created_at: new Date(Date.now() - 61 * 60 * 1000).toISOString() }).where("job_id", "=", id).execute();
  // The first touch reports expiry AND settles the job as failed (with
  // the shared-counter refund) in a committed transaction.
  await assertThrowsPremiere(completeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false }), 410, "JOB_EXPIRED");
  // CHANGED (shared counter, Dec 3, 2026): the job is now settled as
  // failed, so a later touch sees a failed job (JOB_FAILED), not an
  // expired one. The old test expected JOB_EXPIRED here too — that only
  // held because the settle was rolled back with the throw; the refund
  // never landed. See the authorize test below for the fresh-expiry 410.
  await assertThrowsPremiere(authorizeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false }), 403, "JOB_FAILED");
  await db.destroy();
});

test("authorize reports JOB_EXPIRED for a stale reserved job (and settles it)", async () => {
  const db = await makeDb();
  const service = websiteService(db);
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal((await service.access(USER_ID)).used, 1);
  await db.updateTable("premiere_usage_jobs").set({ created_at: new Date(Date.now() - 61 * 60 * 1000).toISOString() }).where("job_id", "=", id).execute();
  // A fresh (never-touched) stale job reports 410 on authorize...
  await assertThrowsPremiere(authorizeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false }), 410, "JOB_EXPIRED");
  // ... and the settle refunded its shared unit back to the website counter.
  assert.equal((await service.access(USER_ID)).used, 0);
  assert.equal((await service.access(USER_ID)).remaining, 3);
  await db.destroy();
});

test("captions/authorize returns ok for a reserved job, 403 when quota is exhausted", async () => {
  const db = await makeDb();
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.deepEqual(await authorizeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false }), { ok: true });
  await assertThrowsPremiere(authorizeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false }), 404, "JOB_NOT_FOUND");
  // With no job_id, authorize is a pure quota check: exhausted -> 403.
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  await assertThrowsPremiere(authorizeUsageJob(db, { userId: USER_ID, toolId: "captions", premium: false }), 403, "QUOTA_EXCEEDED");
  // A failed job cannot be authorized.
  const failedId = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: failedId, premium: true });
  await failUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: failedId, premium: true });
  await assertThrowsPremiere(authorizeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: failedId, premium: true }), 403, "JOB_FAILED");
  await db.destroy();
});

test("tools/usage draws from the SAME shared counter as captions", async () => {
  const db = await makeDb();
  const id = jobId();
  const reserved = await reserveUsageJob(db, { userId: USER_ID, toolId: "silence_remover", jobId: id, premium: false });
  assert.equal(reserved.state, "reserved");
  assert.deepEqual(reserved.usage, { unlimited: false, remaining: 2, limit: 3 });
  const account = await getPremiereAccount(db, freeService, USER_ID);
  // CHANGED (shared counter, Dec 3, 2026): a Silence Remover reserve
  // consumes 1 of the shared 3, so captions drop to 2 as well. The old
  // test expected captions to stay at 3 (per-tool counters); that is gone.
  assert.deepEqual(account.caption_usage, { unlimited: false, remaining: 2, limit: 3 });
  assert.deepEqual(account.tool_usage.silence_remover, { unlimited: false, remaining: 2, limit: 3 });
  const converterId = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "format_converter", jobId: converterId, premium: false });
  const completed = await completeUsageJob(db, { userId: USER_ID, toolId: "format_converter", jobId: converterId, premium: false });
  assert.equal(completed.state, "completed");
  // Two reserves consumed 2 of the shared 3, so 1 remains.
  assert.deepEqual((await getPremiereUsage(db, { userId: USER_ID, premium: false })).caption_usage, { unlimited: false, remaining: 1, limit: 3 });
  await assertThrowsPremiere(completeUsageJob(db, { userId: USER_ID, toolId: "format_converter", jobId: jobId(), premium: false }), 404, "JOB_NOT_FOUND");
  await db.destroy();
});

// ---------------------------------------------------------------- shared counter (website <-> Premiere)
// Faisal's decision (Dec 3, 2026): ONE counter for Premiere and the
// website. These tests prove it both ways using the repo's REAL member
// service on the website side — not a mock.

test("a website Auto Caption reserve reduces Premiere remaining (one shared counter)", async () => {
  const db = await makeDb();
  const service = websiteService(db);
  // Website side first: one Auto Caption video via the REAL member service.
  const reserved = await service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" });
  assert.equal(reserved.reused, false);
  // The website counter now reads used=1 ...
  const website = await service.access(USER_ID);
  assert.equal(website.used, 1);
  assert.equal(website.remaining, 2);
  // ... and Premiere sees the SAME 1 used, on every slot.
  const usage = await getPremiereUsage(db, { userId: USER_ID, premium: false });
  assert.deepEqual(usage.caption_usage, { unlimited: false, remaining: 2, limit: 3 });
  assert.deepEqual(usage.tool_usage.silence_remover, { unlimited: false, remaining: 2, limit: 3 });
  assert.deepEqual(usage.tool_usage.format_converter, { unlimited: false, remaining: 2, limit: 3 });
  await db.destroy();
});

test("a Premiere reserve reduces the website remaining count", async () => {
  const db = await makeDb();
  const service = websiteService(db);
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  const website = await service.access(USER_ID);
  assert.equal(website.used, 1);
  assert.equal(website.remaining, 2);
  // And the website's own reserves now see only 2 left.
  await service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" });
  await service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" });
  assert.equal((await service.access(USER_ID)).remaining, 0);
  await db.destroy();
});

test("website + Premiere combined hit the shared 3-a-day cap from both sides", async () => {
  const db = await makeDb();
  const service = websiteService(db);
  // 2 website videos + 1 Premiere caption = 3 used.
  await service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" });
  await service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" });
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: false });
  // The next Premiere reserve is blocked (403, the spec's shape) ...
  await assertThrowsPremiere(
    reserveUsageJob(db, { userId: USER_ID, toolId: "silence_remover", jobId: jobId(), premium: false }),
    403,
    "QUOTA_EXCEEDED",
  );
  // ... and the next website reserve is blocked too (429, the website's
  // existing shape) — same counter, each side reports it its own way.
  await assert.rejects(
    service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" }),
    (error) => error.code === "DAILY_LIMIT" && error.status === 429,
  );
  await db.destroy();
});

test("a Premiere fail refunds the website counter", async () => {
  const db = await makeDb();
  const service = websiteService(db);
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal((await service.access(USER_ID)).used, 1);
  await failUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal((await service.access(USER_ID)).used, 0);
  assert.equal((await service.access(USER_ID)).remaining, 3);
  // Failing again is idempotent and does not refund twice.
  await failUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal((await service.access(USER_ID)).used, 0);
  await db.destroy();
});

test("settling an expired job refunds the shared counter", async () => {
  const db = await makeDb();
  const service = websiteService(db);
  const id = jobId();
  await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false });
  assert.equal((await service.access(USER_ID)).used, 1);
  await db.updateTable("premiere_usage_jobs").set({ created_at: new Date(Date.now() - 61 * 60 * 1000).toISOString() }).where("job_id", "=", id).execute();
  // Touching the expired job settles it as failed and refunds the unit.
  await assertThrowsPremiere(completeUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: id, premium: false }), 410, "JOB_EXPIRED");
  assert.equal((await service.access(USER_ID)).used, 0);
  assert.equal((await service.access(USER_ID)).remaining, 3);
  await db.destroy();
});

test("Premium is unlimited on the shared counter from both sides", async () => {
  const db = await makeDb();
  await makePremium(db, USER_ID);
  const service = websiteService(db);
  assert.equal((await service.access(USER_ID)).premium, true);
  // 5 Premiere reserves + 1 website reserve — none of them capped.
  for (let i = 0; i < 5; i++) {
    await reserveUsageJob(db, { userId: USER_ID, toolId: "captions", jobId: jobId(), premium: true });
  }
  await service.reserve(USER_ID, { videoId: randomUUID(), duration: 30, quality: "fast" });
  const usage = await getPremiereUsage(db, { userId: USER_ID, premium: true });
  assert.deepEqual(usage.caption_usage, { unlimited: true, remaining: null, limit: null });
  await db.destroy();
});

// ---------------------------------------------------------------- releases

test("hub/releases/latest validation accepts a good hub and version and rejects bad ones", async () => {
  assert.deepEqual(validateReleaseQuery(PREMIERE_HUB_ID, "0.6.10"), { release: null });
  assert.deepEqual(validateReleaseQuery(PREMIERE_HUB_ID, "0.6.11"), { release: null });
  assert.throws(() => validateReleaseQuery("unknown-hub", "0.6.10"), (error) => error.status === 400);
  assert.throws(() => validateReleaseQuery(PREMIERE_HUB_ID, "not-a-version"), (error) => error.status === 400);
  assert.throws(() => validateReleaseQuery(PREMIERE_HUB_ID, ""), (error) => error.status === 400);
  // Strict X.Y.Z only — a prerelease suffix is not a valid version here.
  assert.throws(() => validateReleaseQuery(PREMIERE_HUB_ID, "0.6.10-beta.1"), (error) => error.status === 400);
  assert.throws(() => validateReleaseQuery(null, null), (error) => error.status === 400);
});

// ---------------------------------------------------------------- migration + schema

test("migration 003 creates exactly the 3 Premiere tables and nothing destructive", async () => {
  const sql = readFileSync(join(__dirname, "../server/membership/migrations/003-premiere.sql"), "utf8");
  for (const table of ["premiere_device_codes", "premiere_sessions", "premiere_usage_jobs"]) {
    assert.ok(sql.includes(`create table if not exists \`${table}\``), `003 must create ${table}`);
  }
  assert.ok(!/drop\s+table/i.test(sql), "003 must not DROP anything");
  assert.ok(!/alter\s+table/i.test(sql), "003 must not ALTER any existing table");
  assert.ok(sql.includes("premiere_device_codes_user_id_fk"), "device_codes FK must be named");
  assert.ok(sql.includes("premiere_sessions_user_id_fk"), "sessions FK must be named");
  assert.ok(sql.includes("premiere_usage_jobs_user_id_fk"), "usage_jobs FK must be named");
  assert.ok(sql.includes("`revoked` integer"), "revoked must be integer 0/1, not boolean");
  assert.ok(sql.includes("varchar(32)"), "timestamps must be varchar(32) ISO strings");
  assert.ok(!/timestamp\(3\)/i.test(sql), "003 must not use MySQL TIMESTAMP columns");
});

test("schema.mjs includes the 3 Premiere tables and their indexes", async () => {
  const source = readFileSync(join(__dirname, "../server/membership/schema.mjs"), "utf8");
  for (const table of ["premiere_device_codes", "premiere_sessions", "premiere_usage_jobs"]) {
    assert.ok(source.includes(`createTable('${table}')`), `schema.mjs must define ${table}`);
  }
  for (const index of [
    "premiere_device_codes_user_code_idx",
    "premiere_device_codes_email_status_idx",
    "premiere_device_codes_user_id_idx",
    "premiere_sessions_user_id_idx",
    "premiere_usage_jobs_user_tool_created_idx",
  ]) {
    assert.ok(source.includes(index), `schema.mjs must define index ${index}`);
  }
});
