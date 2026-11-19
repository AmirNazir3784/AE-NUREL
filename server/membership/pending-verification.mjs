// Pending-verification state for the email OTP flow.
//
// Better Auth 1.7.14 provides no mechanism to remember which email is
// awaiting verification across a page refresh, so AENural keeps that one
// fact in a short-lived, server-set cookie:
//
//   * The cookie holds ONLY the email address — never a code, token or
//     password. The code itself lives only in the user's inbox and, in
//     hashed form, in the `verification` table.
//   * httpOnly (JavaScript cannot read it), SameSite=Lax, explicit
//     Path=/, Secure outside local mode, Max-Age 600 seconds (10 min —
//     twice the 5-minute code lifetime, so a code that is still valid
//     always has its cookie, and a stale cookie never lingers).
//   * Path is "/" rather than "/verify-email" on purpose: the cookie
//     must be sent with the same-origin API calls that need it
//     (GET /api/membership/pending-verification and the OTP resend),
//     and a /verify-email-scoped cookie would be invisible to /api/*.
//   * Never localStorage, never URL parameters, never client storage of
//     any kind: the email is only ever written by the server (after a
//     successful sign-up, or by the recovery route below) and is cleared
//     when verification succeeds.
//
// Two small server handlers live here for the app's API routes to wire
// (there is no Next.js app router in the Phase 2 backend scope, so the
// routes themselves are integration work — see MANIFEST.md for the exact
// wiring snippet):
//   * handlePendingVerificationStatus — GET: returns the cookie email
//     (full address, so the page can call verifyEmail after a refresh)
//     plus a masked form for display. The client masks for display;
//     the cookie is the user's own address for this browser.
//   * handlePendingVerificationRecovery — POST { email }: re-sends a
//     code when, and only when, an unverified account exists for that
//     email. The response is byte-identical in every case (unknown
//     address, already-verified address, unverified address, mail
//     transport down at the generic level) so it cannot be used to
//     enumerate accounts.

import { maskEmail } from './email-otp.mjs';
import { getOtpDeliveryStatus } from './otp-delivery.mjs';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const PENDING_VERIFICATION_COOKIE = 'aenural_pending_verification';
export const PENDING_VERIFICATION_SIGNATURE_COOKIE = 'aenural_pending_verification_sig';
export const PENDING_VERIFICATION_MAX_AGE_SECONDS = 600;
export const PENDING_VERIFICATION_RECOVERY_MESSAGE =
  'If an unverified AENural account exists for that email, a new verification code was sent.';

