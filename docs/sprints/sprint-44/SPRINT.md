# Sprint 44 — Dark colors must read as their color, not black

## Status

APPROVED — building (founder approved 2026-12-11).

## Scope

One P1 from QA Round 13 (2026-12-11, sprint-triggered,
scope Sprint 43 retest):

1. **PC-117 (#192): Dark-color detection collapses navy
   and red to black (M).** Round 13: a navy photo
   detected black #112233 and a red photo detected black
   #221111, so the grounded auto-name said "Black" for
   both (PC-115 retest failure) and the color-agreement
   duplicate check agreed (PC-116(a) false warning).
   Cause proven from code + computation (2026-12-11):
   `dominantColor` is fine — it returns genuine garment
   pixels (mode of the center crop). The collapse is in
   `nearestFamily` (`functions/palette.js`): the OKLCH
   distance lets lightness dominate, and the hue term is
   weighted by the *minimum* chroma — black's chroma is
   near zero, so the hue that distinguishes navy from
   black is weighted away and black wins on lightness
   alone. With black excluded, the same distance would
   pick navy for both, because navy is the palette's
   darkest chromatic entry. Fix: for a dark chromatic
   target (L < 0.35, C ≥ 0.02), take the darkest
   chromatic palette entry within 45° of the target's
   hue — the human rule: a very dark blue is navy, a
   very dark red is burgundy. Everything else keeps the
   plain nearest match. Verified by simulation before
   the cut: #112233 → navy (was black), #221111 →
   burgundy (was black), true black/charcoal/navy/
   burgundy/red/white unchanged, all 35 palette hexes
   round-trip to themselves. The client mirror
   (`public/js/palette.js`, generated) ships the same
   fix, so the server grounding, the server repair, and
   the client's duplicate color families all agree.
   Expected mappings: navy photo → navy, red photo →
   burgundy (a red — the correct shade name for a very
   dark red; the card's "detects as red" means the red
   family, clarified on #192).

PC-115 (#180) and PC-116 (#181) stay open pending this
fix — their retest runs through it in Round 14.

## Out of scope

- The five parked Round 12 P2s and the two parked Round
  13 P2s (AI render quality on the test items;
  non-deterministic auto-naming) — park until a planning
  walk promotes them.
- PC-111 (#176) gate-error disposition — a planning-walk
  decision, not a build.
- The "Saturday, Nov 14" wear label — founder phone check
  only.
- The BACKLOG.md duplicate copies of PC-114/115/116 (top
  copy with issue numbers, tail copy as filed) — flagged
  for the next planning walk; do not silently delete
  either copy until then.

## Known boundary

A genuinely black garment whose photo carries a slight
color cast (chroma ≥ 0.02) takes the dark path and gets
a chromatic name instead of black. The margin is wide —
true black photographs near chroma 0.004, the failing
reds at 0.029 — but it is a real edge, documented here
rather than hidden.

## Open questions

- The two-tap vs one-tap "Try again" decision (carried
  from Sprint 41) — still unanswered.
- The #168 (PC-103) / #171 (PC-106) docs-vs-GitHub
  mismatch — flagged for the next planning walk.

## QA gate

Full test suite green before deploy; QA Round 14 retests
PC-117 (and PC-115/116 through it). The "Saturday, Nov
14" label stays a founder phone check.

## Build results

Built and shipped 2026-12-11 (same afternoon as approval).

- **PC-117 (#192):** the fix is in `nearestFamily`
  (`functions/palette.js`), with the client mirror
  (`public/js/palette.js`) regenerated from it, so the
  server grounding, the server repair, and the client's
  duplicate color families all agree. For a dark
  chromatic target (L < 0.35, C ≥ 0.02), it takes the
  darkest chromatic palette entry within 45° of the
  target's hue: #112233 → navy (was black), #221111 →
  burgundy (was black). True black, charcoal, navy,
  burgundy, red, and white are unchanged, and all 35
  palette hexes round-trip to themselves. The regen
  also repaired a latent trap: the documented regen
  command omitted `hexToOklch`/`oklchDistance` from the
  client export, which the palette test caught
  (`tests/palette.test.js` "client exposes the same
  helpers as the server"); the command in
  `functions/palette.js` now carries them.
- **Tests:** 6 new — `functions/palette.test.js` (the
  Round 13 cases, true black/charcoal, other dark
  colors, mid-tones untouched, full round-trip,
  garbage-in).
- **Full gate: 906 passing, 0 fail** (was 900 at the
  Sprint 43 gate; +6 new).
- **Deployed:** `describeItem` via `deploy-update.js`
  (already nodejs22; source updated) and hosting
  release `1797037796929000` (2026-12-12T01:09:56Z);
  live markers verified on the first fetch
  (`ACHROMATIC`/`PC-117` ×4 in `/js/palette.js`, full
  export present). Fleet audit: 11 nodejs20 runtimes
  remain, no secret or config mismatches.

## Retest

QA Round 14, 2026-12-11 (pass 5:27–5:32 PM PST, 4 min,
sprint-triggered; the round first stalled ~17 min at
Google 2-Step Verification on the founder's phone
browser, which has no saved session, then moved to the
cloud browser): **2 pass, 1 mixed.**

- **PC-117 — PASS.** Navy photo named "Navy crew-neck
  t-shirt" (detected navy #112233); red photo named
  "Burgundy crew-neck t-shirt" (detected burgundy
  #221111). Neither said black.
- **PC-115 — PASS.** Both names agree with their detected
  colors and descriptions (navy/navy; burgundy/burgundy).
- **PC-116 — MIXED.** (a) PASS: a red tee uploaded while
  a navy tee exists fires no warning. (b) FAIL: the same
  navy photo twice fires no warning either, creating a
  silent duplicate (only a post-hoc toast). Regression
  against Round 13, where (b) warned; cause unproven from
  the pass — the Sprint 45 builder verifies it from code.
  PC-116 stays open carrying the (b) half; no new card,
  per the loop's failed-retest rule.
- 3 P2s parked: trip save silently fails for an
  unrecognized destination; AI renders failed on both
  dark test tees (wrong color, stopped retrying); the
  duplicate navy's stored name differed from the add
  dialog ("t-shirt" → "tee").
- Smoke passed; cleanup verified (72 pieces, 10 outfits,
  0 trips; Nov 25 wear intact; Olive joggers untouched).
  Full report:
  `~/workspace/goals/one-man-studio-operating-system/hidden_files/qa-rounds/2026-12-11-round14.md`.
