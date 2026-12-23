# Closet — agent instructions

> **Purpose:** OPERATE. An agent in this repo reads this file first.
> Product facts live in `docs/`. Link them. Do not copy them here.
> **Last verified:** 2026-12-22
> This repo is public. Never put secrets or personal data in it.

## The app in two lines

Closet is an AI wardrobe stylist. It catalogs one person's clothes
from photos, then suggests outfits from those clothes only.
Live app: https://closet-404e9.web.app
Firebase project: `closet-404e9`. Client: `public/index.html`
plus small modules in `public/js/`. Backend: Cloud Functions in
`functions/` (Node 22). Data: Firestore and Cloud Storage.

## Read first

- Scope and identity: `docs/VISION.md`, `docs/DESIGN.md`
  Identity is Warm Editorial, dark-first. Build nothing freehand.
- Capabilities: `docs/PRODUCT.md`
- Records and rules: `docs/DATA_MODEL.md`
- Waiting work: `docs/BACKLOG.md`
- Shipped work: `docs/SHIPPED.md`
- Deploys and recovery: `docs/OPERATIONS.md`
- Studio standards: https://github.com/nachiketmparanjape/one-man-studio
  Read the relevant standard before a cut.

## Who decides what

This is a one-person studio. The founder suggests and validates.
The agent designs and executes.

- Design first. Hand the design to the founder. Wait for validation.
- An approved card is a green light. Build only what it says.
- A choice that changes behavior, cost, or scope needs a question first.
- Follow good engineering practice by default.
- Explain each update in plain language. Define every term.

## How to work

- One paper cut at a time. Each cut has a card and acceptance criteria.
- Think before coding. Keep it simple. Change only what the card needs.
- Write a failing test before a bug fix.
- Run the suite before a deploy:
  `node --test 'tests/*.test.js'`
  `node --test 'functions/*.test.js'`
- Known issue, 2026-12-22: `functions/standardize-pipeline.test.js`
  hangs. Run the other files. Report the hang. It needs its own card.
- After a doc edit, run `node scripts/doc-honesty-check.js`.
  Fix hard failures in the same pass.
- Update docs in the same commit as the code.
- Never write a live URL from memory. Verify it by fetching it.
- Current focus: polish and discoverability. New features are shelved.

## Deploy rules

- Hosting: push to `main`. GitHub Actions deploys it.
  Then fetch the live URL and grep for a new-build marker.
- Functions: deploy one at a time, in the foreground.
  `firebase deploy --only functions:<fn>`
  Never run a multi-function loop in one background process.
- A new callable needs a public-invoker IAM binding.
  Without it, calls fail before the function runs.
- New functions need secrets bound at create.
  A 401 does not prove a secret is bound. Verify with a real call.
- A backend flip must cover every function that uses that backend.

## Approval gates

- Start each session with `git pull` and `git status`.
- A dirty tree means stop. Ask whose work it is.
- Bramble also works here. Two agents never edit the same files.
- A card approval is not a push approval. A push deploys production.
- Show the diff summary and test results first.
- Push, deploy, and live-data changes need a yes in that session.
- Record finished work in `docs/BACKLOG.md` and `docs/SHIPPED.md`.

## Secrets and live data

- No secret lives in this repo. Helper scripts with keys are gitignored.
- Never paste a secret into chat, a file, a commit, or a log.
- The live app holds real wardrobe data. Treat it as production.
- Never delete or edit a real piece, outfit, or wear entry
  unless the founder asked for exactly that change.
- Never tap a button that spends money during a test
  unless the test plan names that tap.
- Name test items "QA Test — …". Delete them before the round ends.
- Fragile data, do not touch: the Nov 25 wear, the Burgundy yellow
  sweatshirt photo placeholder, the Olive fleece joggers render.

## Verification

- Nothing is verified until the founder tests it on his phone.
- Report what each layer checked, and what needs his phone.
- The user sees one human sentence on an error, never JSON.

## Writing style

Write in ASD-STE100 Simplified Technical English at about 80%.
Use short sentences. One thought per sentence. Use active voice.
Explain each design choice and the choices you rejected.

## First session

1. Run `git pull`. Confirm a clean tree.
2. Read this file, `docs/VISION.md`, and `docs/BACKLOG.md`.
3. Run the tests and the doc-honesty checker. Report both.
4. Report the sprint state and the top open cards.
5. Propose one first card. Change no code in session one.

## Surface rule

This file is the one source for every agent surface.
`CLAUDE.md` contains only `@AGENTS.md` plus Claude-only notes.
Never copy this content into a second file. Copies drift.
