# AENural — Production Checklist: Better Auth + Hostinger MySQL

> **Repo path (once committed):** `docs/authentication/production-checklist.md`
> **Repo:** `faisalhere-afk/aenural-website`, branch `feature/hostinger-authentication`
> **Status: DRAFT — preparation checklist only. Do NOT execute this phase yet.**
> **Do NOT touch the production repo `AmirNazir3784/AE-NUREL`. It is off-limits.**

## ⛔ Gate: do not start this checklist until local testing passes

**Do NOT execute any production step below until every step of
`docs/authentication/hostinger-setup.md` §10 (local registration → verification
→ login → logout → password recovery, plus §11 MySQL confirmation) passes
against the Hostinger *dev* database, and the TLS decision in that guide's §6
has a recorded outcome.**

If local testing has not passed, this document is read-only: use it to prepare,
not to deploy. In particular, do **not** enable `AENURAL_MEMBERSHIP_ENABLED=1`
in production, do **not** point production at the dev database, and do **not**
run the migration against any production database until the gate is met.

**What "passes" means:** §10.1–§10.7 all pass, §11 shows the test users/sessions
in MySQL, the TLS probe (`check-mysql-tls.mjs`) exits 0 with a recorded
`Ssl_version`, and the open questions in the setup guide are resolved:
`AUTH_TRUSTED_IP_HEADER` confirmed by Hostinger, Free-quota policy decided by
the owner (3/day in code vs 3/lifetime in README/docs — pick one and fix the
losing documents first), and the logout control located and verified.

---

## 1. Separate production database (the dev DB must NOT become the prod DB)

- [ ] Create a **new, separate** MySQL database in hPanel for production
      (e.g. a `…_prod` database — use the exact name hPanel assigns/shows; do
      not reuse `u853936014_aenural_dev`).
- [ ] Create a **separate production database user** with its own password.
      Never reuse the dev username/password in production.
- [ ] Grant the production user rights **only** on the production database.
- [ ] **Remote MySQL for the production database: leave it OFF.** The
      production app connects via loopback (`127.0.0.1`, §3) and needs no
      remote access. Do not add your PC's IP to the production database's
      Remote MySQL list, and never enable "Any Host".
- [ ] Record (privately, never in the repo or chat): production DB name, user,
      and where the password is stored. The password lives **only** in
      Hostinger's hPanel env vars (§4) — never in git, never in a chat message.

> Why separate: the dev database contains test accounts, test sessions, and
> possibly failed/partial imports. Promoting it to production would ship test
> users, their password hashes, and any junk rows straight to real users, and
> would leave dev testing and production sharing one database (a test run could
> then lock, fill, or corrupt production).

---

## 2. Production credentials

- [ ] Generate a **fresh** `BETTER_AUTH_SECRET` for production (different from
      dev). At least 32 characters:
      `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`
      — generate it on a trusted machine, paste it **only** into hPanel env
      vars (§4), never into chat/email/git.
