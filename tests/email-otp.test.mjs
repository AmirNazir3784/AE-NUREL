// Tests for the email OTP verification flow (Better Auth 1.7.14).
//
// Two layers, in one file:
//   * Pure tests — email-otp.mjs, pending-verification.mjs, config.mjs.
//     Dependency-free: they run with `node --test` and no node_modules.
//   * Integration tests — the real auth instance against a temporary
//     SQLite database in local-outbox mode (AENURAL_EMAIL_TRANSPORT=
//     local-outbox), using the same mkdtemp pattern as
//     tests/membership-server.test.mjs. They are skipped automatically
//     when better-auth/kysely/mysql2/nodemailer are not installed, and
//     run as part of `npm test` in the repo. No real email is ever sent
//     and no live database is touched.
//
// Rate-limit note: Better Auth limits are per IP + path, so each test
// uses its own x-forwarded-for address (local mode reads that header)
// and the wrong-attempt sequence uses a fresh address per attempt.
// That isolates the OTP attempt counter from the per-IP rate limit;
// the rate limit itself is covered by the plugin's own defaults and
// the customRules in auth.mjs, not by hammering one bucket here.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  OTP_LENGTH,
  OTP_EXPIRES_IN_SECONDS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_EMAIL_SUBJECT,
  SUPPORT_EMAIL,
  buildOtpEmail,
  escapeHtml,
  isOtpResendCoolingDown,
  maskEmail,
  otpIdentifier,
  resolveEmailTransport,
  assertEmailTransportFlag,
} from '../server/membership/email-otp.mjs';
import {
  PENDING_VERIFICATION_COOKIE,
  PENDING_VERIFICATION_MAX_AGE_SECONDS,
  PENDING_VERIFICATION_RECOVERY_MESSAGE,
  PENDING_VERIFICATION_SIGNATURE_COOKIE,
  clearPendingVerificationCookieHeader,
  clearPendingVerificationSignatureCookieHeader,
  handlePendingVerificationRecovery,
  handlePendingVerificationStatus,
  isValidPendingEmail,
  pendingVerificationCookieHeader,
  pendingVerificationSignatureCookieHeader,
  pendingVerificationStatus,
  readPendingVerificationEmail,
} from '../server/membership/pending-verification.mjs';
import { recordOtpDeliverySent } from '../server/membership/otp-delivery.mjs';
import { membershipConfig } from '../server/membership/config.mjs';

describe('OTP policy constants', () => {
  it('is a 6-digit code, 5-minute expiry, 5 attempts, 60s resend cooldown', () => {
    assert.equal(OTP_LENGTH, 6);
    assert.equal(OTP_EXPIRES_IN_SECONDS, 300);
    assert.equal(OTP_MAX_ATTEMPTS, 5);
    assert.equal(OTP_RESEND_COOLDOWN_SECONDS, 60);
  });
});

