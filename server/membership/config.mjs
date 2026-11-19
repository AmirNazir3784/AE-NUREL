import path from 'node:path';
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolveMysqlTls, isLoopbackHost } from './mysql-tls.mjs';
import { resolveMembershipActivation, missingEnabledConfig } from './activation.mjs';
import { assertEmailTransportFlag } from './email-otp.mjs';

export function membershipConfig(env = process.env) {
  const local = env.NODE_ENV !== 'production' && env.AENURAL_MEMBERSHIP_DATABASE !== 'mysql';
  // "production" is the deployment environment, NOT the database engine
  // (Phase 4 audit F1). The old code keyed the HTTPS and trusted-header
  // requirements on `!local`, which is false for remote-MySQL development
  // too — so the documented dev setup (DATABASE=mysql +
  // BETTER_AUTH_URL=http://localhost:3000, AUTH_TRUSTED_IP_HEADER left
  // blank per the wizard/guide) threw on EVERY auth call.
  const production = env.NODE_ENV === 'production';
  // Single source of truth for the on/off switch (Phase 4, Worker D):
  // see server/membership/activation.mjs. Production with the flag off
  // is now fully disabled — owner-only mode is entered only with the
  // explicit AENURAL_OWNER_TEST_MODE=1 opt-in, never implied by
  // "not enabled".
  const activation = resolveMembershipActivation(env);
  const ownerOnly = activation.ownerOnly;
  const sqlite = local || ownerOnly;
  if (!activation.enabled) return null;
  const origin = new URL(env.BETTER_AUTH_URL || (production ? 'https://aenural.com' : 'http://localhost:3000'));
  if (origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password || !['http:', 'https:'].includes(origin.protocol)) throw new Error('Set BETTER_AUTH_URL to the exact website origin.');
  // HTTPS is a production requirement. Loopback origins are excepted:
  // MySQL mode is not the same as production — local MySQL integration
  // testing runs the app on http://localhost:3000 against a loopback
  // database, and the traffic never leaves the machine. Any non-loopback
  // origin in production must still be HTTPS.
  if (production && origin.protocol !== 'https:' && !isLoopbackHost(origin.hostname)) throw new Error('Production account services require HTTPS.');
  const directory = path.resolve(ownerOnly ? env.AENURAL_OWNER_DATA_DIR || '.aenural-local/owner' : env.AENURAL_LOCAL_DATA_DIR || '.aenural-local');
  const publicDirectory = path.resolve('public') + path.sep;
  if (directory === path.resolve('public') || directory.startsWith(publicDirectory)) throw new Error('Account data must stay outside public website assets.');
  let secret = env.BETTER_AUTH_SECRET;
  if (sqlite) {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    if (!secret) {
      const location = path.join(directory, 'auth-secret');
      try { fs.writeFileSync(location, randomBytes(48).toString('base64url'), { flag: 'wx', mode: 0o600 }); } catch (error) { if (error.code !== 'EEXIST') throw error; }
      secret = fs.readFileSync(location, 'utf8');
    }
  }
  if (!secret || secret.length < 32) throw new Error('Set a strong BETTER_AUTH_SECRET of at least 32 characters.');
  // Fail closed when public membership is enabled without its secure
  // configuration: the missing key NAMES (never values) are listed in the
  // server-side error, and no auth object, database pool or mail transport
  // is created. Production never falls back to SQLite here (sqlite is
  // false in this branch — see openMembershipDatabase).
  // The trusted proxy-IP header is a PRODUCTION requirement only
  // (Phase 4 audit F1): remote-MySQL development deliberately leaves it
  // blank ("do not guess" — wizard Stage B, setup guide §3.3); auth.mjs
  // already falls back to `x-real-ip` when it is unset in local mode, so
  // requiring it here only blocked the documented dev setup.
  let missing = !local && !ownerOnly ? missingEnabledConfig(env) : [];
  if (!production) missing = missing.filter((key) => key !== 'AUTH_TRUSTED_IP_HEADER');
  if (missing.length) throw new Error('Configure MySQL, email and the trusted proxy-IP header before enabling account services. Missing: ' + missing.join(', ') + '.');
  // Phase 4 fix (SEC-02): the trusted proxy-IP header was required only
  // in MySQL mode. Owner-only mode still keys its sign-in rate limiting
  // on the header, and auth.mjs fell back silently to 'x-real-ip' there,
  // trusting an unconfirmed header. Require it explicitly in every
  // non-local mode (DB/SMTP vars stay MySQL-only; owner-only SQLite needs
  // no database or mailbox). Local/dev and tests (local === true) are
  // unaffected. NOTE: this intentionally tightens the old behaviour —
  // production owner-test mode now needs the header set (see
  // docs/authentication/trusted-proxy-ip.md; confirm the value with
  // Hostinger support, do not guess).
  if (!local && ownerOnly && !env.AUTH_TRUSTED_IP_HEADER) throw new Error('Configure AUTH_TRUSTED_IP_HEADER before enabling account services. Confirm the value with Hostinger support — do not guess (see docs/authentication/trusted-proxy-ip.md).');
  // --- Email transport (AENURAL_EMAIL_TRANSPORT) ---
  //   * unset (default): SMTP whenever SMTP_HOST/SMTP_USER/SMTP_PASSWORD/
  //     MAIL_FROM are configured; in local mode with no SMTP, sending
  //     fails loudly at send time instead of silently writing mail to
  //     disk (see resolveEmailTransport in email-otp.mjs).
  //   * "smtp": require the SMTP variables; a missing one is a send-time
  //     configuration error, never a silent downgrade.
  //   * "local-outbox": write account mail as mail-*.json into the local
  //     data directory. Local/SQLite mode ONLY, for development and
  //     tests — outbox files contain live verification codes. This
  //     assertion rejects it (and any unknown value) at startup.
  assertEmailTransportFlag(env, { local, sqlite });
  // MySQL TLS (fail-closed). Loopback (production on Hostinger, 127.0.0.1)
  // uses a plain connection; any remote host requires verified TLS — either
  // a readable CA bundle (DB_SSL_CA_FILE) or the explicit public-CA opt-in
  // (DB_TLS_ALLOW_PUBLIC_CA=1, still rejectUnauthorized: true). This throws
  // here, before any pool is created, so a bad TLS configuration can never
  // silently connect unencrypted. Production with membership enabled never
  // falls back to SQLite: sqlite is false here, and openMembershipDatabase
  // throws loudly if the MySQL pool cannot be established.
  const mysqlTls = !sqlite ? resolveMysqlTls(env) : null;
  return { local, sqlite, ownerOnly, mode: activation.mode, origin: origin.origin, directory, secret, env, mysqlTls };
}
