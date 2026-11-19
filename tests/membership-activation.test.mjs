// Controlled membership activation — flag behaviour + flow guards (Phase 4).
//
// node:test, no live DB, no live SMTP, no node_modules: every module under
// test is dependency-free (activation.mjs, config.mjs + its mysql-tls /
// email-otp imports, and the src/lib/membership-config.ts mirror, which
// Node 24 loads via type stripping — it contains no TS-only syntax).
// Anything needing a running Next.js app, a live MySQL server, real SMTP
// or a browser is marked NOT RUN in phase4/flows/FLOWS-REPORT.md, not
// faked here.
//
// Run from the repo root: `node --test tests/membership-activation.test.mjs`
// (or `npm test`, which runs tests/*.test.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  resolveMembershipActivation,
  missingEnabledConfig,
  REQUIRED_ENABLED_ENV_KEYS,
  shouldSetPendingVerificationCookie,
} from '../server/membership/activation.mjs';
import { membershipConfig } from '../server/membership/config.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = 'test-secret-that-is-long-enough-0123456789abcdef';

// The TS mirror is imported dynamically: on a Node without type stripping
// the agreement tests skip instead of failing the suite.
let tsMirror = null;
try {
  tsMirror = await import('../src/lib/membership-config.ts');
} catch {
  tsMirror = null;
}

// ---------------------------------------------------------------------------
// 1. Activation truth table (canonical module)
// ---------------------------------------------------------------------------

const MATRIX = [
  // [env, mode, enabled, ownerOnly]
  [{ NODE_ENV: 'production' }, 'disabled', false, false],
  [{ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '0' }, 'disabled', false, false],
  [{ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '' }, 'disabled', false, false],
  [{ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '1' }, 'enabled', true, false],
  [{ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: 'true' }, 'disabled', false, false],
  [{ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '1', AENURAL_OWNER_TEST_MODE: '1' }, 'owner-only', true, true],
  // Headline Phase 4 change: production "not enabled" no longer implies
  // owner-only mode. Both of these used to return owner-only (SQLite).
  [{ NODE_ENV: 'production', AENURAL_OWNER_TEST_MODE: '0' }, 'disabled', false, false],
  [{ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '0', AENURAL_OWNER_TEST_MODE: '0' }, 'disabled', false, false],
  [{ NODE_ENV: 'production', AENURAL_OWNER_TEST_MODE: '1' }, 'owner-only', true, true],
  [{ NODE_ENV: 'production', AENURAL_OWNER_TEST_MODE: 'yes' }, 'disabled', false, false],
  [{ NODE_ENV: 'development' }, 'enabled', true, false],
  [{ NODE_ENV: 'development', AENURAL_MEMBERSHIP_DISABLED: '1' }, 'disabled', false, false],
  [{ NODE_ENV: 'development', AENURAL_MEMBERSHIP_DISABLED: '0' }, 'enabled', true, false],
  [{ NODE_ENV: 'development', AENURAL_OWNER_TEST_MODE: '1' }, 'owner-only', true, true],
  [{ NODE_ENV: 'development', AENURAL_MEMBERSHIP_ENABLED: '1', AENURAL_MEMBERSHIP_DISABLED: '1' }, 'disabled', false, false],
  [{ NODE_ENV: 'test', AENURAL_MEMBERSHIP_ENABLED: '1' }, 'enabled', true, false],
  [{ NODE_ENV: 'test' }, 'disabled', false, false],
  [{}, 'disabled', false, false],
  [{ AENURAL_MEMBERSHIP_ENABLED: '1' }, 'enabled', true, false],
];

for (const [env, mode, enabled, ownerOnly] of MATRIX) {
  test(`activation truth table: ${JSON.stringify(env)} -> ${mode}`, () => {
    const result = resolveMembershipActivation(env);
    assert.equal(result.mode, mode);
    assert.equal(result.enabled, enabled);
    assert.equal(result.ownerOnly, ownerOnly);
    assert.equal(typeof result.reason, 'string');
    assert.ok(result.reason.length > 0, 'every mode carries an operator-readable reason');
  });
}

test('activation: no env value other than the exact string "1" enables anything', () => {
  for (const value of ['True', 'TRUE', 'yes', 'on', ' 1', '1 ', '2']) {
    assert.equal(resolveMembershipActivation({ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: value }).mode, 'disabled', value);
    assert.equal(resolveMembershipActivation({ NODE_ENV: 'production', AENURAL_OWNER_TEST_MODE: value }).mode, 'disabled', value);
  }
});

