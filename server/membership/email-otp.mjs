// Email OTP configuration and pure helpers for AENural membership.
//
// This module is deliberately dependency-free (no better-auth, nodemailer
// or kysely import) so every export can be unit-tested with the plain
// Node test runner and no node_modules installed.
//
// Verified against Better Auth 1.7.14 (the version pinned in
// package.json), by reading the published package source and by running
// it locally against SQLite:
//   * Plugin import: `emailOTP` from "better-auth/plugins".
//   * Options used: otpLength, expiresIn, allowedAttempts, storeOTP,
//     resendStrategy, disableSignUp, sendVerificationOnSignUp,
//     overrideDefaultEmailVerification, rateLimit, sendVerificationOTP.
//   * OTP rows live in the existing `verification` table. Identifier
//     format is `${type}-otp-${email}` and the stored value is
//     `${storedOTP}:${attempts}` — see otpIdentifier() below, which must
//     stay identical to Better Auth's internal toOTPIdentifier().
//   * A new send with resendStrategy "rotate" deletes the previous
//     verification row for that identifier and stores a fresh one, so a
//     previous code stops working as soon as a new code is issued.
//   * The plugin declares no database models, so it adds no tables:
//     getMigrations() output with the plugin is the same five tables
//     (user, session, account, verification, rateLimit) as without it.
//
// Email transport rule (fail-closed, see resolveEmailTransport):
//   * SMTP (Nodemailer) is the only transport whenever SMTP is
//     configured. A send failure throws; there is deliberately NO
//     fallback to the local outbox, so a broken SMTP configuration can
//     never silently downgrade to writing codes to disk.
//   * The local outbox (mail-*.json in the local data directory) exists
//     ONLY when AENURAL_EMAIL_TRANSPORT=local-outbox AND the app runs in
//     local/SQLite mode. It is a development/testing aid: outbox files
//     contain live verification codes, are written with mode 0600 into
//     a 0700 directory outside public assets, and must never be enabled
//     in production (config.mjs rejects it at startup there).
//   * OTP values are never logged anywhere in this codebase.

// --- OTP policy (single source of truth; auth.mjs passes these through) ---
export const OTP_LENGTH = 6;
export const OTP_EXPIRES_IN_SECONDS = 300; // 5 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_RESEND_COOLDOWN_MS = OTP_RESEND_COOLDOWN_SECONDS * 1000;

export const SUPPORT_EMAIL = 'support@aenural.com';
export const OTP_EMAIL_SUBJECT = 'Your AENural verification code';

// Identifier for an OTP verification row. Must match Better Auth 1.7.14's
// internal toOTPIdentifier() exactly — the resend-cooldown hook in
// auth.mjs looks the row up by this identifier.
export function otpIdentifier(type, email) {
  return `${type}-otp-${email}`;
}

