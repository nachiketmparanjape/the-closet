# CLAUDE.md — Closet

> The repo is public. This file must never carry secrets, tokens, keys,
> passwords, or personal data.

## What this app is

Closet is an AI wardrobe stylist. It turns the clothes one person owns
into a searchable photo catalog, then suggests outfits from those clothes
only. Live app: https://closet-404e9.web.app

Firebase project: `closet-404e9` (Blaze plan). Client:
`public/index.html` (vanilla JS, most logic inline) plus small
modules in `public/js/`. Backend: Cloud Functions in `functions/`
(Node 22, 18 callables + 2 HTTP functions). Data: Firestore + Cloud
Storage. Hosting deploys from `main` through GitHub Actions.

## Who decides what

This is a one-person studio. The founder (Nachiket) suggests and
validates. The agent designs and executes.

- Design first, then build. For design work, write the design or
  proposal first and hand it to the founder for validation. Never
  build the implementation unprompted on a design question.
- An approved sprint card is a green light. Build exactly what the
  card says. Nothing beyond the card.
- If a choice changes behavior, cost, or scope, stop and ask before
  building. State assumptions in the report when the choice is
  obvious from the card.
- The founder has no professional development background. Follow
  good engineering practice by default. Explain each update in
  plain language and define every term.

## Read first

Read these docs before any cut. They are the source of truth, not
memory and not chat.

- `docs/VISION.md` — what v1 is, and what it is not.
- `docs/PRODUCT.md` — capabilities and research decisions.
- `docs/DESIGN.md` — how the app looks, and why. Build nothing
  freehand. The identity is Warm Editorial (espresso / ivory /
  brass, dark-first).
- `docs/DATA_MODEL.md` — every record the app keeps, and its rules.
- `docs/BACKLOG.md` — open work, in card format.
- `docs/SHIPPED.md` — what went live, and when.
- `docs/OPERATIONS.md` — how code gets to live, and how a broken
  deploy is recovered. Follow it for every deploy.
- `docs/API-INVENTORY.md` — which API or model each part uses.
- `docs/sprints/sprint-<n>/SPRINT.md` — the current sprint record.
- The full studio system (playbook, standards, QA loop) lives in
  the public showcase repo:
  https://github.com/nachiketmparanjape/one-man-studio
  Read the standards there before a cut:
  coding principles, code style, testing, error handling,
  documentation, secrets and security, CI/CD and deploys,
  design documents, shareable cards, UI unslop.

## How to work

- One paper cut at a time. A paper cut is one small shippable
  improvement, with a card and acceptance criteria.
- Think before coding. Keep it simple. Change only what the card
  needs. Define success criteria first, then loop until verified.
  These are the Karpathy-derived coding principles in the studio
  standards. Read them before every cut.
- Write a failing test before fixing a bug. A bug fix means: a
  test that reproduces it, then the fix that makes it pass.
- Run the full test suite before a deploy:
  `node --test 'tests/*.test.js'` and `node --test 'functions/*.test.js'`.
  A green suite is the entry ticket. It is not proof the app works.
  Known issue, checked 2026-12-22: `functions/standardize-pipeline.test.js`
  hangs and does not finish. Run the other function test files,
  report the hang, and do not wait on it. Fixing it needs its
  own card.
- After any doc edit, run the doc-honesty checker:
  `node scripts/doc-honesty-check.js`
  It checks that backticked function names exist in the code, that
  the stylist tool list matches the code, and that numeric claims
  match constants. Fix hard failures in the same pass.
- Update docs in the same commit as the code. A doc that disagrees
  with the code is a bug, not a backlog item.
- Card format in `docs/BACKLOG.md`:
  `### PC-NN: Title (Size)` with Origin, Problem, In scope,
  Done looks like, Effort, and Status bullets. A shipped card
  leaves the backlog and gains a `SHIPPED.md` entry with gate
  evidence (test count, deploy markers, live check).
- Never write a deployment URL from memory. Verify a live link
  against the deployment or by fetching the URL itself.
- Never guess a date, price, or count. Check the live source.

## How deploys work

- Hosting: push to `main`. GitHub Actions deploys it. A green CI
  run means Hosting shipped. After a deploy, re-fetch the live URL
  and grep for a marker from the new build. Fetch twice if the
  first read looks stale.
- Functions: deploy one function at a time, in the foreground,
  with `firebase deploy --only functions:<fn>`. (The founder's
  machine has a local deploy script, `deploy-update.js`, that
  does the same job — it is gitignored and not in this repo, so
  do not expect it here.) Never run a multi-function loop in
  one background process. After an interrupted batch, check
  each function's `updateTime` through the Cloud Functions v2
  API and redeploy only the stale ones.
- A new callable needs a public-invoker IAM binding
  (`allUsers: roles/run.invoker`). The create script does not set
  it. Without it, calls fail before the function runs.
- New functions need their secrets bound at create. A 401 health
  check does not prove a secret is bound. Verify with a real call
  or a GET that lists the secret in `serviceConfig`.
- When an environment variable or secret changes a backend, bind
  it on every function that uses that backend, not only the ones
  touched in this cut.
- The Firebase CLI on some machines needs
  `XDG_CONFIG_HOME=/tmp/fb-config` because the default config
  store is not writable. See `docs/OPERATIONS.md`.

## Secrets and auth — what Claude Code does NOT get from this repo