// ---------------------------------------------------------------------------
// 2. The TS render-thread mirror must agree with the canonical module
// ---------------------------------------------------------------------------

if (tsMirror) {
  for (const [env, mode, enabled, ownerOnly] of MATRIX) {
    test(`TS mirror agrees: ${JSON.stringify(env)} -> ${mode}`, () => {
      const saved = {};
      for (const key of ['NODE_ENV', 'AENURAL_MEMBERSHIP_ENABLED', 'AENURAL_MEMBERSHIP_DISABLED', 'AENURAL_OWNER_TEST_MODE']) {
        saved[key] = process.env[key];
        delete process.env[key];
      }
      try {
        Object.assign(process.env, env);
        assert.equal(tsMirror.membershipEnabled(), enabled);
        assert.equal(tsMirror.ownerTestEnabled(), ownerOnly);
      } finally {
        for (const key of Object.keys(saved)) {
          if (saved[key] === undefined) delete process.env[key];
          else process.env[key] = saved[key];
        }
      }
    });
  }
} else {
  test('TS mirror agrees with the canonical module (SKIPPED: Node cannot import .ts here)', { skip: true }, () => {});
}

// ---------------------------------------------------------------------------
// 3. membershipConfig() — disabled returns null, enabled fails closed
// ---------------------------------------------------------------------------

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'aenural-activation-'));
}

