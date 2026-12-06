# Operations — Closet (living doc)

> **Purpose:** OPERATE — an agent can take code to live and recover a broken deploy by following this doc alone.
> **Earns its place if:** a deploy or a recovery is executed from here without digging through session notes.
> **Owner:** Bramble. **Status:** living.
> **Last verified:** 2026-12-06, against the restored CI pipeline (6 successful `main` runs, 2026-11-27) and a count of the deployed functions.

How the app gets from code to live, and how a broken deploy is
recovered. This pipeline is an important invisible: it is pure
agent-held knowledge today (hard-won, scattered across session
notes), its failures are silent by default — a deploy that
didn't happen looks exactly like one that did — and every
session depends on it. This doc is its design surface: if it
can't be followed from here, it isn't a pipeline, it's a habit.

**Secrets note.** This repo is public. Everything credential-
shaped lives outside it: helper scripts that embed OAuth
constants are gitignored in `hosting/`, tokens live in
`~/.config/` at 600 perms. This doc names files and procedures,
never values.

## The moving parts

| Surface | What it is | How it ships |
| --- | --- | --- |
| Hosting | the web app (`public/`) | GitHub Actions deploys from `main` (CI restored 2026-11-06; 6 successful `main` runs 2026-11-27) |
| Functions | 20 functions in `functions/` (18 callables + 2 HTTP) | `deploy-update.js <fn>`, one at a time |
| Firestore rules | `firestore.rules` | `deploy-firestore-rules.js` (reads the file from disk) |
| Storage rules | bucket rules | REST release, named `firebase.storage/<bucket>` |
| Secrets | Secret Manager | versioned; new versions added by the founder where the credential is his (e.g. Replicate) |
| New function creation | first deploy of a callable | `deploy-create.js` / `deploy-create-extract.js` + a public-invoker IAM binding (below) |

Callables (18): `describeItem`, `askStylist`, `reflectOutfit`,
`critiqueOutfit`, `parseOutfitPhoto`, `shopCheck`,
`planPacking`, `extractGarment` (deployed 2026-10-27),
`standardizeItem`, `approveStandardization`,
`rejectStandardization`, `startOutfitParse`,
`finishOutfitParse`, `pollOutfitParse`, `listOutfitParses`,
`discardOutfitParse`, `retryOutfitGarment`, `fetchLinkItem`.
HTTP functions (2): `advanceParsesHttp`, `spikeRun`. Count
verified against the code 2026-12-06.

## The deploy rules (each one is a scar)

1. **Hosting: CI ships it; the manual script is the fallback.**
   Push to `main` and GitHub Actions deploys Hosting. The CI
   deploy broke 2026-10-21 (`403 Permission denied …
   serviceusage.services.get` — the CI service account lost a
   permission) and was restored 2026-11-06 (the service account
   gained `roles/serviceusage.serviceUsageViewer`); the 6 most
   recent `main` runs all succeeded 2026-11-27. If CI ever
   breaks again, the fallback is the manual REST deploy:
   `node ~/workspace/wardrobe-app/deploy-hosting-manual.js` from
   `~/workspace/wardrobe-app`. Gotchas it encodes: version config
   wants `glob` (not `source`), rewrites target `path` (not
   `destination`), hashes and upload bodies are over the
   **gzipped** bytes.
2. **A green CI run means Hosting shipped.** That was false
   while CI was broken (2026-10-21 → 2026-11-06); it is true
   again since the restore. If a deploy looks stale after a
   green run, re-fetch the live URL and grep for a build
   marker before blaming CI (CDN races have produced false
   readings — fetch twice if the first looks stale).
3. **Functions: one per foreground call.** A multi-function
   loop in one background process was killed mid-loop by a
   runtime restart (2026-10-23); its outcome was unknown until
   checked function-by-function. Either deploy one at a time in
   the foreground, or verify every function's `updateTime` via
   the Cloud Functions v2 API after any interrupted batch and
   redeploy only the stale ones. Never assume a killed loop
   finished.
4. **Verify against the live surface, then say "live."** After
   a hosting deploy, re-fetch the live URL and grep for a marker
   from the new build (CDN races have produced false readings —
   fetch twice if the first looks stale). After a function
   deploy, the script's own "function updated" plus the API
   `updateTime` are the evidence. A URL is never written from
   memory — verify it against the deployment or fetch it.
5. **A new callable needs a public invoker binding.**
   `deploy-create.js` creates the function but sets no IAM; the
   endpoint then 403s at Cloud Run before the function runs, and
   the client sees a generic INTERNAL. Fix: grant
   `allUsers: roles/run.invoker` on the Cloud Run service (the
   Firebase callable framework does its own auth per request).
   Diagnose: unauthenticated curl → 403 = IAM; 401 = framework
   auth (healthy).
