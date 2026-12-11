# Sprint 42 — Today must show the weather, and the outfit photo must not break

- **Status:** APPROVED by the founder 2026-12-11 ("Yes — open Sprint 42 for the two fixes").
- **Theme:** Round 11 went deep on Today and found two P1s
  on the home screen itself. The weather label the design
  specs is missing entirely — the chip exists in code but
  stays hidden whenever the browser has no location, with no
  fallback and no way to enable it from Today. And the
  founder's real Nov 25 outfit shows a broken photo in its
  dialog, because the outfit photo points at the sweatshirt
  file that was deleted in the PC-107 data loss — and the
  outfit photo has no error fallback at all, unlike every
  item photo. This sprint gives Today its weather back and
  gives the outfit photo the same missing-photo treatment
  the item photos already have.
- **Goal in his words (2026-11-14, still the standing brief):**
  "the goal is to make the app easy to use."

## The evidence (what Round 11 saw vs what the code proves)

- **PC-112 — no weather on Today, cause proven from code.**
  Round 11 (Fri Dec 11, 9:44–9:52 AM PST): Home shows
  "Friday, December 11" and the pick, but no temperature,
  forecast, or conditions anywhere. Weather exists only as a
  chip on trip detail. The design specs the label:
  DESIGN.md's Today anatomy is "a serif greeting (Display)
  + the weather label; then the pick", and the core journey
  says "Open Today → the pick and the weather show".
  The code: `renderToday()` creates the chip hidden and
  only unhides it when `getWeatherSummary()` resolves a
  summary; that needs coords from `getUserPosition()`. With
  no cached coords (24 h) and geolocation unavailable or
  denied, it resolves null — the cloud browser's permanent
  state. The one lifetime ask (`closet.locAsked.v1`) is
  consumed after the first prompt and never asked again.
  There is no fallback: no stored home location, no default
  city, and no "Set location" affordance on Today itself
  (the only door lives in the context sheet). Caveat: the
  founder's phone state is unconfirmed — his phone may have
  location granted, and his phone check is still open.
- **PC-113 — broken outfit photo, cause proven from code +
  live data.** Round 11: the Nov 25 outfit's dialog
  ("Burgundy yellow + Brown corduroy") shows a broken
  "Outfit photo" image twice, while the piece thumbnails in
  the same dialog load fine. `renderOutfitDetail()` renders
  `o.photoUrl` as an `<img>` with no `onerror` fallback at
  all — unlike item photos, which go through
  `showDisplayPhoto` and the PC-107 placeholder chain. The
  outfit's `photoUrl` is the sweatshirt's deleted crop
  (`outfit-photos/1795634499576-outfit-crop.jpg`) — the
  Storage object is gone (PC-107 data loss; the URL returns
  403, re-confirmed 2026-12-11). The single render site is
  `renderOutfitDetail()`; the "twice" is QA's observation
  and the fallback fix covers it regardless. Note:
  re-adding the sweatshirt photo does NOT repair this —
  the outfit points at the old crop path, which a re-add
  will not recreate.