export function isValidPendingEmail(email) {
  return (
    typeof email === 'string' &&
    email.length >= 3 &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

function cookieAttributes({ secure = false } = {}) {
  // Secure mirrors Better Auth's useSecureCookies for this deployment:
  // on in production (HTTPS), off in local development (plain HTTP).
  return `Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
}

// Set-Cookie value that stores ONLY the email address.
export function pendingVerificationCookieHeader(email, { secure = false } = {}) {
  if (!isValidPendingEmail(email)) throw new Error('A valid email is required for the pending-verification cookie.');
  return (
    `${PENDING_VERIFICATION_COOKIE}=${encodeURIComponent(email)}; ` +
    `Max-Age=${PENDING_VERIFICATION_MAX_AGE_SECONDS}; ${cookieAttributes({ secure })}`
  );
}

// Set-Cookie value that removes the cookie (sent after successful
// verification; the 10-minute Max-Age is the backstop if it is missed).
export function clearPendingVerificationCookieHeader({ secure = false } = {}) {
  return (
    `${PENDING_VERIFICATION_COOKIE}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; ` +
    cookieAttributes({ secure })
  );
}

// --- Signature cookie (delivery-status oracle guard) -----------------------
// The email cookie alone cannot prove HOW the browser got the address:
// the recovery route sets it for ANY well-formed address (that is what
// keeps its response identical across cases). The OTP delivery status,
// however, is only ever recorded when a send was actually attempted —
// and a send is only attempted for an existing unverified account. So
// reporting delivery for a recovery-set cookie would let anyone learn
// whether an unverified account exists for an address, with no
// password and no account access: POST resend for the victim's address,
// then GET the status and read 'sent' vs 'unknown'.
//
// The sign-up after-hook therefore sets a SECOND cookie holding
// HMAC-SHA256(secret, 'pending-verification:' + email). Delivery is
// reported only when that signature verifies (see
// pendingVerificationStatus). Recovery never sets it, so a
// recovery-originated session keeps the email across refresh but its
// delivery always reads 'unknown' — the honest-error banner is a
// sign-up-flow feature, not a recovery oracle. A forged signature
// cannot be produced without the server secret, and a missing or
// invalid signature degrades gracefully to 'unknown' (never an error).
function pendingVerificationSignature(email, secret) {
  return createHmac('sha256', secret).update('pending-verification:' + email).digest('base64url');
}

export function pendingVerificationSignatureCookieHeader(email, secret, { secure = false } = {}) {
  if (!isValidPendingEmail(email)) throw new Error('A valid email is required for the pending-verification signature cookie.');
  if (typeof secret !== 'string' || !secret) throw new Error('A signing secret is required for the pending-verification signature cookie.');
  return (
    `${PENDING_VERIFICATION_SIGNATURE_COOKIE}=${pendingVerificationSignature(email, secret)}; ` +
    `Max-Age=${PENDING_VERIFICATION_MAX_AGE_SECONDS}; ${cookieAttributes({ secure })}`
  );
}

export function clearPendingVerificationSignatureCookieHeader({ secure = false } = {}) {
  return (
    `${PENDING_VERIFICATION_SIGNATURE_COOKIE}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; ` +
    cookieAttributes({ secure })
  );
}

function readCookieValue(cookieHeader, name) {
  if (typeof cookieHeader !== 'string' || !cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key !== name) continue;
    try {
      return decodeURIComponent(rest.join('='));
    } catch {
      return null;
    }
  }
  return null;
}

function hasValidPendingVerificationSignature(cookieHeader, secret) {
  if (typeof secret !== 'string' || !secret) return false;
  const email = readPendingVerificationEmail(cookieHeader);
  const signature = readCookieValue(cookieHeader, PENDING_VERIFICATION_SIGNATURE_COOKIE);
  if (!email || !signature) return false;
  const expected = pendingVerificationSignature(email, secret);
  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function readPendingVerificationEmail(cookieHeader) {
  const value = readCookieValue(cookieHeader, PENDING_VERIFICATION_COOKIE);
  if (value === null) return null;
  const email = value.trim().toLowerCase();
  return isValidPendingEmail(email) ? email : null;
}

export function pendingVerificationStatus(cookieHeader, { secret } = {}) {
  const email = readPendingVerificationEmail(cookieHeader);
  // Delivery status (Stage F): 'sent' | 'failed' | 'unknown', recorded
  // by the app's own sendVerificationOTP callback (see otp-delivery.mjs)
  // — the only place a send failure is observable, because Better Auth
  // 1.7.14 swallows it and answers success. 'unknown' means no send
  // was attempted for this address, or the entry expired (10 min). No
  // error code, provider detail or OTP is ever returned here. Without a
  // pending cookie there is no address, so delivery is 'unknown'.
  // Delivery is reported ONLY when the sign-up signature cookie
  // verifies (see above): without that gate the recovery route — which
  // sets the email cookie for any well-formed address — would turn
  // this endpoint into an unverified-account existence oracle.
  const delivery = email && hasValidPendingVerificationSignature(cookieHeader, secret)
    ? getOtpDeliveryStatus(email)
    : 'unknown';
  return email
    ? { email, emailMasked: maskEmail(email), delivery }
    : { email: null, emailMasked: null, delivery: 'unknown' };
}

// GET /api/membership/pending-verification — reads the cookie the server
// set at sign-up and reports which email is awaiting verification.
// Returns the full address (the page needs it to call verifyEmail after
// a refresh), a masked form for display, and the delivery status of the
// last OTP send for that address ('sent' | 'failed' | 'unknown') so the
// verify page can show an honest error when the code never left the
// server instead of leaving the user guessing. See the residual
// enumeration note in otp-delivery.mjs: 'failed' is only ever shown for
// the address in the caller's own pending cookie.
export function handlePendingVerificationStatus(request, { secret } = {}) {
  const status = pendingVerificationStatus(request?.headers?.get('cookie') || '', { secret });
  return Response.json(status, { status: 200 });
}

// POST /api/membership/pending-verification/resend — body { email }.
// Re-sends an email-verification OTP only when an unverified account
// exists for that address. Every outcome returns the same generic
// 200 response (same JSON, same status), with the pending cookie set
// whenever the submitted address is well-formed — so the response
// cannot distinguish unknown / verified / unverified addresses.
//
// `checkEmailTransportHealth` is injected (it lives in auth.mjs, which
// would be a circular import here) and optional: when provided and it
// reports the mail transport down, the route answers 503 with a generic
// message instead of pretending a code was sent. That check runs before
// any account lookup, so it leaks nothing about the address either.
export async function handlePendingVerificationRecovery(
  request,
  { auth, db, config, checkEmailTransportHealth } = {},
) {
  const genericHeaders = new Headers();
  const generic = (status = 200, message = PENDING_VERIFICATION_RECOVERY_MESSAGE) =>
    Response.json({ success: true, message }, { status, headers: genericHeaders });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: 'This request could not be completed.' }, { status: 400 });
  }
  const submitted = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!submitted) {
    return Response.json({ message: 'This request could not be completed.' }, { status: 400 });
  }
  if (!isValidPendingEmail(submitted)) {
    // Well-formed request, unusable address: same generic answer as an
    // unknown address, and no cookie is set for a malformed value.
    return generic();
  }
  // The cookie is set for every well-formed address, whether or not an
  // account exists: the caller supplied the value, so setting it leaks
  // nothing, and it keeps the response identical across cases.
  // Deliberately the EMAIL cookie only — never the signature cookie
  // (see the oracle guard above): a recovery-set signature would let
  // anyone read the delivery status for an arbitrary address.
  genericHeaders.set(
    'Set-Cookie',
    pendingVerificationCookieHeader(submitted, { secure: config ? !config.local : false }),
  );

  if (typeof checkEmailTransportHealth === 'function' && config) {
    let healthy = true;
    try {
      healthy = await checkEmailTransportHealth(config);
    } catch {
      healthy = false;
    }
    if (!healthy) {
      return Response.json(
        { message: 'Account services are unavailable. Try again.' },
        { status: 503, headers: genericHeaders },
      );
    }
  }

  try {
    const user = await db
      .selectFrom('user')
      .select(['email', 'emailVerified'])
      .where('email', '=', submitted)
      .executeTakeFirst();
    const verified = user?.emailVerified === true || user?.emailVerified === 1;
    if (user && !verified) {
      // Goes through the real plugin endpoint (server-side call), so the
      // per-email 60s resend cooldown and the per-IP rate limit apply
      // exactly as they do to a browser resend. The plugin itself
      // returns success for unknown addresses; the existence check
      // above is what stops codes going to already-verified accounts.
      await auth.api.sendVerificationOTP({
        body: { email: submitted, type: 'email-verification' },
      });
    }
  } catch (error) {
    // Database or send failure: log only the error code (never the
    // address or any code) and still answer generically. The caller
    // cannot tell a failure from an unknown address, and the server
    // log keeps the failure visible to operators.
    console.error('[membership] Verification recovery failed:', error?.code || error?.name || 'RECOVERY_FAILED');
  }
  return generic();
}