- This repo is public. No secret lives in it. Helper scripts that
  carry OAuth constants or API keys are gitignored and live only
  on the founder's machine. They are not in GitHub and cannot be
  copied from here.
- To deploy functions from Claude Code, set up auth there from
  scratch: the founder's Firebase login, a Firebase service
  account, and the secrets each function needs (Replicate, fal,
  Gemini). The founder adds new secret versions where the
  credential is his.
- Never paste a secret, token, key, or password into chat, a file,
  a commit, or a log. Never echo one back. If a secret is needed,
  ask the founder to supply it through the secure route.
- Never commit a file that contains a credential. Check
  `.gitignore` first. If in doubt, ask.

## Verification — the hard rule

- Nothing is "verified" until the founder tests it on his phone.
  Server checks, logs, emulator passes, and a green suite are not
  verification. They are preparation for it.
- Report what was checked at each layer, and what still needs his
  phone. Never write "it works" from a green build alone.
- The user sees one human sentence on an error, never JSON or a
  status code. Full technical detail goes to the server-side
  error ledger automatically.

## Live data — the safety rules

The live app holds the founder's real wardrobe. Treat it as
production data, even in a test.

- Never delete, edit, or re-add a real wardrobe piece, outfit,
  trip, wear entry, or saved conversation unless the founder
  asked for exactly that change.
- Never tap "Approve this render", "Try again", or any button
  that spends money or changes real data during a test, unless
  the test plan names that tap.
- Test items are named so they are findable (for example,
  "QA Test — …"). Delete every test item before the round ends
  and verify the counts return to the baseline.
- Known fragile real data — do not touch it:
  - The Nov 25 wear (Burgundy yellow sweatshirt + Brown corduroy
    pants, logged Nov 25). It is real. Never delete it.
  - The Burgundy yellow sweatshirt's stored photo is gone from
    Storage. Its item and outfit show a named "Photo missing"
    placeholder. Do not "fix" it by re-adding a photo unless the
    founder asks. Re-adding will not restore the old file path
    the outfit points at.
  - The Olive fleece joggers carry a pending AI render. Do not
    approve or reject it unless the founder asks.
- The weekly QA loop tests the live app signed in as the founder.
  Its protocol is `QA-LOOP.md` in the showcase repo above, and its
  skill is `weekly-qa`. A QA round files at most
  5 cards, P0/P1 only. P2 items park in the round report.

## Current direction

- The app is feature-rich. The focus is polish and
  discoverability: make the existing experience easy to use and
  easy to discover. New-feature work is shelved until the founder
  re-opens it.
- Sprints are batches of work, not calendar blocks. Planning
  walks the full inventory first: backlog, studio inbox, open
  GitHub issues. Ideas go to the inbox, never straight into an
  active sprint.

## Approval gates and working beside Bramble

Bramble (the founder's Muse agent) also works in this repo.
Two agents must never edit the same files at the same time.

- Start every session with `git pull` and `git status`.
  If the tree is dirty, stop and ask the founder whose work it is.
- Work on one approved card at a time. Do not start a second card
  in the same session without a new approval.
- A card approval is not a push approval. Show the founder the
  diff summary and the test results first. Push only after the
  founder says yes in that session. A push to `main` deploys
  Hosting to production.
- The same gate covers function deploys, rules deploys, and any
  change to live data. Ask first, in that session, every time.
- Record finished work where Bramble can see it: the card leaves
  `docs/BACKLOG.md`, `docs/SHIPPED.md` gains the entry, and the
  commit message names the card. Chat history is not a record.
- If Bramble and this file disagree, this file and the docs win.
  Flag the disagreement to the founder.

## Usage discipline on the Pro plan

The founder runs Claude Code on the Claude Pro plan. Chat and
Claude Code share one usage pool, with a five-hour window and a
weekly cap. Spend it like it is scarce, because it is.

- Default to Sonnet for routine cuts. Save Opus for hard design,
  hard debugging, and final review of a risky change.
- Read only the docs the card needs. Do not load every doc in
  `docs/` into context at the start of a session.
- Search the code before you read whole files. `public/index.html`
  is very large. Read the lines you need, not the file.
- One card per session. Start a fresh session for the next card
  instead of carrying a long context forward.
- Report usage honestly. If a task will burn a large share of
  the window, say so before you start it.

## Writing style

Write in ASD-STE100 Simplified Technical English at about 80%
compliance. Use short sentences. Put one thought in each
sentence. Use the active voice. Use plain words. Skip filler.
This rule covers reports, commit messages, and doc edits.
Explain each design choice: why this choice, and what the
other choices were.

## First session checklist

1. Clone the repo and run `git pull`. Confirm a clean tree.
2. Read this file, then `docs/VISION.md` and `docs/BACKLOG.md`.
3. Run `node --test 'tests/*.test.js'` and confirm the suite passes.
4. Run `node scripts/doc-honesty-check.js`. Hard checks must pass.
5. Report back: current sprint state, the top open cards, and
   which card you propose first. Change no code in session one.
6. Sign in to GitHub (`gh auth login`) and Firebase
   (`firebase login`) only when a card needs a push or a deploy.
   API keys stay in GCP Secret Manager. They never enter chat.

## If something is missing

If this file does not answer a question, read the doc it points
at. If no doc answers it, ask the founder. Do not invent an
operating rule, a URL, a price, or a fact about his work.