- **PC-111 (#176) — gate-error case NOT OBSERVED, fourth
  round running.** Round 11 forced a Generate on a
  blank-white photo: ~85 s, failed cleanly, no render
  reached review, no gate-error message. QA recorded the
  comment on #176. The case is flagged for the planning
  walk: whether it stays open as unforceable or is accepted
  as covered by the fail-closed fix (Sprint 40, unit-tested).
- **Round 10 P2 retests.** The delete-dialog linger did NOT
  reproduce (two deletes, dialog closed immediately —
  treat as resolved). The toast truncation is moot on this
  path (the toast names the piece by its AI label, so no
  " — " truncation can occur; re-check only if the heading
  is fixed). The typed name at upload is PARTIALLY FIXED:
  the card now shows the typed name ("View and edit QA TEST
  R11 — Red tee"), but the item detail heading still shows
  the AI label ("Brown crewneck tee" / "Unidentified item")
  and so do failure toasts. That remainder stays parked
  (no card) — it is the recurring display-name P2.
- **P2s parked (Round 11):** the item detail heading still
  shows the AI label instead of the typed name; the wear
  card truncates a name mid-word ("Brown corduroy five…").
- **Docs/GitHub mismatch, for the planning walk.** The Dec 6
  Doc Review removed PC-103 (#168) and PC-106 (#171) from
  BACKLOG.md as closed (their ship lines sit in SHIPPED.md),
  but both GitHub issues are still OPEN. The walk decides
  whether they close (PC-103's photo half was the
  sweatshirt's deleted files, not a code defect; PC-106's P0
  was corrected and its real defects were fixed as PC-109)
  or stay open.

## Scope (fix order)

1. **PC-112 (#177) — Today shows the weather.** Give Today
   a weather label in the no-location state: a saved home
   location or default, a visible "Set location" affordance
   on Today, or surfacing the denied state. The label must
   match the stylist's WX-1 weather context. Client only,
   no server change expected. Tests in a new
   `tests/pc112-today-weather.test.js` (or the matching
   existing suite).
2. **PC-113 (#178) — the outfit photo never shows broken.**
   Give the outfit photo the same missing-photo treatment
   as item photos (retry → named placeholder), and/or
   re-derive the outfit photo from its pieces when the
   stored URL is dead. Client only, no server change
   expected. Tests in a new
   `tests/pc113-outfit-photo.test.js` (or the matching
   existing suite).
3. **QA Round 12** after the build: retest PC-112/PC-113 in
   depth on Today; scope is capture in depth (upload flows,
   duplicate detection, auto-naming, auto-render); the
   PC-111 gate-error case is not forced again unless a new
   idea exists; the "Saturday, Nov 14" label stays a
   founder phone check.

## Open questions (founder's call, not a fix)

- "Try again" on a failed item: keep the two-tap cost
  confirm (current behavior, cost disclosed before
  charging) or make it start on the first tap? Carried
  from Sprint 41 — still unanswered.
- PC-111 (#176) disposition at the planning walk: keep the
  gate-error case open as unforceable, or accept it as
  covered by the fail-closed fix?

## Build results

- **PC-112 (#177) — client only, no server change.** New
  `refreshTodayWeatherChip(wchip, token)` beside `renderToday`:
  it shows the summary when `getWeatherSummary()` resolves
  one; otherwise the chip reads "Set location", stays
  visible, gains the `today-weather-action` class (cursor
  pointer, ink text, strong border — the same treatment as
  `.weather-chip.chip-action`), and taps into
  `setLocationFromSheet()` — the same flow the context
  sheet's door uses, so a tap is the user's explicit ask,
  never an auto-prompt. `setLocationFromSheet` now returns
  its promise, so the chip re-checks once the location
  settles and shows the weather. The render token guards
  against updating a chip from an older render.
  `renderToday` calls the helper instead of inlining the
  check. 8 new tests in
  `tests/pc112-today-weather.test.js` (5 behavior + 3 source
  pins).
- **PC-113 (#178) — client only, no server change.** New
  `handleOutfitPhotoError(imgEl, outfit)` beside
  `handleDisplayPhotoError`: the same rule minus the item
  fallback (an outfit has no photos[0]) — retry once
  cache-busted, then the named placeholder via
  `photoPlaceholderDataUri(outfitDisplayName(outfit))`.
  `renderOutfitDetail` wires onerror/onload before setting
  src. 5 new tests in `tests/pc113-outfit-photo.test.js`
  (3 behavior + 2 source pins). Note: this does not repair
  the Nov 25 outfit's stored URL — the dialog now shows the
  named placeholder instead of a broken image; the photo
  itself stays dead unless the outfit photo is re-derived.
  One test failed on the first run and was fixed test-side:
  the placeholder truncates names to 28 characters, so the
  assertion now expects the truncated form.

Suite: **863 passing, 0 fail** (full gate before deploy; was
842 at the Sprint 41 gate — +13 new tests in this sprint,
+8 from the intervening OBS-3 commit).

Deployed: hosting release `1797029846899000`
(2026-12-11T22:57:26Z); live HTML carries
`refreshTodayWeatherChip` ×3, `handleOutfitPhotoError` ×2,
`today-weather-action` ×3. No function deploy (client
only). Audit `scripts/verify-function-secrets.js`: 20
functions checked, secrets + config clean; only the 12
known nodejs20 runtimes remain (was 14 — OBS-3 bumped two).

## Retest

QA Round 12, Fri Dec 11 2:58–3:12 PM PST (14 min, signed
in). No P0, three P1s filed on capture. Full report:
`~/workspace/goals/one-man-studio-operating-system/hidden_files/qa-rounds/2026-12-11-round12.md`.

- **PC-112 (#177) — PASS (core fix), P2 caveat.** Today
  showed the weather chip reading "Set location" next to
  "Friday, December 11", visible and tappable. Tapping it
  twice opened no prompt or dialog and offered no manual
  entry: each tap showed only the toast "Couldn't get your
  location." and the chip stayed "Set location". The cloud
  browser blocks geolocation, so this is not an app
  failure; the app fails gracefully, but offers no
  manual-entry fallback when geolocation is unavailable
  (parked P2). VERIFIED.
- **PC-113 (#178) — PASS.** The Nov 25 outfit dialog shows
  the named "Photo missing" placeholder (large, with the
  outfit name beneath) and the outfit card thumbnail shows
  the same small tile. No broken-image icon in either
  place. VERIFIED.
- **Capture in depth — PASS with three P1s.** Single navy
  add: auto-standardization landed in pending review in
  ~45–60 s. Bulk red + large: both landed in pending
  review ~1 min after bulk completion. Large 7.3 MB photo:
  uploaded without error, pending review after ~2–2.5 min.
  Blank-white: no automatic run, and the already-clean skip
  is still silent (parked P2, unchanged from Round 9).
  Auto-render: all 4 automatic runs landed in pending
  review. Smoke pass clean (stylist pick avoided the Nov 25
  pair; trip create/open/delete). Cleanup verified (72/10/0).
  One derived stat differs and is flagged transparently:
  Today's "haven't made an outfit yet" read 50 at baseline
  but 46 after cleanup (stable across a reload); the
  mid-pass reading of 51 at 77 pieces is exactly consistent
  with 46 — the baseline 50 was likely read while the app
  was still settling on first sign-in.
- **New cards:** PC-114 (#179, typed name overridden by
  the AI label), PC-115 (#180, auto-naming wrong and
  self-contradictory), PC-116 (#181, duplicate detection
  flags nearly every upload). All three investigated the
  same day — causes proven from code; cards in BACKLOG.md.
- **P2s parked:** no manual location entry when
  geolocation is unavailable; bulk "Add pieces" button
  stays disabled after all files show "Done" (Round 6
  persists); blank-white already-clean skip still silent;
  AI render artifact (small red square on the navy tee's
  chest); large-file standardization is slow and the photo
  switches to the cutout while status still says
  "Standardizing…".
- **Not tested:** PC-111 gate-error case (not forced again;
  the planning walk decides it); the "Saturday, Nov 14"
  label (founder phone only).

Costs: 4 automatic runs × ~$0.03 ≈ $0.12 total.