6. **Piped exit codes lie.** `cmd | tail` returns tail's code.
   A failed deploy has read as exit 0 through a pipe (2026-10-15,
   reported "shipped" wrongly). Check the command's own output,
   or `PIPESTATUS`, never `$?` after a pipe when it matters.
7. **Rules deploys read from disk.** `deploy-firestore-rules.js`
   reads `firestore.rules` at deploy time (it once hardcoded a
   stale ruleset that would have regressed every collection —
   only a failing release PATCH prevented it). Release PATCHes
   use the `{ release: { name, rulesetName } }` wrapper; the
   storage release id is `firebase.storage/<bucket>` with the
   slash **not** URL-encoded.
8. **A throwing catch freezes the UI.** (2026-10-24) Both link
   handlers called a nonexistent `logError(err, …)` as the
   first line of their `.catch` — the client's error helper is
   `reportError(where, err)`. The ReferenceError ate the toast
   and skipped the chained button reset, so the button sat on
   "Fetching…" forever while the server had answered in ~3s
   (proven from `error_events` + a probe-account repro).
   Rules: in a catch, show the user-visible message FIRST and
   log second; never call a helper you haven't grepped for;
   a UI that "hangs" may be a settled promise whose handler
   threw — check `client_errors` before blaming the network
   or the function.
9. **Firebase CLI on this VM needs a config workaround:**
   `XDG_CONFIG_HOME=/tmp/fb-config npx firebase-tools …`
   (`~/.config/configstore` is root-owned). The CLI's own auth
   is unreliable here regardless — the REST scripts above are
   the supported path.
10. **Firestore REST quirk:** `orderBy=createTime` on a document
    list silently returns zero documents. Drop the orderBy; sort
    client-side.
11. **Storage bucket facts:** new projects use
    `*.firebasestorage.app` buckets; the Admin SDK must be given
    the bucket explicitly, and buckets ship with **no CORS
    config** — browser `fetch()` of download URLs needs a CORS
    PATCH allowing the app origins (`<img src>` works without
    it, which hides the gap).

## Recovery playbook

- **Deploy interrupted / outcome unknown:** query each affected
  function's `updateTime` (v2 API). Redeploy only the stale
  ones. (Rule 3.)
- **Hosting looks stale after deploy:** re-fetch the live URL
  after a few seconds; grep a build marker. A green CI run +
  a live marker = shipped. The manual script's "release
  created" line + a live marker = shipped, when the manual
  path was used.
- **Callable 403s / client sees INTERNAL on a NEW function:**
  check the invoker binding first (Rule 5).
- **A function misbehaves after deploy:** Cloud Logging by
  `correlationId` (see OBSERVABILITY.md); roll back by
  redeploying the previous commit's `functions/` — there is no
  versioned rollback button in this pipeline, git is the
  version store (OP-2).
- **Rules deploy failed midway:** the release PATCH failing is
  what *protects* the live ruleset — a failed deploy leaves the
  previous rules live. Verify the live ruleset id before
  retrying.

## Verification standard

A change is "shipped" when: the deploy evidence exists (rule
4), the app was exercised headlessly as far as possible
(build, syntax, tests, live fetches), and the remaining
human-only check is named. The founder's phone is the final
gate for anything user-visible — server-side green is never
called "verified" before that (studio verifier rule).

## Open points

- **OP-1 — Restore CI hosting deploys. CLOSED 2026-11-06.**
  The service account gained
  `roles/serviceusage.serviceUsageViewer` on project
  `closet-404e9`; the failed workflow re-ran green, and the 6
  most recent `main` runs all succeeded 2026-11-27. Rule 1
  now reads "CI ships hosting" and the manual script is the
  fallback.
- **OP-2 — Function rollback ergonomics.** Rollback = redeploy
  an old commit by hand. Acceptable at one user; revisit if
  deploy frequency or user count makes a bad deploy expensive.
- **OP-3 — One-command status.** "What's live right now?" is
  currently three checks (hosting marker, function updateTimes,
  ruleset id). A small `scripts/live-status.js` could answer it
  in one run — build when the question has been asked by hand
  a few more times.

## Code pointers (as of 2026-12-06)

- Hosting: `~/workspace/wardrobe-app/deploy-hosting-manual.js`
  (outside the repo — it reads OAuth constants at runtime).
- Functions: `hosting/deploy-update.js`,
  `hosting/deploy-create.js`, `hosting/deploy-create-extract.js`.
- Rules: `hosting/deploy-firestore-rules.js`.
- Ops scripts: `hosting/scripts/` (reports, probes, repairs —
  one-off repair scripts are kept there as worked examples of
  the REST + OAuth pattern).
- Auth for all of the above: OAuth refresh exchange; refresh
  token at `~/.config/firebase-ci-token` (600). GitHub pushes
  go over HTTPS with a classic PAT (SSH is blocked from this
  VM).
