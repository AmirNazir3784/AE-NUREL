import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import { membershipDatabase } from './database.mjs';
import { writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import nodemailer from 'nodemailer';
import {
  OTP_LENGTH,
  OTP_EXPIRES_IN_SECONDS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  buildOtpEmail,
  isOtpResendCoolingDown,
  otpIdentifier,
  resolveEmailTransport,
} from './email-otp.mjs';
import {
  clearPendingVerificationCookieHeader,
  pendingVerificationCookieHeader,
} from './pending-verification.mjs';
import { otpDelivery } from './otp-delivery.mjs';

// Email OTP (Better Auth 1.7.14 `emailOTP` plugin) is used for EMAIL
// VERIFICATION ONLY. There is no passwordless sign-in in this codebase:
// the client never calls signIn.emailOtp, and the server closes the
// plugin endpoints that would allow it (see DISABLED_OTP_PATHS and the
// before-hook below). Email/password sign-in, link-based forgot/reset
// password, requireEmailVerification and the verifiedMember gate are all
// unchanged.
//
// How verification works now (verified against Better Auth 1.7.14 source
// and a local SQLite run — see phase2 MANIFEST.md):
//   * `overrideDefaultEmailVerification: true` makes every core
//     verification trigger (sign-up, sign-in of an unverified user,
//     /send-verification-email) send an OTP instead of a link. This only
//     works because auth.mjs does NOT define its own
//     `emailVerification.sendVerificationEmail`: Better Auth merges
//     plugin init options under user options (defu), so a user-defined
//     sender would silently defeat the override. The old link sender is
//     therefore removed here; links issued before this deploy still
//     verify until their 1-hour expiry via GET /verify-email.
//   * Sign-up creates the account (autoSignIn stays false: no session
//     at sign-up) and the plugin sends a 6-digit code, 5-minute expiry.
//     The code is stored HASHED (storeOTP: "hashed") in the existing
//     `verification` table — no new tables — as
//     `<sha256-base64url>:<attempts>` under identifier
//     `email-verification-otp-<email>`.
//   * POST /email-otp/verify-email checks the code (atomicVerifyOTP:
//     a correct code is consumed, a wrong code increments the attempt
//     counter, 5 wrong attempts invalidate the code with
//     TOO_MANY_ATTEMPTS). On success the user is marked emailVerified
//     and — because autoSignInAfterVerification is true — a session is
//     created for exactly that just-verified account. No session is
//     created at any earlier step: not at sign-up, not at OTP send time.
//   * The OTP plugin registers more endpoints than AENural uses
//     (/sign-in/email-otp, /email-otp/request-password-reset,
//     /email-otp/reset-password, /forget-password/email-otp,
//     /email-otp/request-email-change, /email-otp/change-email,
//     /email-otp/check-verification-otp). They are closed by the
//     before-hook below with a generic 404. `disableSignUp: true` is
//     belt-and-braces: even if the hook were bypassed, signInEmailOTP
//     would refuse to auto-create an account.
//   * `sendVerificationOnSignUp` stays false: with the override on, the
//     plugin's own after-hook for it is disabled by its own matcher,
//     so the override is the single send path (no double mail).
//   * OTP mail goes through the same sendMail() as link mail, so the
//     transport rules in email-otp.mjs apply to every account email.

// Plugin endpoints AENural does not offer. Closed by the before-hook
// with a generic 404 ("This request could not be completed."). Rate
// limiting still runs before hooks, so these paths are also rate
// limited (see customRules below) even though they never execute.
const DISABLED_OTP_PATHS = [
  '/sign-in/email-otp',
  '/email-otp/request-password-reset',
  '/email-otp/reset-password',
  '/forget-password/email-otp',
  '/email-otp/request-email-change',
  '/email-otp/change-email',
  '/email-otp/check-verification-otp',
];

// Cache infrastructure per module; development HMR must refresh auth options.
let authPromise;
// One SMTP verification per process (see checkEmailTransportHealth).
// Only a successful verification is cached; a failure clears the cache
// so the next check retries instead of permanently marking mail down.
let smtpVerifyPromise;

export function authOptions(database, config) {
  let transport;
  function createSmtpTransport() {
    return nodemailer.createTransport({ host: config.env.SMTP_HOST, port: Number(config.env.SMTP_PORT || 465), secure: config.env.SMTP_SECURE !== 'false', requireTLS:config.env.SMTP_SECURE==='false', connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000, tls: { rejectUnauthorized: true, minVersion: 'TLSv1.2', servername: config.env.SMTP_HOST }, auth: { user: config.env.SMTP_USER, pass: config.env.SMTP_PASSWORD } });
  }
  // Single mail-sending path for link mail and OTP mail. The transport is
  // decided purely from configuration (see resolveEmailTransport): SMTP
  // whenever it is configured, the local outbox only behind the explicit
  // AENURAL_EMAIL_TRANSPORT=local-outbox flag in local/SQLite mode.
  // A failed SMTP send throws — there is no fallback to the outbox.
  // NOTE on Better Auth 1.7.14 (Stage F, investigated 2026-11-18 — see
  // docs/authentication/otp-delivery-failure.md): every plugin/core
  // caller invokes the send functions through runInBackgroundOrAwait(),
  // which catches send errors and logs them server-side instead of
  // failing the request (better-auth/dist/context/create-context.mjs
  // lines 215-229; the same code is unchanged in 1.7.25). The
  // user-visible response therefore stays a generic success even when
  // mail is down; the failure is visible in the server log as
  // "[membership] Email send failed: <code>" (code only — never the
  // recipient, the code, or any credential). There is NO supported
  // option, hook, return value or event in 1.7.14 that surfaces the
  // failure to the request, and `sendVerificationOTP` returns
  // Promise<void>, so the response can never honestly say "sent".
  //
  // The supported mitigation implemented here (it does not fix the
  // swallow — nothing inside the supported API can — it makes the
  // failure visible anyway):
  //   1. The app's own sendVerificationOTP callback below is the one
  //      place a failure is observable before Better Auth swallows it,
  //      so it records the outcome in otp-delivery.mjs (in-memory,
  //      per-email, "sent" | "failed" | "unknown"). GET
  //      /api/membership/pending-verification reports that status for
  //      the cookie owner's address, and the verify page shows an
  //      honest error + retry state when it is "failed".
  //   2. The before-hook pre-checks the mail transport with
  //      checkEmailTransportHealth() before any OTP send the app
  //      controls (sign-up, the resend endpoint, the legacy resend
  //      path) and fails fast with a generic 503 when mail is down —
  //      so a broken transport blocks the send up front instead of
  //      creating an account whose code never arrives. The check runs
  //      AFTER the 60s resend-cooldown short-circuit (a cooled-down
  //      request sends nothing, so there is nothing to pre-check).
  //   3. AENural deliberately does NOT configure
  //      advanced.backgroundTasks.handler: with a handler set, sends
  //      are not even awaited, so the response would return before the
  //      send finishes and even the callback recording above would
  //      race the verify page. The default awaited path is what makes
  //      the tracker accurate at response time.
  // The one send path NOT pre-checked is sign-in of an unverified user
  // (it also triggers an OTP via the override): blocking sign-in when
  // mail is down would lock out verified users too, and the endpoint
  // cannot tell verified from unverified before authentication without
  // creating an enumeration oracle. A failure there is still recorded
  // by (1) and shown on the verify page.
  async function sendMail({ to, subject, text, html, url }) {
    if (config.ownerOnly) throw new APIError('SERVICE_UNAVAILABLE', { message: 'Email recovery is unavailable for this private owner account.' });
    const mode = resolveEmailTransport(config.env, config);
    if (mode === 'local-outbox') {
      await writeFile(config.directory + '/mail-' + randomUUID() + '.json', JSON.stringify({ to, subject, text: text ?? null, html: html ?? null, url: url ?? null, createdAt: new Date().toISOString() }), { mode: 0o600 });
      return;
    }
    transport ||= createSmtpTransport();
    try {
      await transport.sendMail({ from: config.env.MAIL_FROM, to, subject, text, html });
    } catch (error) {
      console.error('[membership] Email send failed:', error?.code || error?.name || 'SEND_FAILED');
      throw error;
    }
  }
  async function send(to, subject, url) {
    if (new URL(url).origin !== config.origin) throw new Error('Unexpected account email origin.');
    await sendMail({ to, subject, text: subject + '\n\n' + url + '\n\nIf you did not request this, you can ignore this email.', url });
  }
  async function sendOtpMail(to, otp) {
    // buildOtpEmail throws on a malformed OTP instead of sending it.
    const { subject, text, html } = buildOtpEmail({ email: to, otp });
    await sendMail({ to, subject, text, html });
  }
  // True while the last OTP row for this email was created less than the
  // resend cooldown ago. Reads the plugin's own verification row, so it
  // stays correct even if the plugin internals change storage — the
  // identifier format is the contract (see otpIdentifier).
  async function otpResendCoolingDown(ctx, email) {
    if (typeof email !== 'string' || !email) return false;
    const existing = await ctx.context.internalAdapter.findVerificationValue(
      otpIdentifier('email-verification', email.toLowerCase()),
    );
    return isOtpResendCoolingDown(existing?.createdAt);
  }
  // Fail fast when mail is down, before an OTP send the app controls.
  // Throws a generic 503 (same message for every address — the check
  // runs before any account lookup, so it cannot enumerate accounts).
  // Used only where the endpoint exists solely to send a code; sign-in
  // is deliberately excluded (see the NOTE above sendMail): blocking
  // sign-in when mail is down would lock out verified users too.
  async function requireHealthyEmailTransport() {
    let healthy = true;
    try {
      healthy = await checkEmailTransportHealth(config);
    } catch {
      healthy = false;
    }
    if (!healthy) {
      throw new APIError('SERVICE_UNAVAILABLE', { message: 'Account services are temporarily unavailable. Try again.' });
    }
  }
  return {
    appName: 'AENural', baseURL: config.origin, secret: config.secret, database,
    trustedOrigins: [config.origin],
    emailAndPassword: { enabled: true, disableSignUp: !!config.ownerOnly, minPasswordLength: 12, maxPasswordLength: 128, requireEmailVerification: true, autoSignIn: false, revokeSessionsOnPasswordReset: true, resetPasswordTokenExpiresIn: 1800, sendResetPassword: async ({ user, url }) => send(user.email, 'Reset your AENural password', url) },
    // No sendVerificationEmail here on purpose (see the header comment):
    // defining one would defeat the plugin's overrideDefaultEmailVerification.
    // expiresIn (1h) still bounds any verification-link token issued before
    // this deploy; no new link tokens are created while the override is on.
    emailVerification: { sendOnSignUp: !config.ownerOnly, sendOnSignIn: !config.ownerOnly, autoSignInAfterVerification: true, expiresIn: 3600 },
    plugins: [
      emailOTP({
        otpLength: OTP_LENGTH,
        expiresIn: OTP_EXPIRES_IN_SECONDS,
        allowedAttempts: OTP_MAX_ATTEMPTS,
        storeOTP: 'hashed',
        resendStrategy: 'rotate',
        disableSignUp: true,
        sendVerificationOnSignUp: false,
        overrideDefaultEmailVerification: true,
        rateLimit: { window: 60, max: 3 },
        sendVerificationOTP: async ({ email, otp, type }) => {
          // Only email-verification is enabled. The before-hook closes
          // the endpoints that could request other types, but if one
          // ever reaches here, fail closed: never send a code for a
          // flow AENural does not offer.
          if (type !== 'email-verification') {
            console.error('[membership] Refused OTP send for disabled type:', type);
            throw new APIError('BAD_REQUEST', { message: 'This request could not be completed.' });
          }
          // Delivery tracking (Stage F): this callback is the ONLY place
          // a send failure is observable — Better Auth's
          // runInBackgroundOrAwait() swallows the throw below and
          // answers success. Record the outcome first (in-memory only,
          // see otp-delivery.mjs), then rethrow so the failure is still
          // logged by sendMail and by Better Auth. The record calls are
          // wrapped so tracking can never change the outcome of a send:
          // a tracking bug must neither fail a delivery nor mask a
          // real failure.
          try {
            await sendOtpMail(email, otp);
          } catch (error) {
            try { otpDelivery.recordFailed(email, error?.code || error?.name); } catch { /* tracking must never mask the send error */ }
            throw error;
          }
          try { otpDelivery.recordSent(email); } catch { /* a sent code stays sent even if tracking fails */ }
        },
      }),
    ],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (DISABLED_OTP_PATHS.includes(ctx.path)) {
          throw new APIError('NOT_FOUND', { message: 'This request could not be completed.' });
        }
        if (ctx.path === '/sign-up/email' && !config.ownerOnly) {
          // Sign-up sends a code immediately (sendOnSignUp +
          // overrideDefaultEmailVerification). Fail fast when mail is
          // down instead of creating an account whose code never
          // arrives: the user retries the same sign-up later and no
          // duplicate account is created, because this attempt never
          // created one. Local-outbox mode reports healthy, so local
          // development and tests are unaffected.
          await requireHealthyEmailTransport();
        }
        if (ctx.path === '/email-otp/send-verification-otp') {
          if (ctx.body?.type !== 'email-verification') {
            throw new APIError('NOT_FOUND', { message: 'This request could not be completed.' });
          }
          // Per-email 60s resend cooldown, in addition to the per-IP
          // rate limit. On cooldown the endpoint is short-circuited
          // with its own success shape ({ success: true }) and NO new
          // code is created or sent — deliberately the same generic
          // success as a real send, so the response cannot be used to
          // tell whether an account exists for the address. A fixed
          // 500ms floor keeps the timing indistinguishable from the
          // legacy endpoint's constant-time floor and from a slow SMTP
          // send. Returning ctx.json() from a before-hook ends the
          // request here (verified against 1.7.14).
          if (await otpResendCoolingDown(ctx, ctx.body?.email)) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            return ctx.json({ success: true });
          }
          // No cooldown applies, so a code is about to be sent: fail
          // fast with a generic 503 when mail is down instead of
          // letting Better Auth swallow the send failure and answer
          // success. Same 503 for every address (no account lookup
          // has happened), so this cannot enumerate accounts.
          await requireHealthyEmailTransport();
        }
        if (ctx.path === '/send-verification-email') {
          // Same cooldown for the legacy resend path: with the
          // override on, it also sends an OTP, so it must not bypass
          // the cooldown. The endpoint's own success shape is
          // { status: true }; match it so the two paths are
          // indistinguishable.
          if (await otpResendCoolingDown(ctx, ctx.body?.email)) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            return ctx.json({ status: true });
          }
          // As above: a code is about to be sent, so pre-check mail.
          await requireHealthyEmailTransport();
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        // Pending-verification cookie lifecycle. `ctx.context.returned`
        // is the endpoint's return value as a plain object on success
        // ({ token, user } for sign-up, { status, token, user } for
        // verify-email) and an APIError on failure — the after-hook
        // runs in both cases, so success is detected from the payload
        // shape, never from the HTTP status (verified against 1.7.14).
        if (ctx.path === '/sign-up/email') {
          const returned = ctx.context.returned;
          const email = returned && typeof returned === 'object' && returned.user && typeof returned.user.email === 'string' ? returned.user.email : null;
          if (email) {
            ctx.context.responseHeaders?.append('Set-Cookie', pendingVerificationCookieHeader(email, { secure: !config.local }));
          }
        }
        if (ctx.path === '/email-otp/verify-email') {
          if (ctx.context.returned?.status === true) {
            ctx.context.responseHeaders?.append('Set-Cookie', clearPendingVerificationCookieHeader({ secure: !config.local }));
          }
        }
      }),
    },
    user: { changeEmail: { enabled: false }, deleteUser: { enabled: !config.ownerOnly } },
    session: { expiresIn: 7 * 86400, updateAge: 86400, cookieCache: { enabled: false } },
    // customRules override the plugin's own per-endpoint rate limits
    // for matching paths (verified in 1.7.14's rate limiter: default
    // rules -> plugin rules -> customRules, last match wins). Limits
    // are per IP + path. The verify limit (5/min) matches the 5
    // allowed OTP attempts, so rate limiting never blocks a legitimate
    // user before the attempt counter does; the send limit (3/min) plus
    // the 60s per-email cooldown above bounds resend abuse.
    rateLimit: { enabled: true, storage: 'database', window: 60, max: 60, customRules: { '/sign-in/email': { window: 60, max: 8 }, '/sign-up/email': { window: 60, max: 4 }, '/request-password-reset': { window: 60, max: 3 }, '/send-verification-email': { window: 60, max: 3 }, '/email-otp/send-verification-otp': { window: 60, max: 3 }, '/email-otp/verify-email': { window: 60, max: 5 }, '/email-otp/check-verification-otp': { window: 60, max: 5 }, '/sign-in/email-otp': { window: 60, max: 3 }, '/email-otp/request-password-reset': { window: 60, max: 3 }, '/email-otp/reset-password': { window: 60, max: 3 }, '/forget-password/email-otp': { window: 60, max: 3 }, '/email-otp/request-email-change': { window: 60, max: 3 }, '/email-otp/change-email': { window: 60, max: 3 } } },
    advanced: { useSecureCookies: !config.local, ipAddress: { ipAddressHeaders: [config.local?'x-forwarded-for':config.env.AUTH_TRUSTED_IP_HEADER||'x-real-ip'] } },
    databaseHooks: { user: {
      create: { before: async user => { if(typeof user.name!=='string'||!user.name.trim()||user.name.length>80)throw new APIError('BAD_REQUEST',{message:'Use a name between 1 and 80 characters.'});return {data:{...user,name:user.name.trim()}}; } },
      update: { before: async user => { if(user.name!==undefined&&(typeof user.name!=='string'||!user.name.trim()||user.name.length>80))throw new APIError('BAD_REQUEST',{message:'Use a name between 1 and 80 characters.'});return {data:user}; } },
      delete: { before: async user => { const {db}=await membershipDatabase();await db.transaction().execute(async tx=>{for(const table of ['aenural_activity','aenural_projects','aenural_caption_jobs','aenural_daily_usage','aenural_checkouts','aenural_orders','aenural_operation_limits'])await tx.deleteFrom(table).where('owner_id','=',user.id).execute();}); } },
    } },
    logger: { disabled: config.local },
  };
}

