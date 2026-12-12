# Sprint 43 — Capture must respect what you typed, name it right, and stop crying duplicate

## Status

APPROVED — building (founder approved 2026-12-11).

## Scope

Three P1s from QA Round 12 (2026-12-11, sprint-triggered,
scope capture in depth), in fix order:

1. **PC-114 (#179): Typed name at upload is overridden by
   the AI label (M).** The single-add save writes `name:
   <typed>` but `shortName: ai.shortName ||
   capShortName(<typed>)` — the AI label wins whenever a
   suggestion exists, and every display surface reads
   `item.shortName || item.name` (NAMING-1). Worse, the
   describeItem heal path overwrites BOTH `name` and
   `shortName` from the AI unconditionally. Fix: at
   single-add save, the typed name wins for the card label
   too (typed → shortName when the user typed one); the
   heal path must not overwrite a user-set name — a
   user-set marker (e.g. `nameSource`) is the honest way
   to tell the heal what it may touch. Bulk adds have no
   typed name, so they keep AI names by design.
2. **PC-115 (#180): Auto-naming produces wrong,
   self-contradictory names (M).** The name and description
   both come from one Gemini response
   (`functions/describe.js`), while the color comes from
   pixel analysis (dominantHex via the upload palette) —
   computed independently, with no consistency check
   anywhere. The model itself produced the contradiction
   ("Dark brown" name vs "solid dark navy blue"
   description). Fix: ground the name in the measured
   color — pass the measured dominant color into the
   naming call and/or repair a mismatched color word
   server-side.
3. **PC-116 (#181): Duplicate detection flags nearly every
   upload (M).** Two detectors, both color-blind. The
   single-add dialog is the embedding detector
   (`findEmbeddingDupe`, cosine >= 0.85 on the cutout
   render embedding): same-category basics score high
   regardless of color. The bulk guard is the pHash
   detector (`findQueuedDupes`): `computePHash`
   converts to grayscale before hashing, so color is
   discarded entirely. Fix: the proposal must agree on
   color as well as shape — a color-agreement requirement
   on the embedding proposal, and/or a color-aware pHash
   for the bulk guard.

All three causes are proven from code (Round 12 closeout,
2026-12-11). Design details are settled at build time, per
card, before the cut.

## Out of scope

- The five parked Round 12 P2s (no manual location entry;
  bulk "Add pieces" button stays disabled after Done;
  blank-white already-clean skip still silent; AI render
  artifact — small red square; slow large-file
  standardization) — park until a planning walk promotes
  them.
- PC-111 (#176) gate-error disposition — a planning-walk
  decision, not a build.
- The "Saturday, Nov 14" wear label — founder phone check
  only.

## Open questions

- The two-tap vs one-tap "Try again" decision (carried
  from Sprint 41) — still unanswered.
- The #168 (PC-103) / #171 (PC-106) docs-vs-GitHub
  mismatch — flagged for the next planning walk.

## QA gate

Full test suite green before deploy; QA Round 13 retests
PC-114/115/116. The "Saturday, Nov 14" label stays a
founder phone check.

## Build results

Built and shipped 2026-12-11 (same afternoon as approval).

- **PC-114 (#179):** the single-add save writes the typed
  name to `shortName` too when the user typed one
  (`nameTouched`, tracked on the name field's `input` event
  like `categoryTouched`); the AI label is only the fallback
  when the field is empty. Every save records `nameSource`
  (`"user"` / `"ai"`; edit-dialog save marks `"user"`, bulk
  marks `"ai"`), and the heal path writes the AI's name only
  through `healNameFields(it, ai)`, which returns null for a
  user-set name. DATA_MODEL.md documents `nameSource` and
  `shortName`.
- **PC-115 (#180):** the measured dominant color is passed
  into every `describeItem` call as `dominantHex` (single
  add measures it from the downscaled image before the call;
  bulk passes the color measured just above its call; the
  heal passes the stored color). The server grounds the
  prompt in the measured family and repairs a mismatched
  leading color word at parse time (`repairNameColor` in
  `functions/describe.js`: "Dark brown" + navy → "Navy";
  "Dark navy" + navy stays; a name with no color word is
  untouched). The callable validates `dominantHex` as a hex
  before passing it on.
- **PC-116 (#181):** all three duplicate detectors require
  color agreement now. The file's dominant color family is
  stashed wherever its pHash is (`stashPHashes`, the
  add-photos flow, the chat-attach flow); `existingPHashes`
  carries each item's primary color family; `findPhotoDupe`
  and `findQueuedDupes` keep scanning past a color mismatch
  instead of returning it; `findEmbeddingDupe` takes the
  saved colors (via `requestPhotoRender`) and falls back to
  the wardrobe snapshot. Unknown on either side never blocks
  a proposal.
- **Tests:** 37 new — `functions/describe.test.js` (11: the
  Round 12 name cases + prompt-grounding and callable pins),
  `tests/pc114-typed-name.test.js` (8), `tests/pc115-name-
  color.test.js` (3 pins), `tests/pc116-duplicate-
  color.test.js` (15).
- **Full gate: 900 passing, 0 fail** (was 863 at the Sprint
  42 gate; +37 new).
- **Deployed:** `describeItem` via `deploy-update.js` (the
  function update also bumped it nodejs20 → nodejs22; the
  fleet audit now lists **11** nodejs20 runtimes, down from
  12, with no secret or config mismatches) and hosting
  release `1797036156462000` (2026-12-12T00:42:36Z); live
  markers verified on the first fetch: `healNameFields` ×2,
  `nameTouched` ×5, `primaryColorFamily` ×5,
  `findEmbeddingDupe` ×2. No other function deploy (client +
  describeItem only).

## Retest

QA Round 13, 2026-12-11 (4:43–4:52 PM PST, 8 min,
sprint-triggered): **1 pass, 1 fail, 1 split.**

- **PC-114 — PASS.** Typed "QA R13 Typed Name" shows on
  the card caption, the detail heading, and the edit field
  at once and after the heal (~3 and ~6 min later); the AI
  label never overwrote it.
- **PC-115 — FAIL.** The "Dark brown"/"Brown" words are
  gone, but navy and red photos are both still named
  "Black" (detected black #112233 navy, #221111 red). No
  self-contradiction — the name agrees with its own
  detected color — but the detection itself collapses dark
  navy and dark red to black.
- **PC-116 — SPLIT.** (a) FAIL: a clearly red tee still
  fires the duplicate warning against a navy tee; (b)
  PASS: the same navy photo twice still warns.
- Likely shared root cause (inference from the observed
  detected colors, not a code proof): both photos detect
  as black, so the grounded name and the color-agreement
  check both inherit the error. Filed as **PC-117**
  (dark-color detection collapses navy and red to black);
  PC-115 and PC-116 stay open pending that fix.
- 2 P2s parked: AI render quality on the test items
  (wrong-shape toast; the duplicate navy's render
  recolored it black) and non-deterministic auto-naming
  (the identical navy photo got "t-shirt" once, "tee"
  the second time).
- Smoke passed; cleanup verified (72 pieces, 10 outfits,
  0 trips; Nov 25 wear intact; Olive joggers untouched).
  Full report:
  `~/workspace/goals/one-man-studio-operating-system/hidden_files/qa-rounds/2026-12-11-round13.md`.
