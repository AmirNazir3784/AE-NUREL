# Owner activation — rotation & revocation procedure (Phase 3, 2026-11-18)

> **Repo path (once committed):** `docs/authentication/owner-activation-rotation.md`
> **Scope:** `server/membership/owner-bootstrap.json` + `server/membership/owner-activation.mjs` on branch `feature/hostinger-authentication`. No token or hash value appears in this document — the file is described by name only. Never paste a token or a hash into chat, a ticket, a screenshot, or a commit message.

## 0. How activation works (verified from the branch code)

- `server/membership/owner-bootstrap.json` holds two fields: the owner email and a **SHA-256 hex hash** of the activation token. The plaintext token is nowhere in the repo.
- `activateOwner()` (`server/membership/owner-activation.mjs`) only runs when `config.ownerOnly` is true. It hashes the supplied token (SHA-256, max 128 chars) and compares it to the stored hash with `timingSafeEqual`. On match it requires a 16–128 character password, then creates the owner user (`emailVerified: 1`) and credential account inside one transaction.
- **Single-use is enforced by the owner row, not by the token:** if a user with the owner email already exists, activation fails with `410` ("already activated") — an existing owner can never be overwritten. The token itself is never invalidated or deleted; the hash stays in the file (and in git history) after activation.

## 1. Security assessment — what the committed hash does and does not reveal

- **What it reveals:** the hash is an **unsalted SHA-256** of the token. SHA-256 is fast, so if the token is short, predictable, or human-chosen, an attacker who reads the repo can brute-force / dictionary-attack the hash offline at billions of guesses per second and recover the token. The hash does not reveal the token directly, and it cannot be reversed without guessing — but "cannot be reversed" is not the same as "safe": its safety depends entirely on the token having enough entropy.
- **What it does not reveal:** the owner password (not stored here), the `BETTER_AUTH_SECRET`, or any database credential.
- **Exposure window:** the hash is committed in a private repo, but every clone, fork, and the full git history contains it forever. Rotating the token does **not** remove the old hash from history — assume any token whose hash was ever committed is known to anyone who ever had repo access.
- **Practical risk today:** low *if* the token was generated randomly (32+ bytes) and has never been shared, because brute-forcing a high-entropy token is infeasible. The risk becomes real if the token was short, typed by hand, reused from another service, or pasted anywhere (chat, ticket, screenshot, terminal history). If any of those happened, treat the token as compromised and rotate immediately (§2).
- **Placeholder email:** the committed email is `owner@aenural.com`, which is a placeholder, not a real mailbox. Activation creates the owner account under that address. Before activating in any environment, the email must be replaced with the real owner address — otherwise password-reset mail for the owner goes nowhere and the account is tied to an address nobody controls.
- **No attempt limit on the endpoint itself:** the code has no per-IP/per-token attempt counter on activation (the 5-attempt limit in the repo is for OTP codes, not this endpoint). Brute-forcing the *live* endpoint is slowed only by Better Auth's general rate limits. Do not rely on that — rely on token entropy + rotation.

## 2. How to rotate the activation token

Do this whenever the token may have leaked, when moving from dev to production, and after every activation. Dev and production must have **different** tokens (see §4).

**Prerequisites:** the dev server / production app is stopped or the change is deployed normally; you are on branch `feature/hostinger-authentication` (dev) or the production deployment flow (prod).

1. **Generate a new token** — do not type one. In PowerShell (project folder) or any trusted terminal:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```
   That prints one line of random text (43 characters). Copy it once, into a password manager or a private note — **never into chat, email, or a ticket**. This is the only time the plaintext token exists outside your store; the repo will only ever hold its hash.
2. **Compute its SHA-256 hex hash** (same command family, no new dependency):
   ```powershell
   node -e "console.log(require('crypto').createHash('sha256').update('<paste the new token>').digest('hex'))"
   ```
   (PowerShell quoting: if the token contains characters PowerShell interprets, paste it inside single quotes instead. Do not save the command with the token in a script file.)
3. **Update `server/membership/owner-bootstrap.json`:** set `email` to the real owner address for that environment and `activationTokenHash` to the new hash. Commit the file. The plaintext token is **never** committed.
4. **Verify the old token is dead:** attempt activation with the old token (owner-only mode, test database). Expected: `403` ("could not be verified"). If it still succeeds, the hash was not replaced — stop and check the file that is actually deployed.
5. **Verify the new token works:** activate with the new token on the test database. Expected: owner account created, `emailVerified: 1`. Then rotate again before production use (a token used in a test should not be the production token).
6. **Record privately** (never in the repo): rotation date, environment, and where the new token is stored. Do not record the token value itself in any shared note.

## 3. How to revoke

There is no "revoke token" button. Revocation is rotation to a value nobody knows, plus (if needed) removing the account:

- **Revoke the token only (owner account stays):** follow §2 steps 1–3 with a fresh random token, then **do not use or store the new token anywhere accessible** — generate it, hash it, commit the hash, and discard the plaintext. The old token now fails the hash check (`403`). The existing owner account is unaffected (activation already happened; the endpoint returns `410` for any token once the owner exists).
- **Revoke everything (owner account must go too):** do the token rotation above, then delete the owner user row from the database (phpMyAdmin: delete from `account` where `userId` = the owner id, then from `user` where `email` = the owner email — or use the app's own delete-account flow while signed in as the owner). Deleting the row without rotating the token would re-open activation to anyone holding the old token, so **always rotate first, delete second**.
- **Emergency (token leaked and owner account exists):** the owner account itself is not at risk from the token alone — activation cannot overwrite an existing owner (`410`). The urgent action is still rotation (§2), because the token becomes live again the moment the owner row is ever deleted. Change the owner password as well (sign in → Account → Password and security → Change password, which revokes other sessions).

## 4. Separate dev vs production activation credentials

- **Different token per environment, different email if applicable.** The dev token (if one was ever used locally) must never be the production token. The production token is generated once, stored in the owner's password manager, used once to activate, and then rotated (§2) so the used value is dead.
- **Different owner email handling:** the repo placeholder `owner@aenural.com` must be replaced with the real owner address before any activation. If dev and production need different owner addresses, that is a code/config difference to make deliberately — do not activate production against the placeholder and "fix the email later" (the account's email is its identity for login, reset, and receipts).
- **Never copy `owner-bootstrap.json` from dev to production** (or vice versa). Each environment gets its own file contents via its own rotation.
- **Production activation happens once, then the endpoint is dead weight:** after production activation + rotation, the endpoint can only return `410` (owner exists) or `403` (wrong token). Leave it that way — do not remove the file (the import is load-bearing for the module) and do not "disable" it by editing code on the server.

## 5. What NOT to do

- **Never commit the plaintext token** — not in `owner-bootstrap.json`, not in `.env`, not in a test file, not in a comment.
- **Never reuse a token across environments** (dev token ≠ production token).
- **Never reuse a token after it has been used once** — rotate after every activation, even a test one.
- **Never paste the token or the hash into chat, email, a support ticket, a screenshot, or terminal output you share.** The hash is less sensitive than the token, but it is the exact input to an offline brute-force — treat it as sensitive too.
- **Never choose a short or memorable token.** If you can remember it, it is too weak for an unsalted SHA-256 hash. Generate 32+ random bytes every time.
- **Never assume rotation erases history.** The old hash remains in git history forever. Rotation limits future damage; it does not retroactively secure a token that was already brute-forced or shared.
- **Never delete the owner row without rotating first** (§3) — deletion re-arms the old token.
