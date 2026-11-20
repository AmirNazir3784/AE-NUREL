# CI retarget patch — `dev/aenural-hybrid` → `main` (Phase 3, 2026-11-18)

> **⚠️ SUPERSEDED — do not apply this patch.** The full CI workflow was
> installed by Faisal (commits `464b9ce` and `9abce77`) and is green —
> CI run **#232 passed all four jobs on `9abce77`** (4m27s). The retarget
> this patch describes is done; applying it would be redundant. The live
> workflow is `.github/workflows/ci.yml` on branch
> `feature/hostinger-authentication`.

> **Repo path (once committed):** `docs/ci-retarget-patch.md`
> **Patch file:** `.github/workflows/ci.yml.patch` (staged alongside this doc; the corrected full file is staged at `.github/workflows/ci.yml`)

## What is wrong

`.github/workflows/ci.yml` on branch `feature/hostinger-authentication` (HEAD `8efd3d2`) triggers only on the stale branch `dev/aenural-hybrid`:

```yaml
on:
  push:
    branches: [dev/aenural-hybrid]
  pull_request:
    branches: [dev/aenural-hybrid]
```

`main` gets no CI at all. The corrected file changes only those two lines to `main`. Nothing else in the workflow changes (jobs, Node 24, `npm ci`, `next typegen`, lint, typecheck, test, build are all untouched).

## Why it was not pushed already

A previous push of this exact correction failed with `403 refusing to allow a GitHub App to create or update workflow '.github/workflows/ci.yml' without 'workflows' permission`. GitHub Actions workflow files are protected: an app/token without the `workflows` permission cannot create or update them, even if it can push other files. **Do not attempt to bypass this** (no force-push, no alternate token, no editing the workflow through an API that sidesteps the check). Apply the patch through one of the two routes below, both of which run with Faisal's own permissions.

## Route A — apply locally (recommended)

From the local project folder (`D:\Work\online-tools-platform`), PowerShell:

```powershell
cd D:\Work\online-tools-platform
git fetch origin
git checkout feature/hostinger-authentication
git pull origin feature/hostinger-authentication
# Copy the staged patch file into the repo root first (it is staged at
# ~/workspace/aenural-website-audit/phase3/blockers-docs/.github/workflows/ci.yml.patch
# in the audit workspace — copy it to a temp location, e.g. $env:TEMP\ci.yml.patch)
git apply $env:TEMP\ci.yml.patch
git diff -- .github/workflows/ci.yml
```

`git diff` must show exactly two changed lines (`dev/aenural-hybrid` → `main`, push + pull_request). If it shows anything else, stop — do not commit.

```powershell
git add .github/workflows/ci.yml
git commit -m "Retarget CI from dev/aenural-hybrid to main"
git push origin feature/hostinger-authentication
```

Then check PR #21: the Checks tab should show a CI run (or, after merge, the `main` branch's Actions tab should show runs on pushes to `main`).

## Route B — GitHub web UI (no local git needed)

1. Open the repo `faisalhere-afk/aenural-website` → branch `feature/hostinger-authentication` → `.github/workflows/ci.yml`.
2. Click the pencil (Edit this file).
3. Change `dev/aenural-hybrid` to `main` in **both** places (push + pull_request).
4. Commit directly to `feature/hostinger-authentication` (commit message: `Retarget CI from dev/aenural-hybrid to main`).
5. Check PR #21 → Checks: a CI run should appear.

## Alternative: grant the permission

If the coordinator wants future workflow pushes to work from the automation, grant the GitHub App the **`workflows` permission** (repo Settings → GitHub Apps / or the app's installation settings), then re-push the one file. This is an owner decision; the patch above does not depend on it.

## Verify after applying

- [ ] `git diff` / web-UI diff shows exactly two lines changed, nothing else.
- [ ] After push, GitHub → Actions shows a run of the `CI` workflow for the push (or for PR #21).
- [ ] The run executes: Checkout → Node 24 → `npm ci` → `next typegen` → lint → typecheck → test → build. (It may fail on test/build for pre-existing repo reasons — a *run existing at all* is the retarget proof; a red run is a separate issue to triage, not a retarget failure.)
- [ ] After PR #21 merges, a push to `main` triggers CI. Until the merge, CI runs on the feature branch and on PRs targeting `main` — which is the point: the PR itself is now covered.

## The patch

```diff
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -2,9 +2,9 @@
 
 on:
   push:
-    branches: [dev/aenural-hybrid]
+    branches: [main]
   pull_request:
-    branches: [dev/aenural-hybrid]
+    branches: [main]
 
 jobs:
```
