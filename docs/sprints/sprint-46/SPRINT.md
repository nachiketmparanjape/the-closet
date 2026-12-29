# Sprint 46 — Polish, variety, and no deploy landmines

- **Status:** APPROVED — building. Founder approved the slate
  2026-12-29 (Dec 12 planning walk proposal, updated Dec 26
  with PC-118/PC-119).
- **Theme:** the capture thread closed in Sprint 45. This
  sprint pays down the polish queue and the two QA-filed P1s.

## Slate, in build order

1. **PC-118 (P1, S)** — Today worn banner stays stale after
   logging worn from the stylist sheet. Cause proven
   2026-12-18: the chat wear-log callbacks never call
   `maybeRenderToday()`.
2. **PC-119 (P1, M)** — stylist repeats the same
   pants+shoes pairing. Investigate the pick path first
   (what recent-pick context the stylist sees), then fix.
3. **PC-77–81 (5 × S)** — the unslop bundle from the
   2026-11-08 audit: first-paint layout shift (PC-77),
   empty-state blank panel (PC-78), modal title style split
   (PC-79), sample pick card (PC-80), icon alignment
   (PC-81). Issues #186–190.
4. **PC-99 (S/M)** — runtime sweep: redeploy the 11
   functions still on retired nodejs20 via
   `deploy-update.js`; audit to zero retired runtimes.
5. **Bookkeeping** — hygiene pass (remove verified cards
   PC-112–117 and their duplicate tail copies, remove the
   PC-92 card, fix UX-16's stale status line); close
   #179/#180/#181 (verified) and #168/#171 (dispositioned
   at the Dec 12 walk); two-tap "Try again" stays (Dec 12
   walk recommendation, approved with the slate); check
   PR #133/#140 against current code, merge what applies,
   close what does not.

## Out of scope

- Parked P2s from Rounds 15–17 (promote only at a walk).
- PC-89 design pass (stretch from the Dec 12 walk; not in
  the approved slate — next walk decides).
- Founder phone queue (Olive render decision, sweatshirt
  photo re-add, Black tee cutout, Sprints 35/36 checks,
  "Saturday, Nov 14" label).

## QA gate

- Full test suite green before every deploy.
- Sprint-triggered QA round after the build (cloud browser,
  explicitly). It replaces the Jan 1 Friday round.
- Phone-width visual checks (PC-77–81) are founder phone
  checks; nothing is "verified" until his phone does it.

## Build results

- _To be filled when the sprint is built._

## Retest

- _To be filled by the QA round._