// Mail-transport health check for the pending-verification recovery
// route (and any future server-side caller that must answer the user
// about mail). Returns true when mail can be sent, false when it cannot
// — never throws, never logs an address, a code or a credential.
//   * Local-outbox mode: true (nothing remote to check; a disk failure
//     surfaces separately as a thrown send error, logged by sendMail).
//   * SMTP mode: runs nodemailer transport.verify() once per process
//     (connect + authenticate, no mail sent). A failed verification is
//     NOT cached, so a transient outage recovers on the next check.
// Deliberately NOT called from membershipAuth(): a mail outage must not
// take down sign-in and verified sessions, which do not need mail.
export async function checkEmailTransportHealth(config) {
  try {
    if (resolveEmailTransport(config.env, config) !== 'smtp') return true;
  } catch {
    return false;
  }
  if (!smtpVerifyPromise) {
    smtpVerifyPromise = (async () => {
      const probe = nodemailer.createTransport({ host: config.env.SMTP_HOST, port: Number(config.env.SMTP_PORT || 465), secure: config.env.SMTP_SECURE !== 'false', requireTLS: config.env.SMTP_SECURE === 'false', connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000, tls: { rejectUnauthorized: true, minVersion: 'TLSv1.2', servername: config.env.SMTP_HOST }, auth: { user: config.env.SMTP_USER, pass: config.env.SMTP_PASSWORD } });
      await probe.verify();
      return true;
    })().catch((error) => {
      console.error('[membership] SMTP verification failed:', error?.code || error?.name || 'SMTP_UNAVAILABLE');
      return false;
    });
    smtpVerifyPromise.then((ok) => { if (!ok) smtpVerifyPromise = undefined; });
  }
  return smtpVerifyPromise;
}

export async function membershipAuth() {
  if (!authPromise) authPromise = (async () => {
    const { authDatabase, config, db, dialect } = await membershipDatabase();
    const options = authOptions(authDatabase, config);
    const auth = betterAuth(options);
    if (config.sqlite ?? config.local) {
      const { getMigrations } = await import('better-auth/db/migration');
      const migrations = await getMigrations(options); await migrations.runMigrations();
      const { ensureMembershipSchema } = await import('./schema.mjs');
      await ensureMembershipSchema(db, dialect);
    }
    return auth;
  })();
  try { return await authPromise; } catch (error) { authPromise = undefined; throw error; }
}
export async function verifiedMember(requestHeaders) {
  // Anonymous visits to public tools do not initialize the DB/auth library.
  if (!/\b(?:__Secure-)?better-auth\.session_token=/.test(requestHeaders.get('cookie') || '')) return null;
  const auth = await membershipAuth();
  const session = await auth.api.getSession({ headers: requestHeaders, query: { disableCookieCache: true } });
  return session?.user?.emailVerified ? session.user : null;
}
