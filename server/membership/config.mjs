import path from 'node:path';
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolveMysqlTls } from './mysql-tls.mjs';
import { assertEmailTransportFlag } from './email-otp.mjs';

export function membershipConfig(env = process.env) {
  const local = env.NODE_ENV !== 'production' && env.AENURAL_MEMBERSHIP_DATABASE !== 'mysql';
  const ownerOnly = env.AENURAL_OWNER_TEST_MODE === '1' || env.NODE_ENV === 'production' && env.AENURAL_MEMBERSHIP_ENABLED !== '1' && env.AENURAL_OWNER_TEST_MODE !== '0';
  const sqlite = local || ownerOnly;
  const enabled = ownerOnly || env.AENURAL_MEMBERSHIP_ENABLED === '1' || env.NODE_ENV === 'development' && env.AENURAL_MEMBERSHIP_DISABLED !== '1';
  if (!enabled) return null;
  const origin = new URL(env.BETTER_AUTH_URL || (local ? 'http://localhost:3000' : 'https://aenural.com'));
  if (origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password || !['http:', 'https:'].includes(origin.protocol)) throw new Error('Set BETTER_AUTH_URL to the exact website origin.');
  if (!local && origin.protocol !== 'https:') throw new Error('Production account services require HTTPS.');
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
  if (!local && !ownerOnly && !['DB_NAME', 'DB_USER', 'DB_PASSWORD', 'SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM','AUTH_TRUSTED_IP_HEADER'].every(key => env[key])) throw new Error('Configure MySQL, email and the trusted proxy-IP header before enabling account services.');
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
  return { local, sqlite, ownerOnly, origin: origin.origin, directory, secret, env, mysqlTls };
}