- [ ] Generate a fresh production DB password in hPanel (do not reuse dev's).
- [ ] Confirm the production SMTP mailbox password (the `support@aenural.com`
      mailbox password — the mailbox itself can be shared with dev, but confirm
      its daily sending limit covers production verification/reset volume;
      see setup guide §8).
- [ ] Confirm the Lemon Squeezy production credentials are the **live** (not
      test-mode) ones if sales are being enabled; otherwise leave
      `AENURAL_SALES_ENABLED` unset/off. Payments are out of scope for the auth
      phase — do not enable sales as a side effect of enabling auth.
- [ ] Rotate/revoke the owner activation token after owner activation (the
      token hash is committed in `server/membership/owner-bootstrap.json`, so
      treat the token as single-use; also confirm the real owner email —
      `owner@aenural.com` in the repo is a placeholder).

---

## 3. Hostinger environment variables (hPanel Node.js app)

Set these in hPanel → your Node.js app → Environment variables (exact names —
copy them character for character; the app throws in MySQL mode if the
required ones are missing). **Restart the app after saving — env changes only
take effect on restart** (Hostinger docs, verified).

| Variable | Production value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Required for the production mode path in `server/membership/config.mjs` |
| `AENURAL_MEMBERSHIP_ENABLED` | `1` | **Only set this after the gate above is met.** Without it, production runs in owner-only SQLite mode, not MySQL |
| `BETTER_AUTH_URL` | `https://aenural.com` | Must be `https:` in production — the app throws otherwise |
| `SITE_URL` | `https://aenural.com` | Must share an origin with `BETTER_AUTH_URL` (`release:check` enforces this) |
| `BETTER_AUTH_SECRET` | *(fresh production secret, §2)* | ≥32 chars; never reuse dev's |
| `DB_HOST` | `127.0.0.1` | **Never `localhost` (IPv6 `::1` access-denied error) and never `srv2224.hstgr.io` from inside Hostinger** |
| `DB_PORT` | `3306` | |
| `DB_NAME` | *(production DB name, §1)* | Not the dev database |
| `DB_USER` | *(production DB user, §1)* | Exact hPanel spelling |
| `DB_PASSWORD` | *(production DB password, §1)* | hPanel env vars only |
| `DB_SSL_CA_FILE` | *(leave unset in production)* | Loopback needs no TLS (setup guide §6). Only set if a test **on Hostinger** proves the local MariaDB accepts TLS — do not set it blindly |
| `DB_TLS_ALLOW_PUBLIC_CA` | *(leave unset in production)* | Loopback needs no TLS; the opt-in is for remote dev only |
| `SMTP_HOST` | `smtp.hostinger.com` | |
| `SMTP_PORT` | `465` | Fallback `587` only if 465 is blocked on the host |
| `SMTP_SECURE` | `true` | `false` only with port 587 (STARTTLS) |
| `SMTP_USER` | `support@aenural.com` | Full mailbox address |
| `SMTP_PASSWORD` | *(mailbox password, §2)* | Not the hPanel password |
| `MAIL_FROM` | `support@aenural.com` | **Not `SMTP_FROM`** — that name is wrong wherever it appears |
| `AUTH_TRUSTED_IP_HEADER` | *(Hostinger-confirmed value)* | Must be the value confirmed in the local phase (§3.3 of the setup guide). `release:check` accepts only `x-real-ip`, `x-forwarded-for`, `cf-connecting-ip` — if Hostinger names anything else, stop and report it |
| `AENURAL_MEMBERSHIP_DATABASE` | *(leave unset)* | Not needed in production (`NODE_ENV=production` + `AENURAL_MEMBERSHIP_ENABLED=1` selects MySQL) |
| `NEXT_PUBLIC_AENURAL_SITE_PREVIEW` | `0` | Preview defaults to **ON** in production unless this is `0`. Set it to `0` so account pages are not publicly visible without auth once membership is enabled |

**Do not set in production:** `AENURAL_OWNER_TEST_MODE=1` (owner-only test
mode), any `AENURAL_*_QA` / hybrid switches ( `release:check` blocks them in
production), dev database values, or the dev secret.

After saving, **restart the Node.js app in hPanel**, then check the app logs
for a startup error before testing anything in a browser. A missing required
var makes the app throw at startup — that is a good failure (loud, early);
a silently wrong `DB_HOST` (e.g. `localhost` or the remote hostname) is a bad
one, so verify §5 below before announcing anything.

---

## 4. Production migration (reviewed, separate, once)

- [ ] Regenerate the migration from the exact code being deployed, offline:
      `npm run membership:prepare-mysql` — then `git status` / `git diff` to
      confirm `server/membership/migrations/001-initial-mysql.sql` matches the
      deployed auth options. If any auth option changed since the dev import,
      the file must be regenerated; never hand-edit the SQL.
- [ ] **Review the SQL before running it against production.** Read the file
      once: it must contain the Better Auth tables (`user`, `session`,
      `account`, `verification`, `rateLimit`) + the 8 app tables
      (`aenural_activity`, `aenural_projects`, `aenural_caption_jobs`,
      `aenural_daily_usage`, `aenural_checkouts`, `aenural_orders`,
      `aenural_operation_limits`, `aenural_webhooks`), `utf8mb4`, no `DROP`.
      If it contains anything else, stop and ask.
- [ ] Import it into the **production** database only — via phpMyAdmin
      (select the production database first, Import → choose the file) as in
      setup guide §7.1. Double-check the database name in the phpMyAdmin left
      panel before clicking Import. Importing into the dev database a second
      time, or into the wrong database, is the most likely serious mistake in
      this phase.
- [ ] Verify with the read-only checker (from a machine that can reach the
      production DB — **not** from the cloud if remote MySQL is off, §1;
      run it on Hostinger or via phpMyAdmin SQL):
      `SHOW TABLES;` must list all 13 tables (§7.3 of the setup guide), or
      run `node scripts/membership/verify-mysql-schema.mjs` with production
      env vars **only if** you have a secure way to provide them (never paste
      production credentials into a shared terminal).
- [ ] Confirm the production database default charset is `utf8mb4`
      (setup guide §7.3 query) — the migration relies on database defaults.

**The app does not auto-migrate MySQL in production either.** If the schema is
missing, auth requests fail with a generic 503. There is no startup check that
the MySQL schema exists — the `SHOW TABLES` verification above is that check.
Do not skip it.

---

## 5. HTTPS, cookies, and headers

- [ ] Site is served over HTTPS at `https://aenural.com`;
      `BETTER_AUTH_URL=https://aenural.com` (http would make the app throw).
- [ ] Secure cookies are on in production: the code sets
      `useSecureCookies: !config.local`, so production cookies are secure
      automatically — verify in the browser (DevTools → Application → Cookies:
      the `better-auth.session_token` cookie must have the `Secure` flag).
- [ ] Confirm the production headers from `next.config.ts` are live:
      HSTS, `upgrade-insecure-requests`, `Cache-Control: private, no-store` on
      `/api/auth/*`, `/api/membership/*`, `/account/*`, `/sign-in`, `/sign-up`,
      `/verify-email`, `/forgot-password`, `/reset-password`, and
      `Referrer-Policy: no-referrer` on auth/reset routes. (Check with
      DevTools → Network → any auth page → Response Headers.)
- [ ] Confirm the `AUTH_TRUSTED_IP_HEADER` value from §3 is the one Hostinger
      confirmed — a wrong header means rate limiting trusts a spoofable header.

---

## 6. SMTP in production

- [ ] Mailbox confirmed as Hostinger Email (not Titan — Titan uses
      `smtp.titan.email`; setup guide §3.3).
- [ ] SPF/DKIM/DMARC for `aenural.com` verified live: SPF
      `v=spf1 include:_spf.mail.hostinger.com ~all`, DKIM CNAMEs present,
      `_dmarc` TXT present starting at `p=none` (DMARC is **not** auto-added
      by Hostinger — add it by hand if missing; if the domain does not use
      Hostinger nameservers, add all three records manually at the DNS provider).
- [ ] Send **one real test verification email from the production host** and
      confirm receipt, then check the receiving mailbox's "show original" /
      authentication results: SPF **and** DKIM must pass. Do not rely on "the
      mail arrived" alone — a pass in the inbox with failing SPF/DKIM will go
      to spam for many users.
- [ ] Know the mailbox daily limit (hPanel → Emails → Mailboxes → View limits)
      and confirm it covers expected verification/reset volume.

---

## 7. Backups (before you need them)

Do this **before** enabling membership in production, and repeat on a schedule
afterwards (Hostinger backups are not a substitute for knowing how to restore
this database yourself).

- [ ] **Export via phpMyAdmin:** hPanel → Databases → (production DB) →
      phpMyAdmin → select the production database → Export → Quick, SQL →
      Go. Save the `.sql` file somewhere safe **off** the hosting account
      (your PC / encrypted storage), labelled with the date. Verify the file is
      non-empty and starts with the expected table names.
- [ ] **Export via `mysqldump` (alternative, from a machine with MySQL client
      access to the production DB):**
      `mysqldump --host=127.0.0.1 --port=3306 --user=<prod-user> -p --single-transaction --routines <prod-db-name> > aenural-prod-YYYY-MM-DD.sql`
      (password at the prompt, never on the command line). This only works
      where the production DB is reachable — with Remote MySQL off (§1) that
      means on the Hostinger host itself (e.g. via SSH, if available on the
      plan) or via phpMyAdmin. Do not enable Remote MySQL just to take a backup.
- [ ] Record the restore procedure next to the backup: import the `.sql` file
      into an **empty** database via phpMyAdmin (Import) and verify
      `SHOW TABLES;` + row counts afterwards. A backup you have never restored
      is a hope, not a backup — test-restore once into a throwaway database
      before you need it for real.
- [ ] Note Hostinger's own backup/retention for the plan, and its limits —
      do not assume it covers the MySQL database at the granularity you need.

---

## 8. Rollback procedure (production)

If production auth fails after enablement, roll back in this order. Speed
matters less than not making it worse — read the app logs first.

1. **Stop the bleeding — disable membership in production** (hPanel Node app
   env vars): remove / set `AENURAL_MEMBERSHIP_ENABLED` to `0` (or remove it),
   restart the app. Without the flag, production falls back to owner-only
   SQLite mode — the site stays up, auth-gated features stop, and no new
   MySQL writes happen. (Confirm this fallback behaviour on the staging run
   first — do not discover it during an incident.)
2. **Preserve evidence:** copy the app logs and the exact error text before
   restarting anything else. Do not delete the production database.
3. **Diagnose from the checklist:** most likely causes in order — wrong
   `DB_HOST` (`localhost`/`srv*.hstgr.io` instead of `127.0.0.1`), missing
   required env var, schema not imported (§4), wrong `AUTH_TRUSTED_IP_HEADER`,
   SMTP failure (verification mail not sending — users can still sign in if
   already verified, but new signups stall).
4. **Restore the database only if data is damaged:** import the §7 backup
   into the production database (phpMyAdmin Import into an empty DB, or
   restore over the damaged one only if you are sure the backup is newer than
   the damage and you accept losing signups since the backup). Never restore
   a **dev** database backup into production.
5. **Restore the previous code** (if the failure is a code regression):
   in the deployment repo, check out the last known-good commit/branch and
   redeploy through the normal Hostinger Node app flow. Do not hot-edit files
   on the server.
6. **Re-enable only after the local reproduction passes:** reproduce the
   failure against the dev database using the setup guide, fix it there, and
   re-run the final verification (§9) before flipping
   `AENURAL_MEMBERSHIP_ENABLED=1` back on.

---

## 9. Final live verification checklist (run after enablement)

Run the setup guide's §10 end-to-end test **again, live, against
`https://aenural.com`** — do not assume the local pass transfers. Use a real
test mailbox you control, and a second account for isolation.

- [ ] `npm run release:check` passes with the production env vars (names only
      — it cannot prove reachability, schema, or delivery).
- [ ] App starts in hPanel with no startup error in the logs.
- [ ] Sign-up → verification email received (SPF/DKIM pass) → click link →
      lands on `/sign-in` → sign in → `/account` loads.
- [ ] Duplicate signup rejected; wrong password rejected; 429 rate limiting
      observed on rapid retries (then wait a minute).
- [ ] Logout works; anonymous visit to `/account` redirects to `/sign-in`.
- [ ] Password reset in a fresh browser: neutral message, reset link works,
      new password signs in, old sessions revoked, reused token fails,
      expired token (>30 min) fails.
- [ ] Resend throttling: 3 verification sends/min, then 429.
- [ ] A/B isolation: second account sees only its own data.
- [ ] MySQL confirmation (read-only queries from setup guide §11, run via
      phpMyAdmin against the **production** database): test users/sessions
      present in `user`/`session`; no test rows from the dev database present.
- [ ] One real Lemon Squeezy test-mode checkout + webhook + refund revocation
      **only if** sales are being enabled in the same release; otherwise
      leave payments disabled and record that as out of scope.
- [ ] Backups (§7) are current as of enablement day.

**Sign-off line (fill in by hand on the day):**

> Local testing passed on: ________  |  Production enabled on: ________
> Enabled by: ________  |  TLS outcome (local): ________
> `AUTH_TRUSTED_IP_HEADER` value used: ________ (Hostinger-confirmed)
> Free-quota policy decided: ☐ 3/day  ☐ 3/lifetime  |  Backup taken: ☐

---

## What this checklist deliberately does NOT cover

- **Payments (Lemon Squeezy):** live merchant, webhook secret, `$20` variant
  verification, and refund handling are a separate workstream. Enabling auth
  does not require enabling sales.
- **CI / branch hygiene:** CI currently triggers only on the stale
  `dev/aenural-hybrid` branch and not on `main` (audit §1). Retargeting CI
  and updating the stale README/arch-doc statements (lifetime vs daily quota,
  `/check-email`/`/email-verified`, `SMTP_FROM`) are follow-ups, not
  production blockers — except the quota decision, which **is** a launch
  blocker for any user-facing copy.
- **MySQL TLS on the production loopback:** Hostinger's own guide shows no
  `ssl` for `127.0.0.1`. Do not add it unless a test on Hostinger proves the
  local MariaDB accepts it.

## Sources & verification status

- Verified from the repo at `main` HEAD (`9137c8ae`), 2026-11-18: mode logic,
  required env vars, secure-cookies rule, production header set, migration
  table list, `release:check` scope. Full detail:
  `~/workspace/aenural-website-audit/audit-report.md`.
- Verified from public Hostinger docs, 2026-11-18: Node.js app =
  `127.0.0.1:3306`, restart to pick up env vars, SMTP ports, SPF/DKIM
  auto-publish rules. Full detail:
  `~/workspace/aenural-website-audit/hostinger-research.md`.
- **Not verified:** any production deployment, production DB/SMTP behaviour,
  Hostinger plan's Node.js availability for this account, or the production
  `AUTH_TRUSTED_IP_HEADER` value — all must be confirmed on Hostinger itself,
  after the local gate passes.
