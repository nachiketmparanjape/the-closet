# Sprint 45 — The same photo twice must warn again

## Status

APPROVED — building (founder approved 2026-12-12).

## Scope

One P1, carried by PC-116 (#181) from QA Round 14
(2026-12-11, sprint-triggered, scope Sprint 44 retest):

1. **PC-116(b): the same-photo duplicate warning did not
   fire.** Round 14: uploading the same navy photo a
   second time created a silent duplicate — no dialog,
   only a post-hoc embedding toast. That is a regression
   against Round 13, where the same upload warned. The
   (a) half passes (red tee against navy tee stays
   quiet), and PC-117/PC-115 pass through the Sprint 44
   fix.
   Investigation (2026-12-12): the check's logic is
   correct — `findPhotoDupe` (pHash distance ≤ 5 + color
   agreement, unknown never blocks) reads right, the
   render write-back preserves `phash`, and live data
   shows single-add saves do store phashes (64 of 72
   items carry one; the 8 without are parse-created).
   The exact Round 14 values were not recorded, so the
   instance cause is unproven. What IS proven is the
   asymmetry that makes this failure silent: the
   add-photos flow hashes first (async, awaited) and
   then checks, while the single-add submit and the bulk
   guard rely on the fire-and-forget selection-time
   stash (`stashPHashes`) having landed on the exact
   File objects a later handler re-reads — and every
   failure in that stash is swallowed by an empty catch.
   If the stash misses, the check silently skips the
   file and the save writes `phash: null`, with no trace
   anywhere. Fix the class: a shared
   `ensurePhotoHashes(files)` computes any missing
   hash/family at the decision point and reports
   failures instead of swallowing them; single-add
   submit, the bulk guard, and add-photos all hash
   first, then check. Plus visibility: when a pHash
   match is suppressed by a color mismatch, the decision
   is logged (`dupeSuppressed`, with distance and both
   families), so any recurrence is diagnosable from data
   instead of speculation.

## Out of scope

- The parked P2s (Rounds 12–14) — park until a planning
  walk promotes them. Round 14's three: trip save
  silently fails for an unrecognized destination; AI
  renders failed on both dark test tees; the duplicate
  navy's stored name differed from the add dialog.
- PC-111 (#176) gate-error disposition — a planning-walk
  decision, not a build.
- The "Saturday, Nov 14" wear label — founder phone check
  only.
- The BACKLOG.md duplicate copies of PC-114/115/116 —
  flagged for the next planning walk; do not silently
  delete either copy until then.

## Open questions

- The two-tap vs one-tap "Try again" decision (carried
  from Sprint 41) — still unanswered.
- The #168 (PC-103) / #171 (PC-106) docs-vs-GitHub
  mismatch — flagged for the next planning walk.

## QA gate

Full test suite green before deploy; QA Round 15 retests
PC-116(b) (the same-photo warning must fire again) and
(a) (cross-color stays quiet). The "Saturday, Nov 14"
label stays a founder phone check. Note from Round 14:
QA rounds launch on the cloud browser explicitly.

## Build results

Built and shipped 2026-12-12 (approved the same morning).

- **PC-116(b) (#181):** client only. A shared
  `ensurePhotoHashes(files)` computes any missing
  hash/family at the decision point and reports failures
  (`dupeHash`) instead of swallowing them. All three
  upload paths hash first, then check: single-add submit
  (was relying on the selection-time stash), the bulk
  guard (same), and add-photos (already hashed first;
  unified onto the helper). A color-suppressed pHash
  match is logged (`dupeSuppressed`, with distance and
  both families) in `findPhotoDupe` and
  `findQueuedDupes`, so a missing warning is diagnosable
  from data. The async submit gets a double-tap guard
  (`uploadSubmitting`), released on the dialog's new
  `onCancel` and on every upload exit; `askConfirm`
  gained `onCancel` support (Cancel and Close run it,
  Go does not).
- **Tests:** 8 new in `tests/pc116-duplicate-color.test.js`
  (hash-at-decision-point, already-hashed untouched,
  failure reported, suppression logged, firing warning
  logs nothing, bulk suppression logged, all-paths
  source pins, double-tap guard pins) and 1 new in
  `tests/pc90-confirm-gates.test.js` (onCancel wiring;
  its block-extraction marker updated for the new
  handler shape).
- **Full gate: 915 passing, 0 fail** (was 906 at the
  Sprint 44 gate; +9 new).
- **Deployed:** hosting release `1797105043312000`
  (2026-12-12T19:50:43Z); live markers verified on the
  first fetch (`ensurePhotoHashes` ×4 — definition plus
  three call sites). No function deploy (client only).

## Retest

QA Round 15, 2026-12-12 (11:51–11:56 AM PST, 5 min,
sprint-triggered, cloud browser): **PASS — all three
checks.**

- **PC-116(b) — PASS.** The same navy photo twice fires
  "PHOTO ALREADY ON FILE?" again (on "Upload piece";
  Cancel tapped, count stayed 73). The Round 14 failure
  is fixed.
- **PC-116(a) — PASS.** The burgundy tee against the
  navy tee uploads with no dialog (73→74).
- **Bulk guard — PASS.** The bar flagged the navy file
  (and the red, already added in the sequence); Skip
  left the count at 74 with "Nothing left to add".
- 4 P2s parked: the stylist's first attempt errored and
  needed a manual re-send; the burgundy tee's item name
  read "Navy crew-neck t-shirt" (possibly a stale name
  from the cancelled duplicate form); the burgundy tee's
  AI render failed on wrong colour; the Today worn
  banner lags until navigation.
- Smoke passed; cleanup verified (72 pieces, 10 outfits,
  0 trips; Nov 25 wear intact; Olive joggers untouched).
  Full report:
  `~/workspace/goals/one-man-studio-operating-system/hidden_files/qa-rounds/2026-12-12-round15.md`.