test('membershipConfig: production with the flag off returns null (no SQLite owner fallback)', () => {
  const dir = tempDir();
  try {
    assert.equal(membershipConfig({ NODE_ENV: 'production', AENURAL_LOCAL_DATA_DIR: dir }), null);
    assert.equal(membershipConfig({ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '0', AENURAL_LOCAL_DATA_DIR: dir }), null);
    // The old implied-owner fallback: this used to return an owner-only
    // SQLite config. It must now be null too.
    assert.equal(membershipConfig({ NODE_ENV: 'production', AENURAL_OWNER_TEST_MODE: '0', AENURAL_LOCAL_DATA_DIR: dir }), null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('membershipConfig: development with MEMBERSHIP_DISABLED=1 returns null', () => {
  const dir = tempDir();
  try {
    assert.equal(membershipConfig({ NODE_ENV: 'development', AENURAL_MEMBERSHIP_DISABLED: '1', AENURAL_LOCAL_DATA_DIR: dir }), null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('membershipConfig: explicit owner-test mode still works (opt-in only)', () => {
  const dir = tempDir();
  try {
    const config = membershipConfig({
      NODE_ENV: 'production',
      AENURAL_OWNER_TEST_MODE: '1',
      AENURAL_OWNER_DATA_DIR: dir,
      BETTER_AUTH_SECRET: SECRET,
      BETTER_AUTH_URL: 'https://aenural.com',
      // Coordinator merge (Phase 4): production owner-test mode now
      // requires the trusted proxy-IP header (SEC-02) — its sign-in rate
      // limiting keys on it, and the silent x-real-ip fallback was
      // trusting an unconfirmed header. Local/dev owner-test is unaffected.
      AUTH_TRUSTED_IP_HEADER: 'x-real-ip',
    });
    assert.equal(config.ownerOnly, true);
    assert.equal(config.mode, 'owner-only');
    assert.equal(config.sqlite, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('membershipConfig: production owner-test mode without the trusted header refuses to start (SEC-02)', () => {
  const dir = tempDir();
  try {
    assert.throws(
      () => membershipConfig({
        NODE_ENV: 'production',
        AENURAL_OWNER_TEST_MODE: '1',
        AENURAL_OWNER_DATA_DIR: dir,
        BETTER_AUTH_SECRET: SECRET,
        BETTER_AUTH_URL: 'https://aenural.com',
      }),
      /AUTH_TRUSTED_IP_HEADER/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('membershipConfig: enabled production without secure config throws and names the missing keys', () => {
  const missing = missingEnabledConfig({ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '1' });
  assert.deepEqual([...missing], [...REQUIRED_ENABLED_ENV_KEYS]);
  assert.throws(
    () => membershipConfig({ NODE_ENV: 'production', AENURAL_MEMBERSHIP_ENABLED: '1', BETTER_AUTH_SECRET: SECRET, BETTER_AUTH_URL: 'https://aenural.com' }),
    (error) => {
      assert.match(error.message, /Missing: /);
      for (const key of REQUIRED_ENABLED_ENV_KEYS) assert.ok(error.message.includes(key), `names ${key}`);
      assert.ok(!error.message.includes(SECRET), 'never leaks the secret');
      return true;
    },
  );
});

test('membershipConfig: enabled production with full config returns a MySQL (non-SQLite) config', () => {
  const config = membershipConfig({
    NODE_ENV: 'production',
    AENURAL_MEMBERSHIP_ENABLED: '1',
    BETTER_AUTH_SECRET: SECRET,
    BETTER_AUTH_URL: 'https://aenural.com',
    DB_HOST: '127.0.0.1',
    DB_NAME: 'u853936014_aenural_dev',
    DB_USER: 'aenural_devuse',
    DB_PASSWORD: 'not-a-real-password',
    SMTP_HOST: 'smtp.hostinger.com',
    SMTP_USER: 'support@aenural.com',
    SMTP_PASSWORD: 'not-a-real-password',
    MAIL_FROM: 'support@aenural.com',
    AUTH_TRUSTED_IP_HEADER: 'x-real-ip',
  });
  assert.equal(config.mode, 'enabled');
  assert.equal(config.sqlite, false);
  assert.equal(config.local, false);
  assert.equal(config.mysqlTls.profile, 'loopback');
  assert.equal(missingEnabledConfig({
    DB_NAME: 'x', DB_USER: 'x', DB_PASSWORD: 'x', SMTP_HOST: 'x',
    SMTP_USER: 'x', SMTP_PASSWORD: 'x', MAIL_FROM: 'x', AUTH_TRUSTED_IP_HEADER: 'x',
  }).length, 0);
});

test('membershipConfig: local-outbox transport in production is a startup error, never a silent fallback', () => {
  assert.throws(
    () => membershipConfig({
      NODE_ENV: 'production',
      AENURAL_MEMBERSHIP_ENABLED: '1',
      AENURAL_EMAIL_TRANSPORT: 'local-outbox',
      BETTER_AUTH_SECRET: SECRET,
      BETTER_AUTH_URL: 'https://aenural.com',
      DB_HOST: '127.0.0.1',
      DB_NAME: 'x', DB_USER: 'x', DB_PASSWORD: 'x',
      SMTP_HOST: 'x', SMTP_USER: 'x', SMTP_PASSWORD: 'x', MAIL_FROM: 'x',
      AUTH_TRUSTED_IP_HEADER: 'x-real-ip',
    }),
    /local-outbox is for local development only/,
  );
});

test('membershipConfig: development default stays on with local SQLite', () => {
  const dir = tempDir();
  try {
    const config = membershipConfig({ NODE_ENV: 'development', AENURAL_LOCAL_DATA_DIR: dir, BETTER_AUTH_SECRET: SECRET });
    assert.equal(config.mode, 'enabled');
    assert.equal(config.local, true);
    assert.equal(config.sqlite, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 4. Unverified-sign-in resume (pure helper; live shape verified by probe)
// ---------------------------------------------------------------------------

test('shouldSetPendingVerificationCookie: only the exact EMAIL_NOT_VERIFIED shape', () => {
  // Shapes observed live against Better Auth 1.7.14 (Phase 4 probe):
  // APIError { status: 'FORBIDDEN', body: { code: 'EMAIL_NOT_VERIFIED' } }.
  const err = { status: 'FORBIDDEN', body: { message: 'Email not verified', code: 'EMAIL_NOT_VERIFIED' } };
  assert.equal(shouldSetPendingVerificationCookie(err, 'User@Example.test'), 'user@example.test');
  // Top-level code variant (defensive; same meaning).
  assert.equal(shouldSetPendingVerificationCookie({ code: 'EMAIL_NOT_VERIFIED' }, 'a@b.co'), 'a@b.co');
  // Wrong password must NOT set the cookie (nothing was sent).
  assert.equal(shouldSetPendingVerificationCookie({ status: 'UNAUTHORIZED', body: { code: 'INVALID_EMAIL_OR_PASSWORD' } }, 'a@b.co'), null);
  // Success payloads (sign-in of a verified user) must NOT set it.
  assert.equal(shouldSetPendingVerificationCookie({ user: { email: 'a@b.co' }, token: 'x' }, 'a@b.co'), null);
  assert.equal(shouldSetPendingVerificationCookie({ status: true }, 'a@b.co'), null);
  assert.equal(shouldSetPendingVerificationCookie(null, 'a@b.co'), null);
  assert.equal(shouldSetPendingVerificationCookie(err, ''), null);
  assert.equal(shouldSetPendingVerificationCookie(err, 'not-an-email'), null);
  assert.equal(shouldSetPendingVerificationCookie(err, undefined), null);
});

// ---------------------------------------------------------------------------
// 5. Static guards on the branch files (skip when run outside the repo)
// ---------------------------------------------------------------------------

function readRepoFile(relativePath) {
  const full = join(repoRoot, relativePath);
  if (!existsSync(full)) return null;
  return readFileSync(full, 'utf8');
}

test('static guard: both API route entry points gate on the flag before any auth work', (t) => {
  for (const route of ['src/app/api/auth/[...all]/route.ts', 'src/app/api/membership/[...path]/route.ts', 'src/app/api/payments/webhook/route.ts']) {
    const source = readRepoFile(route);
    if (source === null) {
      t.skip(`route file absent in this checkout: ${route}`);
      continue;
    }
    assert.ok(source.includes('membershipEnabled()'), `${route} checks the flag`);
    assert.ok(source.includes('404'), `${route} answers 404 when disabled`);
    // The gate must come before any auth/database import is USED: the
    // membership/auth imports in these files are dynamic (lazy), so a
    // disabled request never initialises auth. A static server import
    // here would defeat the gate.
    assert.ok(!/^import .*server\/membership/m.test(source), `${route} has no static server/membership import`);
    assert.ok(!source.includes("from \"../../../../../server/membership"), `${route} has no static server/membership import`);
  }
});

test('static guard: auth after-hook sets the pending cookie for unverified sign-in only', (t) => {
  const source = readRepoFile('server/membership/auth.mjs');
  if (source === null) {
    t.skip('auth.mjs absent in this checkout');
    return;
  }
  assert.ok(source.includes('shouldSetPendingVerificationCookie'), 'after-hook uses the helper');
  assert.ok(source.includes("ctx.path === '/sign-in/email'"), 'after-hook handles the sign-in path');
  assert.ok(source.includes('pendingVerificationCookieHeader(email'), 'cookie is set from the helper result');
});

test('static guard: disabled auth pages render no working form', (t) => {
  const source = readRepoFile('src/features/membership/access-page.tsx');
  if (source === null) {
    t.skip('access-page.tsx absent in this checkout');
    return;
  }
  assert.ok(source.includes('Accounts unavailable'), 'disabled heading does not promise a working form');
  // The disabled branch is the ternary arm starting at
  // `view !== "verification" ? <div>` and ending at `: ownerOnly` — it
  // must not render AccessForm (no fields, no submit button).
  const start = source.indexOf('view !== "verification" ? <div>');
  assert.ok(start !== -1, 'disabled branch exists');
  const end = source.indexOf(': ownerOnly', start);
  assert.ok(end !== -1, 'disabled branch ends at the owner-only arm');
  assert.ok(!source.slice(start, end).includes('AccessForm'), 'disabled branch renders no AccessForm');
  assert.ok(source.includes('Use the free caption tools'), 'disabled state links onward to the free tools');
});

test('static guard: login form offers the verification-resume route on EMAIL_NOT_VERIFIED', (t) => {
  const source = readRepoFile('src/features/membership/access-form.tsx');
  if (source === null) {
    t.skip('access-form.tsx absent in this checkout');
    return;
  }
  assert.ok(source.includes('EMAIL_NOT_VERIFIED'), 'login distinguishes the unverified error');
  assert.ok(source.includes('href="/verify-email"'), 'login links to /verify-email for unverified users');
  assert.ok(source.includes('A new verification code was sent'), 'resume copy states a fresh code was sent');
});

test('static guard: no readiness/status endpoint exposes diagnostics', () => {
  // There must be no route that reports activation state, env, or
  // diagnostics publicly. The activation doc states the rule; this pins
  // the current inventory (auth + membership + payments webhook only).
  for (const candidate of ['src/app/api/readiness/route.ts', 'src/app/api/status/route.ts', 'src/app/api/health/route.ts', 'src/app/api/membership/readiness/route.ts']) {
    assert.ok(!existsSync(join(repoRoot, candidate)), `${candidate} must not exist as a public endpoint`);
  }
});