// Mask an email address for display: keep the first characters of the
// local part and the whole domain, e.g. alice@example.test ->
// "al***@example.test". Never returns the full local part for short names.
export function maskEmail(email) {
  if (typeof email !== 'string') return '***';
  const at = email.lastIndexOf('@');
  if (at <= 0 || at === email.length - 1) return '***';
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  const shown = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${shown}***@${domain}`;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Build the branded OTP email. The OTP is treated as an opaque string and
// is never coerced to a number (a leading zero is significant).
// Throws on a malformed OTP or email instead of sending a broken code.
export function buildOtpEmail({ email, otp }) {
  if (typeof otp !== 'string' || !/^\d{6}$/.test(otp)) {
    throw new Error('OTP must be a 6-digit string.');
  }
  if (typeof email !== 'string' || !email.includes('@')) {
    throw new Error('A valid recipient email is required to send a verification code.');
  }
  const safeEmail = escapeHtml(email);
  const text =
    `Your AENural verification code is:\n\n${otp}\n\n` +
    `This code expires in 5 minutes. Enter it on the AENural verification page to confirm your email address.\n\n` +
    `Never share this code with anyone. AENural staff will never ask for it.\n\n` +
    `If you did not request this code, you can ignore this email — no account change has been made.\n\n` +
    `Questions? Contact ${SUPPORT_EMAIL}.`;
  const html =
    `<div style="font-family:system-ui,-apple-system,sans-serif;color:#111827;max-width:480px">` +
    `<h1 style="font-size:20px;margin:0 0 8px">Your verification code</h1>` +
    `<p style="margin:0 0 16px">Enter this code on the AENural verification page to confirm your email address. ` +
    `This code was sent to ${safeEmail}.</p>` +
    `<p style="font-size:32px;font-weight:700;letter-spacing:6px;text-align:center;background:#f3f4f6;border-radius:8px;padding:16px 8px;margin:0 0 16px">${otp}</p>` +
    `<p style="margin:0 0 8px">This code expires in <strong>5 minutes</strong>.</p>` +
    `<p style="margin:0 0 8px">Never share this code with anyone. AENural staff will never ask for it.</p>` +
    `<p style="margin:0 0 8px">If you did not request this code, you can ignore this email — no account change has been made.</p>` +
    `<p style="margin:0">Questions? Contact <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>` +
    `</div>`;
  return { subject: OTP_EMAIL_SUBJECT, text, html };
}

// True when a code for this email was created less than the resend
// cooldown ago. `createdAt` is the verification row's createdAt as
// stored by Better Auth (Date, ISO string or millisecond number).
// A missing or unparseable timestamp means "no previous send on record",
// so there is no cooldown to enforce.
export function isOtpResendCoolingDown(createdAt, nowMs = Date.now()) {
  if (createdAt === null || createdAt === undefined) return false;
  let createdMs;
  if (createdAt instanceof Date) createdMs = createdAt.getTime();
  else if (typeof createdAt === 'number') createdMs = createdAt;
  else if (typeof createdAt === 'string') createdMs = Date.parse(createdAt);
  else return false;
  if (!Number.isFinite(createdMs)) return false;
  return nowMs - createdMs < OTP_RESEND_COOLDOWN_MS;
}

function envFlag(env) {
  const raw = env?.AENURAL_EMAIL_TRANSPORT;
  if (raw === undefined || raw === null) return undefined;
  const value = String(raw).trim();
  return value === '' ? undefined : value;
}

function smtpConfigured(env) {
  return ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM']
    .every((key) => typeof env?.[key] === 'string' && env[key].trim() !== '');
}

// Validate only the AENURAL_EMAIL_TRANSPORT flag itself. Called from
// membershipConfig() at startup: an unknown value, or local-outbox
// outside local/SQLite mode, is a configuration error, not a silent
// default. This does NOT require a transport to exist — local development
// without mail configured must still start; the failure happens at send
// time (see resolveEmailTransport) with a clear server log.
export function assertEmailTransportFlag(env = process.env, { local, sqlite } = {}) {
  const flag = envFlag(env);
  if (flag === undefined) return;
  if (flag !== 'smtp' && flag !== 'local-outbox') {
    throw new Error('AENURAL_EMAIL_TRANSPORT must be "smtp" or "local-outbox".');
  }
  if (flag === 'local-outbox' && !(local || sqlite)) {
    throw new Error('AENURAL_EMAIL_TRANSPORT=local-outbox is for local development only. Production must use SMTP.');
  }
}

// Decide which email transport a send uses. Pure function of the
// environment and mode — never of a previous send outcome. That is the
// whole point: a failed SMTP send can never trigger a fallback to the
// local outbox, because no fallback branch exists here.
//   * SMTP configured -> 'smtp' (even in local mode; explicit SMTP wins).
//   * AENURAL_EMAIL_TRANSPORT=smtp -> 'smtp', or throw when SMTP is
//     not fully configured.
//   * AENURAL_EMAIL_TRANSPORT=local-outbox + local/SQLite mode ->
//     'local-outbox'.
//   * Anything else -> throw a clear configuration error. Callers log
//     the error server-side and surface only a generic message.
export function resolveEmailTransport(env = process.env, { local, sqlite } = {}) {
  const flag = envFlag(env);
  if (flag !== undefined && flag !== 'smtp' && flag !== 'local-outbox') {
    throw new Error('AENURAL_EMAIL_TRANSPORT must be "smtp" or "local-outbox".');
  }
  if (flag === 'local-outbox') {
    if (!(local || sqlite)) {
      throw new Error('AENURAL_EMAIL_TRANSPORT=local-outbox is for local development only. Production must use SMTP.');
    }
    return 'local-outbox';
  }
  if (flag === 'smtp') {
    if (!smtpConfigured(env)) {
      throw new Error('AENURAL_EMAIL_TRANSPORT=smtp requires SMTP_HOST, SMTP_USER, SMTP_PASSWORD and MAIL_FROM.');
    }
    return 'smtp';
  }
  if (smtpConfigured(env)) return 'smtp';
  if (local || sqlite) {
    throw new Error('No email transport configured for local mode. Set AENURAL_EMAIL_TRANSPORT=local-outbox to write account mail to the private local outbox, or configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD and MAIL_FROM.');
  }
  throw new Error('SMTP is required outside local mode. Configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD and MAIL_FROM.');
}
