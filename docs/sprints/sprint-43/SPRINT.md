# Sprint 43 — Capture must respect what you typed, name it right, and stop crying duplicate

## Status

PROPOSED — awaiting founder approval.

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

- _To be filled when the sprint is built._

## Retest

- _To be filled by QA Round 13._
