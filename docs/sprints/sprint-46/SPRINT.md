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

- **PC-118** (`d4732f9`): `maybeRenderToday()` inside
  `logWearForOutfit`'s two success paths (fresh write +
  already-logged guard). One place covers both chat callbacks.
  3 tests.
- **PC-119** (`d4732f9`): cause proven — #139 history was
  Today-generation-only and defined repeat as top+bottom.
  Fix: history loads for chat picks (trip/demo excluded),
  saved outfits join the brief, `coreOutfitKey` (bottom+shoes)
  joins the repeat definition, repair guarded against
  iteration turns and explicit rewear asks, saved-combination
  note appended to the reply deterministically. 11 tests;
  one #139 test updated to the new repeat contract.
- **PC-77–81** (`d318001`): pre-paint boot classes
  (`boot-today`, `boot-compact`) from localStorage mirrors;
  hanger illustration enlarged (300px, stroke 2.2); sheet
  titles serif 19px; captions one line + sample-photo dark
  lift; `ic-sm` baseline -3px. 8 pin tests.
- **PC-99**: askStylist + 11 functions redeployed one per
  foreground call. Fleet audit: 20 functions, zero retired
  runtimes, no secret/config drift.
- **Bookkeeping**: BACKLOG hygiene (PC-112–117 + duplicates
  + PC-92 removed, UX-16 stale line removed, destination
  drafts preserved as untriaged idea); #179/#180/#181 closed
  verified; #168/#171 closed with dispositions; PR #133
  closed superseded; PR #140 outfit-card half applied
  (`object-fit: contain`, PC-70 pin updated), #137 stays
  open for the founder phone check.
- **Gate**: 937 passing, 0 fail (852 client + 62 functions
  + 23 pipeline). The pipeline suite is slow (~233s), not
  hung — the AGENTS.md hang note can retire.
- **Deployed**: hosting release 1798580947299000
  (2026-12-29T21:49:07Z), live markers verified.

## Retest

QA Round 18, 2026-12-29 (1:50–1:54 PM PST, 3 min,
sprint-triggered, cloud browser; replaces the Jan 1
Friday round): **2 pass.**

- **PC-118 — PASS.** Log a pick as worn in the stylist
  sheet, close onto Today with no navigation, and the
  banner reads "Today you wore: Timberline Lounge"
  immediately. The stale-banner bug is fixed.
- **PC-119 — PASS by the stated criterion.** Three fresh
  casual asks did not all share the pants+shoes pairing
  (Ask 2 broke it with Tan slim-fit pants). Variety is
  still narrow (White sneakers 3/3, Brown corduroy 2/3),
  and the saved-combination note path was not verified
  (no repeat occurred).
- 3 P2s parked: stale "Saved ✓" / "Worn today ✓" state
  after deleting the wear entry and outfit; variety still
  narrow; "Start fresh" buried behind the context bar.
- Smoke passed; cleanup verified (72 pieces, 10 outfits,
  0 trips; Nov 25 wear intact; Olive joggers untouched).
  Full report:
  `~/workspace/goals/one-man-studio-operating-system/hidden_files/qa-rounds/2026-12-29-round18.md`.
- PC-77–81 phone-width visual checks remain founder phone
  checks; nothing is "verified" until his phone does it.