describe('buildOtpEmail', () => {
  it('sends the branded subject with plain-text + HTML bodies', () => {
    const mail = buildOtpEmail({ email: 'alice@example.test', otp: '288968' });
    assert.equal(mail.subject, OTP_EMAIL_SUBJECT);
    assert.equal(mail.subject, 'Your AENural verification code');
    assert.match(mail.text, /288968/);
    assert.match(mail.text, /5 minutes/);
    assert.match(mail.text, new RegExp(SUPPORT_EMAIL.replace('.', '\\.')));
    assert.match(mail.text, /Never share this code/);
    assert.match(mail.html, /288968/);
    assert.match(mail.html, /5 minutes/);
    assert.match(mail.html, /Never share this code/);
    // No verification link anywhere in the OTP email.
    assert.doesNotMatch(mail.text, /https?:\/\//);
    assert.doesNotMatch(mail.html, /verify-email\?token=/);
  });
  it('treats the code as a string (a leading zero is significant)', () => {
    const mail = buildOtpEmail({ email: 'alice@example.test', otp: '042913' });
    assert.match(mail.text, /042913/);
  });
  it('refuses to build mail for a malformed code or address', () => {
    for (const otp of ['12345', '1234567', '12345a', 288968, '', null]) {
      assert.throws(() => buildOtpEmail({ email: 'alice@example.test', otp }), /6-digit/);
    }
    assert.throws(() => buildOtpEmail({ email: 'not-an-email', otp: '288968' }), /email/);
  });
  it('escapes the recipient address in the HTML body', () => {
    assert.equal(escapeHtml('<a@b>&"'), '&lt;a@b&gt;&amp;&quot;');
    const mail = buildOtpEmail({ email: 'a<b@example.test', otp: '288968' });
    assert.doesNotMatch(mail.html, /a<b@example\.test/);
  });
});

describe('otpIdentifier', () => {
  it('matches Better Auth 1.7.14 verification-row identifiers', () => {
    assert.equal(otpIdentifier('email-verification', 'alice@example.test'), 'email-verification-otp-alice@example.test');
    assert.equal(otpIdentifier('sign-in', 'alice@example.test'), 'sign-in-otp-alice@example.test');
  });
});

describe('maskEmail', () => {
  it('masks the local part and keeps the domain', () => {
    assert.equal(maskEmail('alice@example.test'), 'al***@example.test');
    assert.equal(maskEmail('ab@example.test'), 'a***@example.test');
    assert.equal(maskEmail('a@example.test'), 'a***@example.test');
    assert.equal(maskEmail('not-an-email'), '***');
    assert.equal(maskEmail(null), '***');
  });
});

describe('isOtpResendCoolingDown', () => {
  const now = Date.now();
  it('is cooling down within 60s of the previous send', () => {
    assert.equal(isOtpResendCoolingDown(new Date(now - 30_000), now), true);
    assert.equal(isOtpResendCoolingDown(new Date(now - 59_000).toISOString(), now), true);
    assert.equal(isOtpResendCoolingDown(now - 10_000, now), true);
  });
  it('is not cooling down after 60s, or with no previous send', () => {
    assert.equal(isOtpResendCoolingDown(new Date(now - 60_000), now), false);
    assert.equal(isOtpResendCoolingDown(new Date(now - 120_000), now), false);
    assert.equal(isOtpResendCoolingDown(null, now), false);
    assert.equal(isOtpResendCoolingDown(undefined, now), false);
    assert.equal(isOtpResendCoolingDown('not-a-date', now), false);
  });
});

describe('resolveEmailTransport (no silent outbox fallback)', () => {
  const smtpEnv = { SMTP_HOST: 'smtp.hostinger.com', SMTP_USER: 'support@aenural.com', SMTP_PASSWORD: 'secret', MAIL_FROM: 'support@aenural.com' };
  it('uses SMTP whenever SMTP is configured, even in local mode', () => {
    assert.equal(resolveEmailTransport(smtpEnv, { local: true, sqlite: true }), 'smtp');
    assert.equal(resolveEmailTransport(smtpEnv, { local: false, sqlite: false }), 'smtp');
  });
  it('uses the local outbox only behind the explicit flag in local/SQLite mode', () => {
    assert.equal(resolveEmailTransport({ AENURAL_EMAIL_TRANSPORT: 'local-outbox' }, { local: true, sqlite: true }), 'local-outbox');
    assert.equal(resolveEmailTransport({ AENURAL_EMAIL_TRANSPORT: 'local-outbox' }, { local: false, sqlite: true }), 'local-outbox');
  });
  it('never falls back to the outbox when SMTP is configured', () => {
    // Resolution is a pure function of configuration, never of a send
    // outcome: with SMTP configured the answer is always 'smtp', so a
    // failed SMTP send has no outbox branch to fall into.
    for (const flag of [undefined, '', 'smtp']) {
      const env = { ...smtpEnv, ...(flag === undefined ? {} : { AENURAL_EMAIL_TRANSPORT: flag }) };
      assert.equal(resolveEmailTransport(env, { local: true, sqlite: true }), 'smtp');
    }
  });
  it('throws instead of sending when no transport is configured', () => {
    assert.throws(() => resolveEmailTransport({}, { local: true, sqlite: true }), /AENURAL_EMAIL_TRANSPORT=local-outbox/);
    assert.throws(() => resolveEmailTransport({}, { local: false, sqlite: false }), /SMTP is required/);
    assert.throws(() => resolveEmailTransport({ AENURAL_EMAIL_TRANSPORT: 'smtp' }, { local: true, sqlite: true }), /requires SMTP_HOST/);
    assert.throws(() => resolveEmailTransport({ AENURAL_EMAIL_TRANSPORT: 'local-outbox' }, { local: false, sqlite: false }), /local development only/);
    assert.throws(() => resolveEmailTransport({ AENURAL_EMAIL_TRANSPORT: 'carrier-pigeon' }, { local: true, sqlite: true }), /must be "smtp" or "local-outbox"/);
  });
});

describe('membershipConfig — email transport flag', () => {
  let directory;
  before(async () => {
    directory = await mkdtemp(path.join(os.tmpdir(), 'aenural-otp-config-'));
  });
  after(async () => { if (directory) await rm(directory, { recursive: true, force: true }); });
  const productionMysqlEnv = (overrides = {}) => ({
    NODE_ENV: 'production',
    AENURAL_MEMBERSHIP_ENABLED: '1',
    BETTER_AUTH_URL: 'https://aenural.com',
    BETTER_AUTH_SECRET: 'x'.repeat(40),
    DB_HOST: '127.0.0.1',
    DB_NAME: 'aenural_test', DB_USER: 'aenural_test', DB_PASSWORD: 'test-password',
    SMTP_HOST: 'smtp.hostinger.com', SMTP_USER: 'support@aenural.com',
    SMTP_PASSWORD: 'test-password', MAIL_FROM: 'support@aenural.com',
    AUTH_TRUSTED_IP_HEADER: 'x-real-ip',
    ...overrides,
  });
  it('rejects local-outbox in production and unknown flag values', () => {
    assert.throws(() => membershipConfig(productionMysqlEnv({ AENURAL_EMAIL_TRANSPORT: 'local-outbox' })), /local development only/);
    assert.throws(() => membershipConfig(productionMysqlEnv({ AENURAL_EMAIL_TRANSPORT: 'nope' })), /must be "smtp" or "local-outbox"/);
    assert.throws(() => assertEmailTransportFlag({ AENURAL_EMAIL_TRANSPORT: 'local-outbox' }, { local: false, sqlite: false }), /local development only/);
  });
  it('accepts an unset flag and keeps the SQLite dev default', () => {
    assert.equal(membershipConfig(productionMysqlEnv()).sqlite, false);
    const dev = membershipConfig({ NODE_ENV: 'development', AENURAL_LOCAL_DATA_DIR: directory, BETTER_AUTH_URL: 'http://localhost:3000' });
    assert.equal(dev.sqlite, true);
    assert.equal(dev.mysqlTls, null);
  });
});

describe('pending-verification cookie', () => {
  it('holds only the email, httpOnly, SameSite=Lax, 10-minute Max-Age', () => {
    const header = pendingVerificationCookieHeader('alice@example.test', { secure: false });
    assert.match(header, new RegExp(`^${PENDING_VERIFICATION_COOKIE}=alice%40example\\.test; Max-Age=${PENDING_VERIFICATION_MAX_AGE_SECONDS}; Path=/; HttpOnly; SameSite=Lax$`));
    assert.doesNotMatch(header, /Secure/);
    assert.equal(readPendingVerificationEmail(header), 'alice@example.test');
    assert.deepEqual(pendingVerificationStatus(header), { email: 'alice@example.test', emailMasked: 'al***@example.test', delivery: 'unknown' });
  });
  it('sets Secure outside local mode and clears with Max-Age=0', () => {
    assert.match(pendingVerificationCookieHeader('alice@example.test', { secure: true }), /; Secure$/);
    const cleared = clearPendingVerificationCookieHeader({ secure: true });
    assert.match(cleared, new RegExp(`^${PENDING_VERIFICATION_COOKIE}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; HttpOnly; SameSite=Lax; Secure$`));
    assert.equal(readPendingVerificationEmail(cleared), null);
  });
  it('rejects malformed cookie values instead of trusting them', () => {
    assert.equal(readPendingVerificationEmail(''), null);
    assert.equal(readPendingVerificationEmail(`${PENDING_VERIFICATION_COOKIE}=not-an-email`), null);
    assert.equal(readPendingVerificationEmail(`${PENDING_VERIFICATION_COOKIE}=%E0%A4%A`), null);
    assert.equal(readPendingVerificationEmail('other=alice@example.test'), null);
    assert.equal(isValidPendingEmail('a@b'), false);
    assert.equal(isValidPendingEmail('alice@example.test'), true);
    assert.throws(() => pendingVerificationCookieHeader('not-an-email'), /valid email/);
  });
  it('serves the masked status from the cookie header', async () => {
    const response = handlePendingVerificationStatus(
      new Request('http://localhost:3000/api/membership/pending-verification', {
        headers: { cookie: pendingVerificationCookieHeader('alice@example.test') },
      }),
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { email: 'alice@example.test', emailMasked: 'al***@example.test', delivery: 'unknown' });
    const empty = handlePendingVerificationStatus(new Request('http://localhost:3000/api/membership/pending-verification'));
    assert.deepEqual(await empty.json(), { email: null, emailMasked: null, delivery: 'unknown' });
  });
  it('reports delivery only with a valid sign-up signature cookie (Phase 4)', async () => {
    // The recovery route sets the email cookie for ANY well-formed
    // address, so reporting delivery for it would let anyone learn
    // whether an unverified account exists for an address. Delivery
    // is reported only when the HMAC signature cookie set at sign-up
    // verifies for that address.
    const secret = 'test-signing-secret-32-chars-minimum';
    const email = 'sig-gate@example.test';
    recordOtpDeliverySent(email);
    const emailCookie = pendingVerificationCookieHeader(email, { secure: false });
    const sigCookie = pendingVerificationSignatureCookieHeader(email, secret, { secure: false });
    assert.match(sigCookie, new RegExp(`^${PENDING_VERIFICATION_SIGNATURE_COOKIE}=[A-Za-z0-9_-]+; Max-Age=${PENDING_VERIFICATION_MAX_AGE_SECONDS}; Path=/; HttpOnly; SameSite=Lax$`));
    // Unsigned (recovery-set) cookie: email is shown, delivery is not.
    assert.deepEqual(pendingVerificationStatus(emailCookie), { email, emailMasked: 'si***@example.test', delivery: 'unknown' });
    // Signed cookie: delivery is reported.
    assert.deepEqual(pendingVerificationStatus(`${emailCookie}; ${sigCookie.split(';')[0]}`, { secret }), { email, emailMasked: 'si***@example.test', delivery: 'sent' });
    // Wrong secret, tampered signature, or a signature for another email: unknown.
    assert.equal(pendingVerificationStatus(`${emailCookie}; ${sigCookie.split(';')[0]}`, { secret: 'a-different-secret-32-chars-min' }).delivery, 'unknown');
    const sigValue = sigCookie.split(';')[0].split('=')[1];
    const tamperedValue = sigValue.slice(0, -1) + (sigValue.endsWith('A') ? 'B' : 'A');
    assert.equal(pendingVerificationStatus(`${emailCookie}; ${PENDING_VERIFICATION_SIGNATURE_COOKIE}=${tamperedValue}`, { secret }).delivery, 'unknown');
    const otherSig = pendingVerificationSignatureCookieHeader('other@example.test', secret, { secure: false });
    assert.equal(pendingVerificationStatus(`${emailCookie}; ${otherSig.split(';')[0]}`, { secret }).delivery, 'unknown');
    // The status handler passes the secret through; the email is still
    // returned without one, just without delivery.
    const response = handlePendingVerificationStatus(
      new Request('http://localhost:3000/api/membership/pending-verification', {
        headers: { cookie: `${emailCookie}; ${sigCookie.split(';')[0]}` },
      }),
      { secret },
    );
    assert.deepEqual(await response.json(), { email, emailMasked: 'si***@example.test', delivery: 'sent' });
    // Clearing removes the signature too.
    assert.match(clearPendingVerificationSignatureCookieHeader({ secure: false }), new RegExp(`^${PENDING_VERIFICATION_SIGNATURE_COOKIE}=; Max-Age=0;`));
    assert.throws(() => pendingVerificationSignatureCookieHeader(email, ''), /signing secret/);
    assert.throws(() => pendingVerificationSignatureCookieHeader('not-an-email', secret), /valid email/);
  });
});

// --- Integration: real Better Auth 1.7.14, temporary SQLite, local outbox ---
let integration = null;
let integrationError = null;
try {
  const authMod = await import('../server/membership/auth.mjs');
  const dbMod = await import('../server/membership/database.mjs');
  integration = { ...authMod, ...dbMod };
} catch (error) {
  integrationError = error;
}

describe('email OTP integration (live Better Auth, skipped without dependencies)', { skip: !integration }, () => {
  let directory;
  let auth;
  let db;
  let config;
  const origin = 'http://localhost:3000';
  const password = 'QA-Sample-Creator-123456';
  const ipFor = (n) => `10.20.30.${n}`;
  let ipCounter = 0;
  const nextIp = () => ipFor(++ipCounter);

  const call = (endpoint, body, ip = nextIp()) =>
    auth.handler(new Request(origin + '/api/auth/' + endpoint, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json', 'x-forwarded-for': ip },
      body: JSON.stringify(body),
    }));
  const setCookies = (response) => response.headers.getSetCookie();
  const hasCookie = (response, name) => setCookies(response).some((value) => value.startsWith(name + '='));
  async function mailAll(email, subjectPart) {
    const files = (await readdir(directory)).filter((name) => name.startsWith('mail-'));
    const all = await Promise.all(files.map(async (name) => JSON.parse(await readFile(path.join(directory, name), 'utf8'))));
    return all
      .filter((message) => message.to === email && message.subject.includes(subjectPart))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const codeFromMail = (message) => message.text.match(/\b(\d{6})\b/)?.[1];
  async function ageVerificationRow(email) {
    await db.updateTable('verification')
      .set({ createdAt: new Date(Date.now() - 120_000).toISOString() })
      .where('identifier', '=', otpIdentifier('email-verification', email))
      .execute();
  }
  async function register(email, ip) {
    const response = await call('sign-up/email', { name: 'QA Creator', email, password, callbackURL: origin + '/sign-in' }, ip);
    assert.equal(response.status, 200, `sign-up for ${email} should succeed`);
    const body = await response.json();
    assert.equal(body.token, null, 'no session is issued at sign-up');
    assert.equal(body.user.emailVerified, false);
    return { response, body };
  }

  before(async () => {
    directory = await mkdtemp(path.join(os.tmpdir(), 'aenural-email-otp-'));
    process.env.NODE_ENV = 'test';
    process.env.AENURAL_MEMBERSHIP_ENABLED = '1';
    process.env.AENURAL_LOCAL_DATA_DIR = directory;
    process.env.AENURAL_EMAIL_TRANSPORT = 'local-outbox';
    process.env.BETTER_AUTH_URL = origin;
    auth = await integration.membershipAuth();
    ({ db, config } = await integration.membershipDatabase());
  });
  after(async () => {
    await db?.destroy();
    const resolved = path.resolve(directory || '');
    const allowed = path.resolve(os.tmpdir()) + path.sep + 'aenural-email-otp-';
    if (resolved.toLowerCase().startsWith(allowed.toLowerCase())) await rm(resolved, { recursive: true, force: true });
  });

  it('sign-up sends a 6-digit OTP email (not a link) and sets the pending cookie', async () => {
    const email = 'otp-signup@example.test';
    const { response } = await register(email, nextIp());
    assert.ok(hasCookie(response, PENDING_VERIFICATION_COOKIE), 'sign-up sets the pending-verification cookie');
    const cookie = setCookies(response).find((value) => value.startsWith(PENDING_VERIFICATION_COOKIE + '='));
    const sigCookie = setCookies(response).find((value) => value.startsWith(PENDING_VERIFICATION_SIGNATURE_COOKIE + '='));
    assert.ok(sigCookie, 'sign-up sets the delivery-signature cookie (Phase 4 oracle guard)');
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Max-Age=600/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, new RegExp(encodeURIComponent(email)));
    assert.doesNotMatch(cookie, /Secure/, 'local mode uses plain HTTP, so no Secure flag');
    // Stage F: the send was recorded as delivered (the local-outbox
    // write succeeded), so the verify page can trust the status instead
    // of guessing whether a code is on its way. Phase 4: delivery is
    // reported only for the signed sign-up session, so the request must
    // carry both cookies and the server secret — exactly as the app
    // route does (see src/app/api/membership/[...path]/route.ts).
    const statusResponse = handlePendingVerificationStatus(new Request(origin + '/api/membership/pending-verification', {
      headers: { cookie: `${cookie.split(';')[0]}; ${sigCookie.split(';')[0]}` },
    }), { secret: config.secret });
    assert.deepEqual(await statusResponse.json(), { email, emailMasked: maskEmail(email), delivery: 'sent' });
    const messages = await mailAll(email, 'verification code');
    assert.equal(messages.length, 1, 'exactly one OTP mail is sent at sign-up');
    assert.equal(messages[0].subject, OTP_EMAIL_SUBJECT);
    assert.match(messages[0].text, /\b\d{6}\b/);
    assert.equal(messages[0].url, null, 'OTP mail carries no verification link');
    assert.equal((await mailAll(email, 'Verify your AENural email')).length, 0, 'no link verification mail is sent');
    // Unverified users still cannot sign in.
    const blocked = await call('sign-in/email', { email, password }, nextIp());
    assert.equal(blocked.status, 403);
  });

  it('resend within 60s is silently dropped with the same generic success', async () => {
    const email = 'otp-cooldown@example.test';
    await register(email, nextIp());
    const before = await mailAll(email, 'verification code');
    assert.equal(before.length, 1);
    const resend = await call('email-otp/send-verification-otp', { email, type: 'email-verification' }, nextIp());
    assert.equal(resend.status, 200);
    assert.deepEqual(await resend.json(), { success: true });
    const after = await mailAll(email, 'verification code');
    assert.equal(after.length, 1, 'no new code is created or sent inside the cooldown');
    assert.equal(codeFromMail(after[0]), codeFromMail(before[0]), 'the original code is untouched');
  });

  it('send for an unknown address returns the same generic success and sends nothing', async () => {
    const response = await call('email-otp/send-verification-otp', { email: 'nobody-here@example.test', type: 'email-verification' }, nextIp());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.equal((await mailAll('nobody-here@example.test', 'verification code')).length, 0);
  });

  it('resend after the cooldown rotates the code and the old code stops working', async () => {
    const email = 'otp-rotate@example.test';
    const ip = nextIp();
    await register(email, ip);
    const first = (await mailAll(email, 'verification code'))[0];
    const firstCode = codeFromMail(first);
    await ageVerificationRow(email);
    const resend = await call('email-otp/send-verification-otp', { email, type: 'email-verification' }, nextIp());
    assert.equal(resend.status, 200);
    const messages = await mailAll(email, 'verification code');
    assert.equal(messages.length, 2, 'a new code is sent after the cooldown');
    const secondCode = codeFromMail(messages[0]);
    assert.notEqual(secondCode, firstCode, 'the new code differs from the old one');
    const stale = await call('email-otp/verify-email', { email, otp: firstCode }, nextIp());
    assert.equal(stale.status, 400);
    assert.equal((await stale.json()).code, 'INVALID_OTP');
    const good = await call('email-otp/verify-email', { email, otp: secondCode }, nextIp());
    assert.equal(good.status, 200);
    const goodBody = await good.json();
    assert.equal(goodBody.status, true);
    assert.equal(goodBody.user.emailVerified, true);
    assert.ok(goodBody.token, 'a session token is issued only after successful OTP verification');
    assert.ok(hasCookie(good, 'better-auth.session_token'), 'the session cookie is set on verification');
    const cleared = setCookies(good).find((value) => value.startsWith(PENDING_VERIFICATION_COOKIE + '='));
    assert.match(cleared, /Max-Age=0/, 'the pending cookie is cleared after verification');
    const login = await call('sign-in/email', { email, password }, nextIp());
    assert.equal(login.status, 200, 'password sign-in works after OTP verification');
  });

  it('five wrong codes invalidate the code (TOO_MANY_ATTEMPTS on the sixth)', async () => {
    const email = 'otp-attempts@example.test';
    await register(email, nextIp());
    const code = codeFromMail((await mailAll(email, 'verification code'))[0]);
    for (let attempt = 1; attempt <= 5; attempt++) {
      const wrong = await call('email-otp/verify-email', { email, otp: '111111' }, `10.20.40.${attempt}`);
      assert.equal(wrong.status, 400, `wrong attempt ${attempt} is rejected`);
      assert.equal((await wrong.json()).code, 'INVALID_OTP');
    }
    const sixth = await call('email-otp/verify-email', { email, otp: '111111' }, '10.20.40.6');
    assert.equal(sixth.status, 403);
    assert.equal((await sixth.json()).code, 'TOO_MANY_ATTEMPTS');
    // The code is gone after TOO_MANY_ATTEMPTS: even the right code fails.
    const gone = await call('email-otp/verify-email', { email, otp: code }, '10.20.40.7');
    assert.equal(gone.status, 400);
    assert.equal((await gone.json()).code, 'INVALID_OTP');
    // A fresh code can be requested (no cooldown row survives).
    const resend = await call('email-otp/send-verification-otp', { email, type: 'email-verification' }, nextIp());
    assert.equal(resend.status, 200);
    const fresh = codeFromMail((await mailAll(email, 'verification code'))[0]);
    assert.notEqual(fresh, code);
    const good = await call('email-otp/verify-email', { email, otp: fresh }, nextIp());
    assert.equal(good.status, 200);
  });

  it('stores the OTP hashed, never in plain text', async () => {
    const email = 'otp-hashed@example.test';
    await register(email, nextIp());
    const code = codeFromMail((await mailAll(email, 'verification code'))[0]);
    const row = await db.selectFrom('verification').select(['identifier', 'value'])
      .where('identifier', '=', otpIdentifier('email-verification', email)).executeTakeFirst();
    assert.ok(row, 'a verification row exists for the OTP');
    assert.equal(row.identifier, otpIdentifier('email-verification', email));
    assert.ok(!String(row.value).includes(code), 'the stored value must not contain the plain code');
  });

  it('closes passwordless sign-in, OTP password reset and the check-only endpoint', async () => {
    const cases = [
      ['sign-in/email-otp', { email: 'otp-signup@example.test', otp: '000000' }],
      ['email-otp/request-password-reset', { email: 'otp-signup@example.test' }],
      ['email-otp/reset-password', { email: 'otp-signup@example.test', otp: '000000', password: 'QA-New-Sample-Password-123' }],
      ['forget-password/email-otp', { email: 'otp-signup@example.test' }],
      ['email-otp/check-verification-otp', { email: 'otp-signup@example.test', type: 'email-verification', otp: '000000' }],
      ['email-otp/request-email-change', { newEmail: 'other@example.test' }],
      ['email-otp/change-email', { newEmail: 'other@example.test', otp: '000000' }],
      ['email-otp/send-verification-otp', { email: 'otp-signup@example.test', type: 'sign-in' }],
      ['email-otp/send-verification-otp', { email: 'otp-signup@example.test', type: 'forget-password' }],
    ];
    for (const [endpoint, body] of cases) {
      const response = await call(endpoint, body, nextIp());
      assert.equal(response.status, 404, `${endpoint} must be closed`);
      assert.deepEqual(await response.json(), { message: 'This request could not be completed.' });
    }
  });

  it('keeps the link-based password reset working', async () => {
    const email = 'otp-reset@example.test';
    await register(email, nextIp());
    const known = await call('request-password-reset', { email, redirectTo: origin + '/reset-password' }, nextIp());
    const unknown = await call('request-password-reset', { email: 'nobody-here@example.test', redirectTo: origin + '/reset-password' }, nextIp());
    assert.equal(known.status, unknown.status);
    assert.deepEqual(await known.json(), await unknown.json());
    const resetMail = (await mailAll(email, 'Reset your AENural password'))[0];
    assert.ok(resetMail, 'a reset link mail is sent');
    // Same shape the existing suite relies on: the token is the last
    // path segment of /api/auth/reset-password/<token>?callbackURL=...
    assert.match(resetMail.url, /\/api\/auth\/reset-password\/[A-Za-z0-9]+/);
    assert.ok(new URL(resetMail.url).pathname.split('/').at(-1));
  });

  it('recovery answers identically for unknown, verified and unverified addresses', async () => {
    const recover = (email) => handlePendingVerificationRecovery(
      new Request(origin + '/api/membership/pending-verification/resend', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      }),
      { auth, db, config, checkEmailTransportHealth: integration.checkEmailTransportHealth },
    );
    // Unverified: sign up, then age the code past the cooldown so the
    // recovery resend is allowed to send a fresh code.
    const pendingEmail = 'otp-recovery-pending@example.test';
    await register(pendingEmail, nextIp());
    await ageVerificationRow(pendingEmail);
    // Verified: sign up and verify immediately.
    const verifiedEmail = 'otp-recovery-verified@example.test';
    await register(verifiedEmail, nextIp());
    const verifiedCode = codeFromMail((await mailAll(verifiedEmail, 'verification code'))[0]);
    assert.equal((await call('email-otp/verify-email', { email: verifiedEmail, otp: verifiedCode }, nextIp())).status, 200);

    const unknownBefore = (await mailAll('nobody-here@example.test', 'verification code')).length;
    const verifiedBefore = (await mailAll(verifiedEmail, 'verification code')).length;
    const pendingBefore = (await mailAll(pendingEmail, 'verification code')).length;

    const unknownRes = await recover('nobody-here@example.test');
    const verifiedRes = await recover(verifiedEmail);
    const pendingRes = await recover(pendingEmail);
    const expectedBody = { success: true, message: PENDING_VERIFICATION_RECOVERY_MESSAGE };
    assert.equal(unknownRes.status, 200);
    assert.equal(verifiedRes.status, 200);
    assert.equal(pendingRes.status, 200);
    assert.deepEqual(await unknownRes.json(), expectedBody);
    assert.deepEqual(await verifiedRes.json(), expectedBody);
    assert.deepEqual(await pendingRes.json(), expectedBody);
    // The pending cookie is set for every well-formed address.
    for (const res of [unknownRes, verifiedRes, pendingRes]) {
      assert.ok(res.headers.getSetCookie().some((value) => value.startsWith(PENDING_VERIFICATION_COOKIE + '=')), 'recovery sets the pending cookie');
    }
    // Only the unverified account receives a new code.
    assert.equal((await mailAll('nobody-here@example.test', 'verification code')).length, unknownBefore);
    assert.equal((await mailAll(verifiedEmail, 'verification code')).length, verifiedBefore);
    assert.equal((await mailAll(pendingEmail, 'verification code')).length, pendingBefore + 1);
  });
});

if (!integration) {
  it('email OTP integration tests need installed dependencies (skipped)', (t) => {
    t.skip(`better-auth/kysely/mysql2/nodemailer not installed: ${integrationError?.message || 'unknown error'}`);
  });
}
