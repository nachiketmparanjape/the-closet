# Closet — shipped log

What went live. Momentum you can see.

## 2026-12-06 — December Doc Review backlog hygiene (F9)

- **Cards removed from `docs/BACKLOG.md` as closed** (the record lives here): PC-63, PC-64, PC-65, PC-66, PC-67, PC-68, PC-69, PC-70, PC-71, PC-72 (Sprints 31–32); PC-82, PC-83, PC-84, PC-85, PC-86, PC-87, PC-88 (Sprints 33–34); PC-90, PC-91 (Sprints 35–36); PC-93, PC-94, PC-95, PC-96, PC-97, PC-98, PC-100 (Sprint 37); PC-101, PC-102, PC-103, PC-104, PC-105, PC-106 (Sprint 38); PC-107, PC-108, PC-109, PC-110, PC-111 (Sprints 39–40). Each verified against its dedicated ship line in this file before removal. Kept: PC-89 (filed alternate), PC-92 (tested PASS, closes at a planning walk), PC-99 (filed), and the BUILT-but-phone-unverified cards (PC-34, PC-35, PC-36, NAMING-1, UX-15, UX-16). The header now carries the recurring hygiene rule.

## Sprint 29 (2026-11-04) — COMPLETE 2026-11-04

- **PC-60 (#130) — design + calibration.** Unified check module (`functions/cutout-check.js`: mask geometry + vision judge + semantic match). Calibration on 66 items: 66/66 (100%), 0 false-pass; two tuning fixes (sunglasses lens, clog sandal holes exempted). Report: `docs/sprints/sprint-29/PC-60-CALIBRATION-REPORT.md`. Caveat: vision judge (layer 2) not yet wired in the calibration script — mask layer only. Gate wiring (running the check on new cuts) is the follow-up.
- **PC-41 (#104) — follow-up chat on a shop check.** UX reworked 2026-11-05 (Option C bottom sheet): the check detail shows one compact row; tapping opens the sheet with the full thread, input, "Open in stylist chat →", per-message delete, and "Clear thread". Messages persist on the check doc (`followUps`, capped at 20); answers via `askStylist` with shopItem + trip context. Verified on the founder's phone 2026-11-06.
- **PC-56 (#126) — garment embeddings.** Embedding computed once from the clean render in `extractGarment` (multimodalembedding@001, 1408 floats), stored on the photo as `renderEmbedding` beside the phash. After the render lands, the client compares against existing items (cosine ≥ 0.85) and proposes "Looks like your X — same piece?" via toast. Never auto-merges; soft-fails to null (pHash-only matching continues).

## Sprint 28 (2026-11-04) — COMPLETE 2026-11-04

- **Full auto-FLUX on item-add** (Sprint 27 caveat). Pipeline extracted to `functions/standardize-pipeline.js` (FLUX → Delta-E/geometry gates with 3× retry → SAM cutout → upload → photo swap). `standardizeItem` callable and `autoStandardizeItem` trigger both call it; gates wired into the pipeline. 469/469 tests pass.
- **PC-58 review gate (#128).** Renders marked `pending_review` instead of `ready`; `approveStandardization` / `rejectStandardization` callables swap or discard. Item page shows side-by-side Original vs AI render with Approve / Try again / Keep original.
- **PC-59 (#129).** Part 1 (uniform scaling) was already live; Part 2 built: `extract.js` computes frameShare + sourceLongEdge, flags tooSmall (<25% share or <700px long edge); client stores `photoQuality` on the photo and shows a persistent warning on the item page (retail photos exempt). 469/469 tests pass.
- **Housekeeping at planning:** #127 (PC-57) closed — Qwen experiment verdict was FAIL (2026-10-28). Sprint 26 Cards 2, 3 killed (no record — proposed but never approved, content lost). PR #80 left open; PR #133 (Pooja, UX-16 audit docs) still open.

## Sprint 27 (2026-11-04) — COMPLETE 2026-11-04

- **#134 — centralize photo display rules.** One function decides which photo + rotation everywhere (`resolveDisplayPhoto` + `showDisplayPhoto`): wardrobe grid, outfit cards/detail, trips, packing, builder, shop thumb, today chip, parse matches, category heroes, item page, match picker. Two follow-up fixes: `resolveRenderUrl` disabled (was overwriting correct src), 7 more surfaces found in global audit.
- **#131 — maintenance track.** Error taxonomy, stuck-state sweeper, deploy secret check, data quality probes, correlation-ID surfacing, Bug #4 (`match_rejections` Firestore rule — was missing, client writes failed silently), Bug #5 (REST-format lint check). Sweeper + data-quality probe wired into the Monday heartbeat cron.
- **PC-58 completion.** `parse.js` LIST_PROMPT extracts taxonomy attributes at photo time (subtype/sleeve_length/neckline/collar/length/rise/cuff/closure/zip/hood); flows into the item `ai` map via `saveOutfitParse`. Delta-E (LAB, median foreground color) + geometry (coverage + aspect) gates in `standardize.js`. `isAlreadyClean` heuristic (transparency + white-border). `autoStandardizeItem` trigger tags already-clean items on create. Caveat: full auto-FLUX on create NOT wired — fixed in Sprint 28.
- **Folded in:** #132 (fit taxonomy research) closed, remaining work folded into PC-58.

## Sprint 25 (2026-10-28 → 2026-11-04)

- **PC-36 built.** Multi-garment flow: Gemini lists the garments → one SAM call per garment → cutout → normalized render → DRAFT item → user confirms or corrects → outfit composed of exactly the confirmed articles. `finishOutfitParse` callable saves outfits from drafts; draft review with match picker ("this is an existing item" / "not a garment"). Design validated by the founder 2026-10-28. Founder phone validation pending.
- **Deferred at the founder's call (2026-10-29):** the SAM engine swap for flat photos (Card 2 — the flat-photo path stays on BiRefNet for now) and PC-59 part 2 (the too-small warning — built in Sprint 28).
- Backfilled 2026-11-06 from the sprint plan and git log; no completion record existed.

## 2026-11-06 — Decision 6 backlog hygiene

- **PC-14 (shop compatibility check) — shipped.** First commit 2026-10-17. Scores wardrobe fit 0–10 with reasoning, flags near-duplicates among owned pieces, suggests 2–3 outfits from the real wardrobe (`functions/shopcheck.js`).
- **Cards removed from `docs/BACKLOG.md` as closed** (the record lives here): PC-13 remainder (photo-parse wear logging, Sprint 14), PC-14, AUTH-1 (Sprint 13), UX-13 (Sprint 18), PC-41, PC-56, PC-57 (failed, closed), PC-58, PC-59, PC-60.
- **PC-36 status corrected** in the backlog: built (Sprint 25), founder phone validation pending.

## Sprint 19 (2026-10-24 → )

- **Return divider, de-duplicated + refresh in place** —
  founder phone test 2026-10-25: "Continuing from
  Saturday" printed twice (every return after a gap
  re-measured from the same last message and stacked
  another divider). applyReturnDivider now refuses when
  a divider already trails the last real message, and
  thread loads collapse saved divider runs to their last
  row. The trailing divider also carries its own
  Start fresh action now (two-tap confirm, the sheet's
  pattern) — refresh context right there, no trip to
  the context sheet. Founder phone validation pending.
- **Ask doors start fresh** — founder decision 2026-10-24
  (phone-test buffer, refining UX-18 decision 6):
  contextual "Ask the stylist" entries (Today's Ask, a
  shop check's Ask, Build a look, Surprise me) bring a new
  subject, so they start a fresh general conversation;
  with history present, one warning sheet offers Start
  fresh / Keep chatting first. The Stylist tab remains
  the resume door, unchanged. Start fresh also clears
  any @ draft now. Founder phone validation pending.
- **PC-45: Explain-the-no → a proposed style rule** —
  shipped 2026-10-24 (Sprint 24): rejecting Today's pick
  via "Another" asks why first (chips, the pick's own
  pieces, or the user's words); the reason steers the
  regeneration for one turn, and durable-taste reasons
  earn a proposed style rule in the same sheet — saved
  as a preference fact only on the user's tap, through
  the one fact write path; dismissing leaves no trace.
  Situational reasons steer but never propose. Founder
  phone validation pending.
- **PC-38: Reference photos in stylist chat** — shipped
  2026-10-24 (Sprint 24): attach up to 4 inspiration
  photos to a message in the general chat (📷 door →
  upload/camera chooser, composer thumbnails, removable
  before send; photo-only messages send). They ride to
  the model as vision context on that turn under a brief
  section that names them inspiration, never inventory.
  Nothing is created from them; the image data is never
  saved (the thread keeps the count). Trip chats excluded
  on both sides of the wire. Founder phone validation
  pending. (Living-doc note for the PR #80 merge pass:
  the assembler has gained three inputs since the doc's
  snapshot — attachCtx (PC-52), steerCtx (PC-33),
  refImages (PC-38) — fold them in with the Context
  Standard.)
- **PC-54: Paste intake on phones** — shipped 2026-10-24
  (Sprint 24): a Paste a photo button on the capture
  screen and in the shop sheet; the tap tries the async
  clipboard read (Android Chrome, behind its permission
  prompt) and routes through PC-51's one routing; every
  failure speaks one honest line (iOS: save the photo
  and upload it). The Web Share Target split out as
  PC-55 — the app has no service worker, and that
  infrastructure deserves its own design pass. Founder
  phone validation pending (iPhone: the fallback tap;
  the Android read path needs an Android device).
- **PC-33: Trip steering in general chat** — shipped
  2026-10-24 (Sprint 24): the pin tense rule (location/
  weather proposals are present-tense only) plus the
  steering card — a future trip in general chat earns a
  Create-this-trip card; advice is never gated; a
  same-reply pin proposal for the trip's fact is
  suppressed server-side. Founder phone validation
  pending (incl. the card's education line).
- **PC-52: The stylist may propose an attachment** —
  shipped 2026-10-24 (Sprint 24): when a general
  conversation turns on the unattached pick, the model
  may propose attaching it (a card, a tap — decision 1
  intact); Dismiss silences proposals for the
  conversation, Start fresh re-arms. Founder phone
  validation pending.
- **PC-53: New-user empty states on every tab** — shipped
  2026-10-24 (Sprint 24): tier-0 intro cards on Outfits,
  Shop and Trips; a slim gap-naming banner (one shared
  gapCopyFor) on Wardrobe and Outfits below the pick
  threshold; Today's progress card speaks the same
  sentence; the stylist's empty chat gains its zero-
  pieces line; graduation is count-derived, nothing
  stored. Founder phone validation pending.

- **OBS-2: Error logging & handling overhaul** — shipped
  2026-10-24 (Sprint 20).
- **PC-39: Trip weather re-check** — shipped 2026-10-24
  (Sprint 20).
- **PC-40: Contextual shop checks** — shipped 2026-10-24
  (Sprint 20).
- **PC-43: Unnamed items heal themselves** — shipped
  2026-10-24 (Sprint 20).
- **UX-18: Stylist audit — one experience + architecture
  pass** — shipped 2026-10-24 (Sprint 23): one server
  assembler + manifest, attach-as-act, the context bar
  and sheet, saved threads, the 50-message window, the
  who-wins precedence block; followed the same day by the
  Context Standard (one shelf, three durations, one
  display, layered remove).
- **PC-37: Trip chat is a full stylist room** — shipped
  2026-10-21 (trip rooms; entry restored at the Sprint
  24 walk — the card had only a "built" note in the
  backlog and no line here).
- **UX-13: Visual redesign + design system** — shipped
  2026-10-23 (Sprint 18, the Warm Editorial waves).
- **OBS-3: AI consumption analytics** — shipped
  2026-10-23 (the ai_usage ledger and cost report;
  founder-validated the same day).
- **PC-32: Chat threads** — shipped 2026-10-24, absorbed
  into UX-18 wave 4 (one saved thread per context).

- **PC-51 — Paste a photo from the clipboard** (2026-10-24):
  a document-level paste handler snapshots image files off
  the clipboard and routes by what owns the screen — shop
  sheet open → the check via the cropper; Add pieces open
  → the ordinary capture ingest; nothing open → a small
  chooser (Add to wardrobe / Check against wardrobe). Text
  pastes are never hijacked (clipboard text + a text field
  = the field keeps it), and a paste never stacks over an
  unrelated open flow. Copy on both surfaces + the guide
  now advise screenshot / copy-and-paste for online finds.
- **Link intake REMOVED + PARKED** (2026-10-24, founder
  call): PC-44's Add-pieces link route and PC-50's
  shop-check link route are out of the product. Plain
  fetching only works for Open-Graph-friendly stores —
  Uniqlo yes; Amazon (script shell, no photo tags),
  Patagonia (bot page), REI (503) no — and a door that
  fails most of the time is worse than none. The
  `fetchLinkItem` function stays deployed but
  unreferenced; retail-label rendering stays for pieces
  saved during its life. Revisit only with a fetch
  approach measured 90%+ across a representative store
  panel. Both cards carry the full note.
- **PC-50 — Link intake for shop check** (2026-10-24,
  founder pull minutes after filing): the shop-check sheet
  gains the same paste-a-link route as Add pieces —
  `fetchLinkItem` pulls the retail photo to Storage and the
  check runs on it directly (no upload, no crop; a clean
  product shot needs neither). The trip/question snapshot
  was refactored into one helper both entries share, so a
  link check carries PC-40 context identically; retry
  re-runs the analysis on the stored photo without
  re-snapshotting. Photo/screenshot remains the fallback
  route, untouched. Sheet ordering matches Add pieces —
  photos first, link last under its "…or" label (founder
  catch, same day). Same-day fix in `fetchLinkItem`: the
  abort timer now covers the body read, not just the
  headers — some retail CDNs tarpit datacenter IPs by
  trickling the body, which had left a founder test
  spinning ~1 min; worst case is now the 12s page + 15s
  photo budget, hard-capped by the function's 60s.
  Founder's retry still froze — the ledger told the real
  story: the server answered LINK_NO_IMAGE in ~3s every
  time, but both link handlers opened their catch with a
  call to a nonexistent `logError()` (the helper is
  `reportError(where, err)`); the throw ate the toast and
  the button reset. Fixed (toast first, log second),
  guarded by test, scar recorded in OPERATIONS.md rule 8.
- **PC-44 — Non-photo catalogue intake** (Sprint 22,
  2026-10-24): paste a product link on the Add pieces screen
  → new callable `fetchLinkItem` fetches the page server-
  side, extracts the retail photo + title (Open Graph /
  JSON-LD), stores the photo, and hands it to the ordinary
  add flow as a file (describe + form unchanged). The saved
  cover carries `source: "retail"` on the photo entry —
  grid shows "· Retail photo", the piece page explains it
  and how to replace it; swapping in your own photo at save
  time means no label (binding is by file identity). Live
  smoke on the probe account: Uniqlo full success;
  Patagonia serves bots a routing page (LINK_NO_IMAGE) and
  REI 503s (LINK_UNREACHABLE) — both fail with the catalog's
  friendly copy, per the card's no-scraping-past-blocks
  scope. Guide updated to four ways in.
- **PC-47 — Forgotten-pieces utilization view** (Sprint 22,
  2026-10-24): the wardrobe gains a Sort control — Browse
  (the category wall, untouched) / Most worn / Least worn /
  Never worn, from one aggregate wear_events query (cached
  60s). Cards in wear modes carry a wear badge ("Worn 12× ·
  last Oct 3" / "Never worn"), and never-worn pieces get
  "Build a look around this" — opens the stylist with the
  piece attached as a structured reference and the request
  seeded in the composer.
- **PC-46 — Candidate-piece outfit previews** (Sprint 22,
  2026-10-24): honest scope note — the check already
  generated outfit suggestions (owned pieces only) and
  rendered them as anonymous thumbnails under "It would
  work with". The actual gap was the candidate's absence.
  The section is now "See it in an outfit": the candidate's
  own photo leads each preview (brass ring, captioned with
  its name), owned pieces follow as captioned figures with
  their real names. Applies retroactively to saved checks
  (one shared renderer). Deviation from the card's letter:
  previews reuse the check's outfit cards, not Today's
  composer card — the acceptance's substance (concrete
  previews, candidate visible, real pieces named) is met
  without rebuilding the composer for a second surface.
- **PC-42 — Crop the shop-check photo** (Sprint 21, 2026-10-24):
  picking a check photo now pauses at a crop step (fixed square
  frame, drag to pan, zoom slider + wheel, canvas render capped
  at 1600px JPEG); the cropped photo is what uploads, gets
  judged, and is saved as the subject of record. "Use full
  photo" reproduces the old flow exactly; cancelling abandons
  the check (and disarms the trip tag, like the sheet's Cancel).
- **OBS-4 — Data-model drift spot-check** (Sprint 21,
  2026-10-24): scripts/quality-report.js gains a DATA DRIFT
  census — every live item/trip/check vs DATA_MODEL v2 +
  NAMING-1, drift counted by kind with example ids, read-only.
  First run told the truth in both directions: it caught a bug
  in the report itself (the --uid flag fell back to "--days",
  so per-user sections had been reading an empty account and
  printing false all-cleans — fixed), and two real findings:
  8 v1-remnant items with no colors array (legal under the
  lazy-migration design; normalization offered as a follow-up)
  and one old dismissed check with no item name (benign; the
  list falls back to its note). Acceptance verified against a
  deliberately corrupted throwaway doc (flagged on 6 kinds,
  then deleted).
  Follow-up (founder-approved, same day): the 8 v1-remnant
  items were normalized — `scripts/normalize-v1-colors.js`
  built their `colors` arrays with the app's own
  buildColorsFromAI + palette module; the census now reports
  only the one benign historical check.
- **UX-17 — Manual theme choice** (Sprint 21, 2026-10-24):
  Account → Appearance: System / Light / Dark, stored per
  device. A head resolver stamps data-theme before first paint
  and the dark tokens now key off it (so manual Light beats a
  dark phone and vice versa); System still follows the phone
  live. Side fix: pc8-helpers' script extraction now takes the
  last inline script (the head resolver made it a second one).
- **UX-15: Sheets & popups feel native** — built 2026-10-24.
  One sheet system for all 17 overlays: JS manages state only
  (.is-open / .is-closing + an overlay stack), CSS owns the
  motion — backdrop fades, centered dialogs rise-and-settle,
  bottom sheets travel full height, the stylist docks up on
  phone / slides from the right on desktop; exit animations
  (nothing vanishes instantly); Esc closes the topmost sheet;
  swipe-down from a sheet's head dismisses bottom sheets
  (drag follows the finger, flick/90px threshold, snap-back
  otherwise); no focus theft on open; reduced-motion is a
  120ms crossfade. DESIGN.md §5 updated to describe the
  system as built. Backdrop-tap parity had shipped in the
  2026-10-23 fix buffer. Verification: suite 257/257, live
  browser smoke (guest) — capture modal + stylist chat open
  and close cleanly via backdrop, Esc, and close controls,
  no scroll-lock after close. Motion *feel* itself awaits
  founder phone validation (the card's acceptance gate).

- **PC-31: Trips Phase 3 — trip-tagged shop items + unified
  trip view** — built 2026-10-24. A saved shop check gains a
  Trip field in its detail view (tag/untag, saves on change);
  checks saved from inside a trip conversation are tagged at
  birth; Shop list cards name their trip; the trip page gains
  a "Shopping for this trip" section (tagged checks with fit
  score + status, tap through to the full check) rendered
  alongside packing and outfits — the unified view. The
  generic Shop list is unchanged. Verification: suite
  257/257, live markers confirmed; the tagged round-trip
  itself needs the founder's account data (his test trip +
  saved checks), so founder phone validation is the gate.

- **NAMING-1: Short-name standard at the data level** —
  built 2026-10-24. One rule everywhere (shared
  `functions/shortname.js` + a client mirror): a shortName
  is a noun phrase of at most 5 words — no commas, clauses,
  articles, or "with/featuring" tails. describeItem now
  mints `shortName` (model-proposed, server-capped, derived
  from the name when missing); shopCheck enforces the cap
  on its item name; every creation path stores it (single
  upload, bulk, shop→wardrobe, and outfit saves — stylist
  look names, composer, photo-parse); name edits recompute
  it. Cards and detail headers read shortName first; full
  prose stays in detail bodies. One-time backfill applied
  to the founder's library: 72 docs (69 items, 3 outfits,
  1 shop check), verified 0 remaining. Suite 259/259
  (new parse cases), both callables redeployed, client
  live. Founder phone spot-check is the final gate.

- **PC-35: Beginner guide — ways to add clothes** — built
  2026-10-24. A "Ways to add your clothes" dialog with the
  three paths (one piece at a time · a whole pile at once ·
  from Google Photos, stated honestly as save-then-add),
  each with its action onto the single capture door.
  Reachable in one tap from the Today zero card, the
  wardrobe empty state, and the capture screen itself.
  Verified end-to-end in a live guest session: guide opens
  from both entry points, all three paths render, and a
  path action closes the guide into the capture screen.

## Sprint 18 (2026-10-21 → )

- **DESIGN-HOME-1 — Today, the stylist-first home (experimental).**
  Toggle-gated from the account overlay ("Preview the new Today
  home," default off; the regular home is untouched while off).
  When on: cold-open lands on Today — serif greeting + weather
  chip, today's outfit proposal from the real composer machinery
  (one generation a day, cached; *Wear this* saves + logs the
  wear, *Another* cycles alternates, *Ask the stylist* is the
  only chat touch), then the day's thread (rate-yesterday card,
  trip countdown, shop-list door, unworn pieces) with an Explore
  floor. Graded empty states for new users (dominant upload CTA
  + a labeled sample at zero pieces; honest progress below the
  compose threshold). A "Closet" wordmark in the topline is the
  home affordance; the tab bar is unchanged. Design:
  `docs/proposals/TODAY-HOME-PROPOSAL.md` v0.2, DESIGN.md §4.10.
  Founder phone validation is the verdict that counts.
  Fix buffer 4 (his first real use): the wordmark failed as the
  way back, so Today now leads the stylist sheet — the ✦ Stylist
  pill is the persistent door home (his steer). Pick notes are
  cleaned of raw markdown and cut at sentence boundaries (his
  screenshot showed formatting junk mid-chop).
  Fix buffer 5 (manual testing): Today state moved server-side
  (settings/app toggle + today_picks/{day}) — one Today across
  devices, first device composes, others adopt; worn derives
  from live wear_events (his phantom-worn bug); trips became a
  full page instead of a stacked overlay; the stylist docks
  (bottom sheet on phone, right panel on desktop); motion
  basics landed per DESIGN.md §5 (view transitions, overlay
  entrances, press states, reduced-motion honored). Firestore
  rules gained the two new owner-only collections (deployed).
  Fix buffer 6 (founder screenshot review): the trip Save outfit
  error was root-caused — trip suggestions carry no confidence
  value and saveChatOutfit wrote it as undefined, which
  Firestore rejects outright (chat saves always had one, so
  only trips broke); the write now nulls it, and save failures
  report into the client-error pipeline. Trip page
  modernization: option label + reasoning moved inside the
  outfit card, the card-in-card photo tray removed, card action
  full-width, captions tokenized + 2-line clamped; quiet text
  back button, emoji removed from meta/weather/actions, weather
  as a chip, pack list as one grouped card with dividers.
  Also same day: Google sign-in's chained popup (blocked by
  browsers) replaced with a redirect fallback that completes
  on return, migration offer included.
  Correction (founder regression report, same day): the
  redirect return raced the anonymous-first sign-in — the
  listener fired with no user and signed him back out to
  guest before the redirect result landed, so Google login
  appeared twice and never stuck. The anonymous fallback now
  waits for the redirect to settle, and the known-account
  path no longer redirects at all: the account sheet explains
  and his next tap runs the sign-in popup with fresh user
  activation (continueToExistingAccount). Redirect remains
  only for the strict popup-blocked case.
  Pack check-off (founder-approved add-on): tap a pack row to
  check it off — state on the trip doc (packing.packedIds),
  progress bar + "N of M packed", optimistic with revert on
  failure; a re-plan resets the checks with the plan.
  Graduation (founder, same day): Today is the default home —
  no stored choice means the app opens on Today; an explicit
  off is honored on every device, and the Account toggle is
  now an opt-out labeled "Today home." DESIGN.md §4.10
  records the promotion.
  Trip chat wardrobe scope (founder ask, same day): the chat
  could only discuss the current packing plan — the plumbing
  always allowed the whole wardrobe (handle mapping + client
  validation run against all items) but the prompt never said
  so. Trip mode now lists the unpacked pieces as "REST OF THE
  WARDROBE" beside the plan and explicitly allows adding any
  piece by name; chat edits preserve check-offs for pieces
  that stay in the plan. (Hosting CI broke that afternoon —
  Google-side IAM 403 — so these shipped via the manual REST
  deploy recorded in AGENTS.md.)
- **Fix buffers (founder testing, 2026-10-21).** Buffer 1:
  Stylist became a filled accent pill + the bar gained its
  shadow (text-only read as hidden); the identity preview was
  rebuilt faithful (real view structure, sample content) with
  light/dark × identity toggles after the founder caught the
  first version being an impression, not a preview. Buffer 2
  (from prod screenshots): hero CTAs unified (one primary,
  three identical secondaries, no lone emoji, no mid-label
  wraps); the global hint color returned to muted — accent-dark
  had leaked onto informational text everywhere (D7); interior
  titles dropped to the Title token (27px); outfit tiles got a
  collage stage + 2-line names + "Stylist pick" in words; shop
  cards clamp their description-title to 2 lines and verdict to
  3 in ink; the desktop tab cluster caps at 780px centered; HTML
  now serves no-cache so founder testing always sees the latest
  build. PC-34 (garment extraction research) filed the same day.
  Buffer 3 (phone screenshots, dark mode): the hero now collapses
  on non-wardrobe views so content starts at the top; a
  specificity slip that kept outfit names on one truncated line
  was fixed (the clamp now wins); Stylist gained sparkle — a ✦
  glyph, an accent gradient, and a soft glow — per the founder's
  "more sparkly" note.
- **DESIGN-SYSTEM-1 — `docs/DESIGN.md` v1.** The living design
  spec: principles, tokens (color roles, type scale, 4pt spacing,
  radius scale), the component kit, motion rules, accessibility
  floors, and twelve numbered decisions with why + alternatives.
  Drafted from a full inventory, then three recorded critique
  rounds (log in the sprint folder) — the rounds caught a live
  contrast bug in a token pair, a floating-button/tab-bar
  collision, and a serif size floor. Founder approved the
  direction 2026-10-21; identity recorded as tokenized and
  explicitly changeable (D1 note).
- **DESIGN-GRID-1 — shell + grid on the system.** Bottom tab bar
  (Wardrobe / Outfits / Shop list / Trips + Stylist as the accent
  action tab opening chat); both floating buttons retired —
  feedback now lives in the account overlay. Token pass: radius
  scale applied (cards 14, sheets 20, buttons 8), filter chips
  per the one-chip spec, outfit/trip cards flat on `--paper`,
  item photos rounded, detail photo shows the full garment
  (contain on paper-soft), the stray hardcoded `#e58db1` fossil
  removed. Native-feel basics: web manifest + generated icons,
  per-scheme theme-color, iOS standalone metas, tap-highlight off,
  overscroll contained, 16px form text (no iOS auto-zoom).
  Alternate-identity experiment at `/preview.html`: the grid
  under "Gallery" tokens (cool neutral, ink-blue, all-grotesque)
  vs the current "Lookbook", one toggle, same components.
  Verification: 217/217 tests, inline script syntax-checked,
  live client probed after deploy. **Identity verdict
  (founder, 2026-10-21): Gallery wins on look, Lookbook's serif
  wins on type — adopted identity is the merge** (Gallery
  palette + serif moments; D1 rewritten with the story, §2.1
  retokenized, app + manifest + icons swapped the same day —
  one token swap, as the D1 changeability note predicted).
  Founder also recorded the standing goal behind the native
  feel work: this system is the future native app's blueprint
  (DESIGN.md, Native feel). Still awaiting phone validation
  (tab bar feel, standalone launch, new palette in situ).

## Sprint 13 (2026-10-18 → )
- **AUTH-1: Privacy-friendlier sign-in** — shipped 2026-10-18, in founder
  phone validation. Anonymous-first auth (app always has a user), upgrade
  via Google or email link with one-account-per-email linking, persistent
  guest banner, account sheet (connected accounts, Your vibe, privacy
  note), upgrade nudge after first item.
- **Style-tag personalization** — shipped 2026-10-18, in founder phone
  validation. Vibe as a chat handle ("dress me streetwear tonight") with
  a curated synonym map + miss log; learned `vibeProfile`
  (wears/ratings/saves → tag-level EMA with decay, confidence-gated at
  0.3) as a soft prior in the stylist. Living spec: `docs/PERSONALIZATION.md`.
- **PC-13 (photo half): photo → outfit matching ("Match a photo")** —
  shipped earlier; became functional 2026-10-17 with the storageBucket
  fix. AI identifies articles in an outfit photo, user confirms each from
  a shortlist, saves the outfit (source: "photo"). **Wear-logging half
  NOT shipped** — re-filed as its own cut (Sprint 14).

## Sprint 17 (2026-10-19 → )

- **CONTEXT-1: Context pins** — shipped 2026-10-19 (commit 53170f9),
  in founder phone validation. Persistent-but-adaptable current facts
  the stylist remembers across chats: location, weather, key
  preferences (runs cold, formality bias, color loves/avoids, packing
  style, "never suggest", activity kit). Propose-never-append: the
  model surfaces at most one `pinProposal` per turn (JSON contract in
  normal chat, `pinContext` tool in trip chat); the client always
  confirms via an inline Save/Dismiss card before anything is written.
  One active pin per kind (new global pin replaces same-kind globals);
  expiry dates ignored by the server past `validUntil`. Priority:
  conversation-stated weather > pin > measured WX-1 weather. UI:
  📍 chip in the chat header for the active location pin, "Current
  context" list with Remove in the account overlay, quiet listener
  keeps both fresh. Server-side pin read is best-effort (logged to
  OBS-1 on failure). Tests: `tests/context-pins.test.js` (9) +
  `tests/context-pins-client.test.js` (5).
  Fix buffer 2026-10-19 (commit 3cdfbe6): pins can be *retracted*.
  Proposals carry action save|remove; the prompt teaches the model to
  propose "remove" with the pin's kind+label when the user says a
  fact no longer holds (cancelled plans, back early). Client shows a
  "Forget 'X'?" confirm naming the actual stored target; trip-scoped
  pins are never touched by chat proposals.
  Fix buffer 2026-10-19 (commit 0fa93ba): trip-mode tool handling.
  `extractToolCalls` returns ALL calls (a pinContext call could steal
  the turn from updateTripPacking, degrading to an empty "Hmm" reply).
  Both tools are now processed per turn; a rejected packing call is
  logged (trip_tool_args_rejected) and re-asked once with a handle
  hint; trip mode never returns an empty reply. Client warms the ID
  token before askStylist calls against an intermittent NOT_SIGNED_IN.
  Fix buffer 2 2026-10-19 (commit b0945e5): model date grounding. The
  saved NYC pin carried validUntil "2024-06-21" — the model resolved
  "next week" with no knowledge of today and hallucinated the year;
  born-expired pins vanish from CURRENT CONTEXT, so removal could
  never be proposed. Client now sends its local date; the prompt
  states TODAY explicitly; expiry filters by the client date; a past
  validUntil is dropped at sanitize; expired pins are marked in the
  account list. The stored pin was repaired to 2026-10-26.
  Fix buffer 3 2026-10-19 (commit df0ccdb): context scoping +
  threads-lite + auth self-heal. Global location/weather pins no
  longer enter trip conversations (server injects preference +
  trip-scoped pins only; the pin chip hides in trip mode). Chat
  keeps one message list per context (general / per-trip) and
  resumes them — the trip anchor posts only on a brand-new thread.
  Trip-mode output cap raised to 4000 (truncated packing rewrites).
  friendlyError now strips the functions/ prefix (NOT_SIGNED_IN had
  surfaced as a generic error); askStylist retries once after a
  forced token refresh on unauthenticated. Full persisted threads
  are scoped as PC-32 (proposal in docs/proposals/).

## Sprint 15 (2026-10-19 → )
- **PC-29 Phase 1: Trips — trip objects + packing list** — Trips tab;
  trip CRUD (name, destination with geocoding, dates, notes); new
  `planPacking` callable (one AI call: ranked articles with reasons +
  2–3 outfits from packed articles, vibe profile as bias); per-leg
  Open-Meteo forecast with honest beyond-window banner; packing saved as
  a snapshot on the trip doc; outfits saveable via the chat's card
  component. `tripId` field added to shopChecks rules (Phase 3 UI).
  Needs founder phone test.

## Sprint 14 (2026-10-18)
- **Outfit composer ("Dress me today")** — hero button; occasion chips;
  one-tap `askStylist` orchestration with WX-1 weather; main pick + up to
  2 alternates; same saveable card as chat. Needs founder phone test.
- **PC-13 remainder: photo-parse wear logging** — "Save + log worn
  today" in the photo-parse confirmation; same wear_event shape as the
  outfit view + vibe signal. Needs founder phone test.
- **"What should I wear?" cluster** — Outfits tab: Dress me today
  (composer), Rewear something (weighted-random, recency decay),
  Surprise me (chat, exploration-leaning prompt, auto-sent). Icon-only
  dice retired per founder design call — intent labeled before the tap.
  Needs founder phone test.

## Sprint 12 (2026-10-17 → )
- **PC-28: Saved shop checks ("Shop list")** — shipped 2026-10-17/18.
  Save button in the shop-check result; Shop list tab with score badges
  and status chips; detail view with note/link/SKU + considering/bought/
  dismissed + delete; one-tap "Add it to your wardrobe" (no empty form, no
  second AI run) from both the result and saved checks. Founder-tested.
- **PC-19: Perceptual-hash photo dedup** — shipped 2026-10-18. 63-bit
  pHash computed at photo selection, stored on photo entries, Hamming
  distance ≤ 5 warns ("this looks like one already on 'X' — upload
  anyway?") on single + bulk upload; all 14 existing photos backfilled.

## Sprint 1 (2026-09-30 → 2026-10-14)

- **PC-1: Delete a wardrobe piece** — shipped 2026-09-30 (PR #1).
  Founder-tested on phone 2026-10-06. Done.
- **PC-2: Edit a piece's tags/category** — shipped 2026-09-30 (PR #1).
  Founder-tested on phone 2026-10-06. Done.
- **PC-3: Auto-suggest tags at upload** — shipped 2026-09-30 (PR #1).
  Founder-tested on phone 2026-10-06. Done. (Category accuracy mediocre —
  known on-device limit; real fix is the API caption, needs Blaze call.)
- **PC-4: Multiple photos per item (up to 4)** — shipped 2026-10-05 (direct
  to main). Founder-tested on phone 2026-10-06. Done.
- **PC-5: Add/delete individual photos + choose cover** — shipped 2026-10-05
  (direct to main). Founder-tested on phone 2026-10-06. Done.
- **Color suggest: most-frequent color** — shipped 2026-10-05 (direct to
  main). Founder-tested on phone 2026-10-06. Done.

## Sprint 2 (2026-10-11 → 2026-10-28)

- **PC-6: Backend proxy (`describeItem`)** — deployed 2026-10-14 (direct
  Cloud Functions API; CLI transport broken in this VM). Verified
  end-to-end: auth gate, live Vertex AI call, HTTP 200 in ~4s. Blaze
  confirmed on.
- **PC-7: AI description + name suggestion at upload** — shipped
  2026-10-14 via CI (`a8998ad`). Founder phone-tested same day: AI worked,
  two UI bugs found (dark-mode invisible text, stale on-device hint) —
  both fixed and redeployed (`a37d410`, `7603467`).

## Sprint 3 (2026-10-29 → 2026-11-11) — started early 2026-10-14

- **PC-9: Bulk upload** — shipped 2026-10-14 via CI (`bb4a8ca`).
  Awaiting founder phone test.
- **PC-10: Chat stylist** — shipped 2026-10-14: new `askStylist` callable
  (us-central1, manual REST deploy) + chat UI via CI (`4c3b446`).
  Awaiting founder phone test.

## Sprint 4 (2026-11-12 → 2026-11-25) — approved and started early 2026-10-15

- **PC-8: Editable item data model v2** — shipped 2026-10-15 via CI.
  `colors[]` palette (name/hex/source/primary, max 3), top-level editable
  description/pattern/fit/fabric/formality/warmth/brand, AI brand
  inference, palette editor in upload + detail views, lazy migration.
  `describeItem` redeployed with the brand prompt.
- **PC-11: Standardized error handling** — shipped 2026-10-15.
  `functions/errors.js` catalog (11 keys, 4 categories), correlation IDs
  on all server logs, `friendlyError(err)` client choke point (13 call
  sites), window-level error handlers with client error IDs,
  `reportError()` as the Sentry hook (Sentry itself explicitly deferred —
  needs an account/DSN). 25 committed tests. Both functions redeployed.
- **PC-12: Outfit object + end-to-end loop** — shipped 2026-10-15.
  `askStylist` returns structured outfits (server-side name→ID
  validation); new `reflectOutfit` callable (idempotent); style-profile
  grounding in recommendations; Outfits tab + history; chat outfit card
  with Save; one-tap wear logging; 0–10 ratings + app reflection with
  user-confirmed style preferences; manual outfit builder; per-article
  wear stats. Firestore rules for the four new collections deployed.
  Awaiting founder phone test of the full loop.
- **Sprint 15 fix buffer + OBS-1** — shipped 2026-10-19 (commit 20b2294).
  **Root cause of the "Something went wrong" packing failure:** the model
  name `gemini-3.8-flash` does not resolve in Vertex AI us-central1
  (404 "Publisher model not found" on every call) — ALL AI functions
  were down, not just planPacking. Verified by direct probes:
  `gemini-2.5-flash` / `gemini-2.5-flash-lite` / `gemini-2.5-pro` return
  200; every 3.x name tried returns 404. `MODEL_VERSION` reverted to
  `gemini-2.5-flash`; all 7 functions redeployed. The earlier
  cold-start theory was wrong — the 300s timeout + one client retry
  stay as harmless hardening. **OBS-1 metrics:** every callable now
  emits a structured success log (`<fn> succeeded` + durationMs) to
  pair with the existing failure logs; `reportError()` persists client
  errors to `users/{uid}/client_errors` (owner-create-only rules) so
  failures are detectable without a user report; local
  `metrics.js` (gitignored) reports per-function success rates,
  recent server failures (key + correlationId), and client errors.
  **UX:** creating a trip now opens its detail (Plan packing as the
  next step, ✕ to dismiss); trips render as full-width cards
  (.trip-card) instead of bare tiles.
- **Sprint 16 TRIPCHAT-1: trip chat mode (PC-29 Phase 2)** — shipped
  2026-10-19 (commit bef4965). Packing iteration is conversational:
  the trip detail CTA "💬 Talk to me for changes" opens the chat
  scoped to the trip; the model receives the trip + current packing as
  handles and may call the `updateTripPacking` tool to rewrite the
  plan — the client validates every id against the wardrobe (drops
  unknowns/dupes, filters <2-piece outfits) and writes
  `trips/{tripId}.packing`, confirming with the model's whatChanged
  line. First-gen `Plan packing` stays a button; the blind Re-plan
  button is gone. First instance of the stylist-as-agent pattern
  (model proposes, client disposes). 12 new tests; full suite green.
  `askStylist` redeployed. Design: docs/sprints/sprint-16/.
  Awaiting founder phone validation (open trip chat → ask for a change
  → packing updates).
- **AI model migration: gemini-2.5-flash → gemini-3.5-flash** —
  shipped 2026-10-20 (commit 950e6ed). Google retired the whole 2.5
  family on Vertex AI on 2026-10-20, leaving no fallback in the old
  config. All seven AI functions (describeItem, askStylist,
  reflectOutfit, critiqueOutfit, parseOutfitPhoto, shopCheck,
  planPacking) re-pointed in code (`MODEL_VERSION`) and in deployed
  env (`GEMINI_MODEL=gemini-3.5-flash`, `VERTEX_LOCATION=global`);
  deploy-create.js / deploy-askstylist.js env defaults fixed to
  match so future functions don't regress. Root cause of the
  Oct 19 3.x outage pinned down: those scripts had pinned
  `VERTEX_LOCATION=us-central1` on every function, and 3.x models
  only serve from the global endpoint. Model chosen by live probe
  with the app's exact request shapes (thinkingBudget 512/1024,
  vision + JSON mode), never the lifecycle page alone: 3.5-flash
  passed everything in ~3s; 3.8-flash was flaky on these shapes
  (timeouts on the 512-budget text and vision+JSON calls, a 429 on
  recheck); both lite models passed every shape (and faster) but
  are a capability tier down — reasoning quality wins at this
  app's ~$0–1/month burn. (Correction, same night: an early
  partial probe capture misstated the lite models as rejecting
  these requests; the full matrix plus a confirmation recheck
  show they pass. The choice is unchanged; the reasons are as
  written here.)
  Verification: 217/217 tests, stylist benchmark 6/6 scenarios
  clean (results: tests/benchmark/results/gemini-3.5-flash-migration.json),
  all seven functions ACTIVE with the new env, callable boundary
  checks return the proper sign-in error. Awaiting founder phone
  validation (describe a photo / ask the stylist).

- **Bulk dupe UX rework (founder report, 2026-10-21):** the PC-19 duplicate warning was a binary native confirm — add the dupe too, or cancel and reselect everything. Now an in-sheet decision bar names the match(es) with three paths: "Skip it & add the rest" (flagged jobs become Skipped — "Already in your wardrobe as X", the rest start immediately), "Add it anyway", "Cancel" (selection untouched). Handles multiple dupes at once; if every photo is a dupe, skipping explains there is nothing left to add.

- **Trip chat "came back empty" — root cause + fix (founder report, 2026-10-21):** the model answered with an updateTripPacking call and no prose; the server-side handle translator (handleIndex) accepted ONLY the exact bare "[iN]" form, so when the model attached names/prose (as the prompt itself models), every article failed mapping → plan = zero pieces → retry failed identically → the fallback claimed the reply was "empty" (it was not; logs: trip_tool_args_rejected ×7 since Oct 19, near-deterministic once the wardrobe hit 69 pieces). Fixes in functions/stylist.js: handleIndex is tolerant (bracketed handle anywhere, bare iN fallback), article entries may be bare strings / handle|id|item keys / exact names; rejection logs now include a raw-args sample and retry rejections are logged too; the fallback copy distinguishes "plan could not be applied" from a genuinely empty reply; trip maxOutputTokens 4000→7000 (thinking draws from the same pool); REST OF THE WARDROBE cap 40→200 so the whole wardrobe is genuinely in scope; the trip prompt now shows one canonical article example. The strictness test in tripchat.test.js was updated to the new contract with the reason recorded.

- **Trip chat room discipline + reply hygiene (founder experimenting session, 2026-10-21):** (1) Today's Pick strip no longer renders inside a trip conversation — trip chat is a dedicated room; the strip returns when trip mode exits. (2) Trip-mode replies are unwrapped server-side when the model answers in the non-trip JSON envelope ({"reply": ..., "outfit": null}) — the raw JSON no longer reaches the chat bubble (unwrapJsonReply, unit-tested). The capability gap from the same session — outfit suggestions in trip chat that can be added to the trip + Outfits with a trip tag — is filed as a new backlog card (PC-37).

- **Trip chat outfit suggestions (founder pull, 2026-10-21):** trip mode gains a suggestTripOutfits tool — asking for outfit ideas returns up to 4 saveable outfit cards built only from the packed pieces, without touching the plan. Per-thread suggestion memory rides in the trip payload so repeat asks produce new combinations. Saving a card writes the outfit with source "trip" + the trip tag (cross-source dedup links a general-stylist twin and tags it instead of duplicating); the trip page gains a "Saved for this trip" section and the Outfits list shows the trip name. Plan-page outfit cards now also save trip-tagged. 223 tests green; founder validation pending.
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Primary-CTAs-everywhere: Today gains a permanent two-button row (＋ Add pieces / Shop check) under the date in every state; Shop list header gains a gold ＋ Shop check button (the view had no way to start a check); trips — "Shopping for this trip" now renders on every trip page (empty state included) with a ＋ Shop check for this trip button that pre-tags the saved check (pendingShopTripId → writeShopCheckDoc). Pick-an-outfit deliberately NOT added to Today (the pick card IS that action, with refinement options) — founder delegated the call. |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Shop checks AUTO-SAVE: a finished check writes itself to the shop list (status Considering, trip tag honored); Done just closes; the result shows "Saved to your shop list ✓ — delete it there anytime."; the manual Save button survives ONLY as the fallback when the auto-save write fails. "Nothing was saved" copy removed from the fresh-check flow. Trip page: "Shopping for this trip" moved up — it now renders before Outfits/Saved-for-this-trip (inserts before those headings), wrapped in .trip-shop with tightened spacing (heading margin-top 0, hint line-height 1.5, consistent 12px rhythm). |
| 2026-10-24 | Fix buffer (card 5, founder bug report) | Trip-tag bug: picking a photo source closed the check sheet through closeShopCheckSheet, which cleared the armed trip context before the check even ran — trip-started checks saved untagged. Photo-source closes now dismiss the sheet directly; handleShopCheckFile snapshots pendingShopTripId into the check state (single source of truth) and disarms; all three save paths read the state. Data repair: the founder's graphic-tee check (hE7hraSjW8oZDKOtaL1Z) PATCHed with tripId of his Hong Kong trip. |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Compact top, modeled on popular-app chrome (Instagram/Spotify/Google one-row mastheads; Nike's chrome-gets-out-of-the-way): on phones the topline is ONE row again (it had become a stacked column) — wordmark left, account right; the "Signed in as…" line is gone from the chrome (it lives in the Account sheet); the Account button becomes a circular initial avatar when signed in (identity IS the button; guests keep the Connect account pill). Hero: headline drops from ~64px display to a 27–34px one-liner, the onboarding paragraph is hidden on phones, padding and the CTA grid tighten. Net: roughly 250px of top real estate returned to content on a phone. Desktop keeps the editorial hero. |
| 2026-10-24 | Fix buffer (card 5, founder bug report) | Today→stylist context loss: the Today pick was rendered at the top of the stylist chat but never included in the askStylist payload, so questions about it were answered generically. Fix: the client sends `todayPick` (itemIds + look name + reasoning, same source the strip renders) and seeds previousPick from it; the server sanitizes it (`sanitizeTodayPick`), adds a TODAY'S PICK prompt block (deictic references resolve to it), and uses it as the iteration base when the chat has no pick of its own. askStylist redeployed; suite 265/265 (+6). The class is audited under UX-16. |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Outfit names: the NAMING-1 fallback named outfits after their first piece. New rule (`outfitComboName`): a named look keeps its name; otherwise the outfit is named by its anchor pair ("Grey sweater + Cream corduroy", two words per piece). All three save paths (stylist look, builder, photo) use it; outfitDisplayName no longer appends "+ N more". The 3 existing outfits were re-named by a one-off repair (dry-run shown, then applied). Hero: the missing space in "Your wardrobe, laid out." restored (the hidden <br> had eaten it), and the three CTAs become ONE row on phones (Add keeps the ivory primary fill, + glyph removed in the row) — the founder's question, shipped as the recommendation; one media-query flip reverts it. |
| 2026-10-24 | Fix buffer (card 5, founder idea) | The one-person pitch for feedback: the Account overlay's bare "Send feedback" button becomes a headed Feedback section with the pitch ("One person builds Closet. Feedback is how it learns — if something could be better, say it here. Every note gets read; plenty get built."), and the feedback form's intro carries the same invitation. The entry already lived in Account (Sprint 18) — what was missing was the reason to use it. |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Redundancy sweep: every window now dismisses ONE way — the ×, the backdrop, swipe, Esc. Removed 11 duplicate dismiss-only buttons: capture Cancel, bulk "Close" (it and the × both called minimizeBulk — identical), feedback Cancel, and the Cancel buttons in the piece form, item edit, trip form, outfit builder and photo-parse form, plus the JS-built "Done" buttons in the shop check result, its error state, and the saved-check view. Kept where NOT redundant: bottom-sheet Cancel rows (no × exists there), bulk's Stop (an operation control), the duplicate-photo decision bar. Capture window: on phones it is now full-screen (edge to edge, 100dvh) instead of a floating card with margins and a stray scrollbar; the modal family's max-height switched 100vh → 100dvh so no window is taller than the visible screen on iOS. |
| 2026-10-24 | Fix buffer (card 5, founder idea) | Feedback pill revived (FB-1 returns): a small "✎ Feedback" pill floats bottom-left above the tab dock, on every screen and over other windows too — it yields only to the stylist chat (it would sit on the typing box) and to the feedback form itself. It absorbs context automatically: the note is stamped with the surface in front of the user (a named map: "a shop check", "the Add pieces screen"…), the trip in play, and today's look name; the form shows a "This note will mention you were on…" line so the capture is visible, not sneaky. Visibility follows the overlay stack via openOverlay/closeOverlay + setStatus. |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Top-stack spacing rhythm: the bands each carried a different era's padding, and the compact (signed-in) hero's rules outranked the mobile ones, so the gaps around the headline, CTAs, search and chips were all different numbers. One rhythm now on phones in both hero states: hero 18px top / 12px internal / 16px bottom, utility band 16px, search-to-chips 14px; the CTA row's columns are minmax(0,1fr) so content can never stretch one pill wider than the others. |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Today-context pin in the stylist chat: the pick has ridden into the conversation since the context fix earlier tonight, but invisibly. It now gets the same pin the trip context gets — "◈ Today's pick · <look name>" in the chat title bar, beside the weather/trip/pin chips. One source of truth: the pin, the in-thread strip and the payload all read the same object (todayChipCtx), so what shows is exactly what is sent. Removing the pin (×) removes the context from the next message too, not just the display; it re-attaches when the chat is reopened. Rule recorded (founder): whatever is in the context should show up. |
| 2026-10-24 | Fix buffer (card 5, founder question) | Universal overlay rule + layout invariant checks (founder: "why do pages keep getting not well formatted? set universal rules and checks"). On phones every overlay panel is now a bottom sheet (full width, bottom-anchored, top corners rounded, max 92dvh) — the capture window (full-screen) is the only exception; the centered floating card is abolished on mobile, which was the recurring unformatted look. Backdrop deepened .58 → .66. New tests/layout-invariants.test.js guards the classes of bug: no 100vh in windows (dvh only; shell min-height excepted), the universal rule's presence, the removed duplicate-dismiss ids stay removed, 16px typed inputs/textareas (iOS zoom), every overlay panelled as modal-or-sheet. The tests immediately caught two real leftovers (refined: shell vh is deliberate; the font guard lives in a different rule than assumed — both now encoded precisely). Feedback copy de-AI'd per founder's dictation: "This experience is built and maintained by a single person…" in both the Account pitch and the form intro. |
| 2026-10-24 | Data repair (founder question) | The "Untitled item" mystery: 8 wardrobe items were literally named that — bulk-add saves whose describe step failed outright (no ai block, category Other, only a measured dominant color). Nothing ever retried them, so the placeholder became permanent and surfaced in pickers, picks and lists. Repaired by re-running the app's own describe prompt on each stored photo (Vertex, same model) and writing the full v2 field set: Off-white slim-fit chinos, Black canvas low-top sneakers, Tan striped crew-neck tee, Dark wash indigo slim jeans, Brown corduroy slim-fit pants, Beige drawstring pullover hoodie, The North Face black backpack, Black long-sleeve polo sweatshirt. Prevention filed as PC-43 (self-healing retries for unnamed items). |
| 2026-10-24 | Fix buffer (card 5, founder feedback) | Feedback pill shrunk + taught manners: on phones it is now a 40px icon-only circle (✎, word kept on desktop where modals leave it room) and it steps aside entirely while any window is open — on a phone every window is a bottom sheet owning the lower screen, and the pill was photographed sitting on top of a sheet option (Surprise me), blocking it. It reappears the moment the window closes, so the report path is: close, tap, and the note still carries the underlying screen's context. |
| 2026-10-24 | Sprint 20 card 1: OBS-2 | Error logging & handling overhaul. (a) Taxonomy: fail() now stamps its catalog key onto the thrown HttpsError and logError resolves keys via keyOf() (explicit key → catalog-message reverse lookup → code), killing the "(uncoded)" class — a failure's name can no longer be lost between the throw and the log. (b) Nothing silent: a durable error_events ledger (server-only collection, rules added) now records every callable success/failure from the one boundary, plus the non-failure events that used to vanish — trip packing rejections, plan-not-applied, slot-repair attempts/failures, outfit discards, and the four log-and-continue degradations in askStylist/planPacking (all wired through one emitEvent funnel + hooks.onEvent). (c) Quality report: scripts/quality-report.js — per-function success rates, top error keys, latency percentiles, non-failure event counts, AI outcomes, client errors, and 24h spike flags (notify-only; a scheduled digest stays a named follow-up). (d) Client correlation: client_errors now carry a per-load session id plus a 12-step action trail (view opens + window opens) so "it broke at 9:28" matches its moment. Acceptance smoke run live: an anonymous empty-wardrobe call returned the EMPTY_WARDROBE catalog message and the ledger recorded the failure WITH its key; the report reads the live data back correctly. 276/276 tests (+6). All 7 callables redeployed; rules + hosting deployed. |
| 2026-10-24 | Sprint 20 card 2: PC-43 | Unnamed items heal themselves — the prevention half of the Untitled-item incident. Both save paths now flag failure instead of forgetting it: bulk adds set needsAi when describe returns nothing; single adds set it when there was no AI suggestion and the user typed no name of their own (a user-curated save is never overridden). On every items load, a capped (3/session), sequential healer re-runs describeItem on flagged pieces' stored photos and writes the full v2 field set + the ai block, clearing the flag; legacy zombies (the literal placeholder name with no ai block) count as flagged, so any straggler from before the fix heals too. Healing failures report through OBS-1/OBS-2's pipeline rather than vanishing. Grid cards for flagged pieces show an italic "Naming…" state instead of the placeholder. Wiring guarded by 4 new tests (280/280). Live (hosting release 1792859946511000). Real-world proof pending the next natural describe failure — the code path is the same describeItem the repair used on all 8 items. |
| 2026-10-24 | Sprint 20 card 3: PC-39 | Trip weather re-check (founder's Option 1). The trip page's weather line is now a tappable pill: it shows the live forecast with a ↻ when one is held, "Typical weather · tap to check forecast" when only the climate fallback is held, and "Check forecast" when nothing is known; tapping re-fetches and updates both the trip-level weather fields and (when a plan exists) the plan's snapshot, with an honest "forecast isn't out yet" toast when the dates are beyond Open-Meteo's 16-day window. A silent re-check runs once per trip per session when the snapshot is missing, older than 24h, or the first leg day has arrived and the snapshot is still the fallback. Planning now also stamps the trip-level weather fields so the pill never needs a second fetch after a plan. Weather truth resolves trip-level first, plan snapshot for older trips. 284/284 tests (+4 wiring guards). Live (hosting release 1792860053751000). Note: Hong Kong (Nov 23) is outside the forecast window until ~Nov 7 — the pill will start returning real forecasts then. |
| 2026-10-24 | Sprint 20 card 4: PC-40 | Contextual shop checks. (a) Trip-aware: when a check starts from a trip (or is tagged to one), the client now sends the tripId and the SERVER reads the trip doc itself — name, leg, dates, the PC-39 weather, notes, and the names of what's already packed — and the model judges the item FOR that trip (weather fit, packing gap vs duplicating a packed piece, combining with packed pieces) alongside the general wardrobe fit, naming the trip in the verdict when it drives the call. A bad trip reference degrades to a plain check, never an error. (b) The wearer's own question: an optional "Anything specific?" field on the check sheet is snapshotted into the check (and cleared, same disarm discipline as the trip tag), sent with the call, and the prompt instructs the model to answer it directly. The server echoes the context it actually used; the result window shows "Judged for: <trip> · You asked: …", and both fields are saved on the check doc and shown on its detail view. 290/290 tests (+6). shopCheck redeployed; hosting live (release 1792860233310000). Founder phone test is the real-world gate: a check from the Hong Kong trip page should now reason about the trip. |
| 2026-10-24 | Founder phone validation + nit fix | Sprint 20 phone round: PC-40 validated by the founder ("the added context in the shop list seems to work properly" — judged-for line + question present on the saved check and its detail view); PC-39's pill tap returned the expected "forecast isn't out yet" toast (Hong Kong is beyond the 16-day window until ~Nov 7). Nit: the feedback bubble's pencil sat off-center — the button's content was a raw text node ("✎ " plus the word span), so the phone circle centered the text run, not the glyph; the pencil is now its own element and flex centers the glyph itself. Hosting live with the fix. |

- **Phone-test buffer #4 (2026-10-25, founder screenshot): the saved
  notice directed the user to "the context sheet (tap the line
  above)" — a place the user cannot identify.** The notice is now
  one plain sentence ("This conversation is saved — it will be here
  when you come back.") and carries its own Start fresh: the same
  two-tap button as the resume divider, and the notice text itself
  is tappable (founder: refresh by touching the message itself).
  Threads saved with the old text heal and gain the action too —
  the recognizer accepts both openings. **"Knows" renamed to
  "Working from"** in all three places it lived (bar label, bar
  aria-label, sheet title): weather and place are circumstances the
  stylist works from, not knowledge about the user, and the label
  now covers all three context durations honestly. **Education
  without a manual:** a one-time hint sits under the context bar —
  "Everything I'm taking into account for this chat — tap to view
  or change it." — itself a door to the sheet; the first open of
  the sheet (from any door) retires it permanently
  (`contextSheetSeen` on the settings doc). Tests 384/384.

- **Phone-test buffer #5 (2026-10-25, founder): the chat chrome
  ate the conversation.** Four changes. (1) "Working from" is
  removed — the founder's call: the hint line below the bar
  explains the bar better than a label word; the bar is now just
  its entries + chevron, and the sheet title takes the hint's own
  phrase, "What I'm taking into account." (2) The stylist chat is
  full-screen on the phone (the universal overlay rule gains its
  second named exception, after capture) and a flex column at
  every size: compact header, context bar + hint, scrolling
  message list, composer — the bar is pinned and always visible,
  and the message list takes all remaining height (was capped at
  52vh inside a 92dvh sheet). (3) The header shrank (10px padding,
  19px title). (4) Today's pick moved into that header as a small
  chip — the pick's first photo + "Today's pick" (or "Go to
  Today" before a pick exists); tapping goes to the Today page.
  The in-thread navigation row retired; the 2026-10-24 ruling
  stands (no pick card in the thread; the way to Today is always
  present), now served from the header. Tests 384/384 incl. the
  layout invariants.

- **Phone-test buffer #6 (2026-10-25, founder: "fix it everywhere
  it exists"): sideways scroll in the "What I'm taking into
  account" sheet.** A flex row label that cannot shrink (flex
  items refuse by default) forced its row — and so the sheet —
  a few px wider than the screen. Fixed as a class, on every
  surface: (1) every panel (`.sheet`, `.modal`, and the chat
  list) now clips horizontal overflow — panels scroll vertically
  only, by design; (2) context row labels (and the sheet title)
  may shrink and wrap, and row buttons no longer flex, so
  content fits instead of being clipped in practice; (3) a new
  layout-invariant test guards both rules. Tests 385/385.

- **Phone-test buffer #7 (2026-10-25, founder): a thin sliver of
  content showed above the "What I'm taking into account"
  header.** Cause, in the sheet construction itself: the panel
  carried 10px of top padding, and scrolled content paints into
  that strip; the sticky head can never cover it (a sticky
  element cannot leave its content box — the old `top: -10px`
  compensation was unreachable). Fixed the way modals already
  work: the panel has no top padding, the head (first child of
  every sheet — verified all 8) carries the spacing and sticks
  flush at `top: 0`. Every sheet gains it at once; a layout
  invariant guards the pair. Tests 386/386.

- **Phone-test buffer #8 (2026-10-25, founder screenshot): the
  sliver was the band above the sheet, not inside it.** Sheets
  were capped below full height (100dvh − 24px in the base rule,
  92dvh by the phone overlay rule), so a tall sheet left a strip
  of the page showing above its header, the page's text
  half-clipped by the sheet's top edge. Buffer #7's inside
  sliver (scrolled content in the panel's top padding, above the
  sticky head) was a real but different defect — both are fixed.
  Now a sheet whose content needs the height takes 100dvh and
  sits flush, like the chat and capture; short sheets still
  anchor to the bottom with the backdrop above them. Modals keep
  their 92dvh cap. A layout invariant guards the sheet's
  full-height allowance. Tests 387/387.

- **Phone-test buffer #9 (2026-10-25, founder screenshot): with
  the keyboard open, the chat's header went off the top of the
  screen.** iOS Safari does not shrink the layout viewport for
  the keyboard — it shrinks the visual viewport and scrolls the
  page — so a bottom-anchored panel of full layout height kept
  its composer visible and pushed everything above the visible
  area. The overlay stack manager (the same home as the
  stacking fix) now fits every open overlay to
  `window.visualViewport` — height + top offset — and tracks it
  live on resize/scroll; panel heights resolve against that box
  (chat and capture at 100%, sheets capped at 100%, modals at
  min(92dvh, 100%)). Every window with an input gains it: chat,
  form sheets, capture. A layout invariant guards the
  mechanism's presence. Tests 387/387.

## 2026-11-06 — Tech-debt registry pilot killed (founder Decision 10)

The debt-ops pilot ran 2026-10-15 → 2026-11-06 and is killed. Two entries
in three weeks, neither turned into action, and the existing paper trail
(SHIPPED.md, sprint plans, friction.md) was already doing the job — the
pilot's own kill criteria, and its seed entry's own day-fourteen signal.
The registry folder is removed; its content stays in git history. The
Firebase CLI workaround entry lives on where it matters: the deploy
scripts and the studio operating notes.

## 2026-11-20 — PC-61: link-preview metadata for the live app

The app entry HTML now serves a meta description, the full Open
Graph set (site_name, title, description, type, url, image with
dimensions), and Twitter card tags. Copy is PRODUCT.md's one-liner
("An AI wardrobe stylist: catalogue your clothes, get outfit
picks."); og:title is the manifest's "Closet — your wardrobe,
styled"; og:image is the app's own hosted 512 icon. Deployed as
hosting release 1795197718752000 and verified against the LIVE
site: the fetched page serves all tags, the og:image resolves
(200, image/png), a LinkedInBot-UA fetch sees the OG set, and an
independent link-preview parse (Microlink) returns title,
description, image, and publisher. Guards in
tests/pc61-meta.test.js. This unblocks the Career thread's
LinkedIn retry (Closet Project media + Featured).

## 2026-11-21 — PC-61 follow-up: designed preview card

The og:image is now a designed 1200×630 card (Warm Editorial:
espresso ground, ivory serif wordmark in the app's own fonts,
brass accents, ghost C watermark) at /og-card.png, replacing the
square 512 icon PC-61 shipped with. twitter:card upgraded to
summary_large_image; all other PC-61 tags unchanged. Founder
approved the sample 2026-11-21. Card source is reproducible:
scripts/build-og-card.py extracts the brand fonts from the app
itself and re-renders byte-identically. Deployed as hosting
release 1795310458762000 and verified live: tags served, image
resolves at 1200×630, independent preview parse (Microlink)
returns the new card. Guards updated in tests/pc61-meta.test.js.
The fresh /og-card.png URL also sidesteps LinkedIn's cached
failure of the old preview.

## 2026-11-21 — PC-62: app shell under LinkedIn's scrape limit

PC-61's tags were right but unreachable: LinkedIn's scraper caps
the page at 3,145,728 bytes and the shell was 3,725,337 — 3.0MB
of it the four brand fonts base64-inlined into the HTML. The
fonts now serve as external files from /fonts/ (same TTFs,
byte-exact) under an immutable year-long cache header, with the
two primary weights preloaded; the shell is 714,828 bytes as
fetched with a LinkedInBot user agent, OG tags intact. No
crawler-specific serving — the same lighter page goes to
everyone, and repeat visits stop re-downloading the fonts inside
every page load. scripts/build-og-card.py reads the fonts from
public/fonts/ and still renders the preview card byte-identically.
Verified live: LinkedInBot byte count + tag set, all four font
URLs at exact sizes with the cache header, Microlink parse.
Byte-budget guard in tests/pc62-shell.test.js (suite 498).

## Sprint 31 (2026-11-21) — The stylist gets hands

Built and deployed 2026-11-21; founder phone verification
pending (issues #142–#147 stay open until then, the #141
convention). Record: `docs/sprints/sprint-31/SPRINT.md`.
Suite at sprint end: 539 passing.

- **PC-63 (#142) — [iNN] handles never render.** One shared
  `stripItemHandles` for the main chat renderer (model prose
  only) and the follow-up sheet.
- **PC-66 (#144) — add items from chat.** The stylist may
  propose adding the pieces in a photo already in the thread;
  the confirm card runs the existing outfit-parse pipeline
  and the same decision chain as the Drafts sheet
  (`applyParseGarmentDecisions`), then the stylist answers
  with the outfit using the new pieces. First writes for the
  chat. Platform: functions runtime moved nodejs20 → nodejs22
  (Google retired 20); askStylist redeployed on 22.
- **PC-65 (#143) — same outfit, same card.** Prompt identity
  rule + client backstop: an identical item set renders as a
  one-line strip naming the first card, never a re-named,
  re-scored duplicate.
- **PC-67 (#145) — verify logged/unlogged claims.** Photo
  checks derive match verdicts that ride into the stylist's
  brief; a lookalike substitute is never described as the
  pictured piece.
- **PC-68 (#146) — log-as-worn from chat.** Worn proposal
  card + "Wore it today" on thread outfit cards; one logging
  path that checks today's wear_events first — a second
  same-day log is a no-op.
- **PC-70 (#147) — card hygiene.** Saved state persists
  across reloads (thread saved after a save); older outfit
  cards collapse to a strip; tiles are true squares
  (`height: auto` — the inherited 56px height was silently
  defeating `aspect-ratio: 1`).

## Sprint 32 (2026-11-23) — Polish the thing people already have

Built and deployed from 2026-11-23; founder phone verification
pending for all six cards. Record: `docs/sprints/sprint-32/SPRINT.md`.
Suite at sprint start: 529 passing in `tests/` + 10 in
`functions/cutout-check.test.js`.

- **UX-14a — demo wardrobe + greatest-hits-first.** A new user can
  feel a pick before adding anything: a labeled demo wardrobe (10
  sample pieces, Unsplash photos, every photo verified by viewing;
  design note `docs/sprints/sprint-32/UX-14A-DESIGN.md`) on its own
  in-memory-only demo thread (never saved to Firestore), read-only
  picks (no Save, no Wore-it), labeled Demo in the empty state, the
  context bar, and on the cards. Doors from the empty chat and the
  Today zero card. Greatest-hits half: onboarding copy asks for ~10
  most-worn pieces; the brief says so honestly for partial real
  wardrobes (<10 items). The 4-item pick threshold does NOT move —
  the 10-vs-15 question needs the stylist-quality test first.
  Verified: 9 new tests (server prompt + client shape), suite 538
  passing in `tests/` + 10 in `functions/`; `node --check` clean on
  client script + both functions files; `askStylist` redeployed via
  `deploy-update.js`; CI Hosting deploy success (run 45291641287);
  live site serves the new code ("Try the demo wardrobe" present).
  Standards: coding-principles, code-style, testing, error-handling.
  Founder phone verification pending.
- **PC-64 — tappable item chips.** Stylist prose mentions become
  objects: a handle that maps renders as a chip (thumbnail + short
  name) inline; tapping opens the item page. The mapping is certain
  by construction — the reply carries the wardrobe snapshot it was
  answered from (`wardrobeIds`, persisted on the message), and the
  server's handle contract was verified first (handles index the
  `items` array the client sent; `itemLine` in `functions/stylist.js`).
  Anything unmappable (no snapshot, out of range, deleted item)
  falls back to the PC-63 strip — never a wrong chip. Demo pieces
  show a toast instead of an item page. Verified: 8 new tests
  (`parseHandleSegments`, `itemFromWardrobeHandle`, snapshot
  persistence), suite 546 passing in `tests/`; `node --check` clean
  on the client script; no server change, so no function deploy.
  Standards: coding-principles, code-style, testing. Founder phone
  verification pending.
- **PC-69 — outfit card actions.** Tapping an item tile on a chat
  outfit card opens that item's page (keyboard: Enter/Space). Under
  each chat card, quick chips: one "Swap the X →" chip per piece plus
  "Warmer" and "More formal". A chip sends a follow-up carrying the
  card's outfit as the iteration base (`forcedPreviousPick`, consumed
  once by `sendChat`), so the reply revises THIS outfit, not a fresh
  invention — the server's iteration rules already cover
  swap/warmer/dressier, so no server change. Chips are chat-only;
  trip and composer cards keep tile taps. Demo pieces show a toast.
  Verified: 5 new client tests (`cardActionText`, wiring pins) + 3
  new server tests (chip texts land in the ITERATION block);
  suite 551 passing in `tests/` + 10 in
  `functions/cutout-check.test.js`; `node --check` clean on the
  client script. One regression caught and fixed in the same pass:
  the PC-65 source pin on the same-outfit strip's expanded card
  (updated to the new call). Standards: coding-principles,
  code-style, testing. Founder phone verification pending.
- **PC-71 — "Not for me".** A quiet "Not for me" link sits under
  each chat outfit card. Tapping it shows four reason chips: Too
  plain, Wrong vibe, Not that piece, Wrong for the weather.
  Tapping a reason stores the signal on the message. The card then
  shows "Noted — <reason>." with an Undo link. The signal rides
  the next stylist request as `rejectedOutfits`. The server
  sanitizes it like `previousPick`. The server re-validates the
  ids against the wardrobe. The brief lists the rejected outfits
  near the vibe profile. The brief tells the model not to suggest
  them again. The model never mentions the rejection. The signal
  persists on the thread across reloads. Demo outfits have no
  "Not for me" row. The strip's expanded card has none either.
  The original card above holds it. Verified: 7 new client tests
  cover reason labels, the builder, persistence, and wiring pins.
  8 new server tests cover the sanitizer and the brief block.
  Suite: 561 passing in `tests/`, 10 in
  `functions/cutout-check.test.js`. `node --check` is clean on the
  client script and both function files. Doc-honesty check exits
  0. Standards: coding-principles, code-style, testing.
  Founder phone verification pending.
- **PC-72 — chat polish bundle.** Three small thread fixes.
  (a) The context bar truncates at a word boundary, never
  mid-word. It shrinks word by word against live layout until
  the text fits. It keeps the "+N more" suffix. The full text
  stays one tap away in the context sheet. CSS ellipsis
  remains as the last resort for a single long word.
  (b) The SYSTEM prompt now tells the model the card carries
  the answer. Prose stays short: two sentences at most. The
  model uses fresh wording every reply. It never reuses a
  stock phrase from an earlier reply in the conversation.
  (c) `sendChat` blocks an identical message re-sent within
  10 seconds. It confirms the block with a toast. The message
  lands once, not twice. A blocked chip tap also clears its
  forced iteration base. The base cannot poison the next
  send. Verified: 8 new client tests cover the word trim,
  the duplicate guard, and the wiring pins. 1 new server
  test covers the prose-variety guidance. Suite: 570 passing
  in `tests/`, 10 in `functions/cutout-check.test.js`.
  `node --check` is clean on the client script and the
  function file. Doc-honesty check exits 0. Standards:
  coding-principles, code-style, testing. Founder phone
  verification pending.
- **UX-16 — context-handoff audit.** Every surface that opens
  the stylist now has a verdict. No fixes were needed. Carrying:
  Today Ask → `todayPick`; trip chat → `tripContext`;
  @-references → `references`; gallery "Build a look" and the
  item-page Style button → `references`; shop Ask doors →
  `shopItem`; the follow-up sheet Ask → `shopItem` +
  `tripContext`; demo chat → `items` + `demoWardrobe`; "Not
  for me" → `rejectedOutfits`. Carrying as message text: the
  composer occasion, the Today rejection reason, the add-flow
  piece names. Intentionally context-free: the generic room
  (Wardrobe chat, chatFab, Stylist tab) and "Surprise me". No
  outfit-card Ask affordance exists. The Today header chip is
  navigation to Today, not a chat door. Guard: 9 new tests in
  `tests/ux16-handoff.test.js` pin every row, so a future cut
  cannot drop a handoff in silence. Suite: 579 passing in
  `tests/`, 10 in `functions/cutout-check.test.js`. Standards:
  coding-principles, testing. Founder phone verification
  pending.

## Sprint 33 (2026-11-23) — Close the loop (QA Round 1 fix sprint)

Built and deployed 2026-11-23, on the founder's direct order
("make all the fixes and retest"). Weekly QA Round 1 tested
the six Sprint 32 cards signed in on the live site; PC-71
passed fully, the other five were partial, four P1 findings
became cards (PC-82–PC-85), and two Sprint 32 acceptances
failed in the round (PC-72a/b). This sprint fixes all six.
Record: `docs/sprints/sprint-33/SPRINT.md`. The round that
filed the cards is QA Round 1, 2026-11-23
(`qa-rounds/2026-11-23.md` in the studio goal workspace).
Suite: 615 passing in `tests/` + 10 in
`functions/cutout-check.test.js`. Verification is QA Round 2
(the retest), not the founder's phone this time.

- **PC-82 — Delete works.** The cloud browser auto-dismisses
  native `confirm()` without a dialog, so piece + wear-entry
  deletes silently never ran. Both now use the in-app two-tap
  confirm (the Start-fresh idiom). Commit `cb32b31`.
- **PC-83 — stylist judges an attached shop item.** The SYSTEM
  SCOPE rule outranked the shop-item brief; it now excepts
  attached items. Commit `1672837`.
- **PC-84 — "More formal" revises.** The ITERATION rules never
  named "more formal" as a direction; they do now, with a
  keep-most rule and a don't-invent rule. Commit `4f9b809`.
- **PC-85 — reloads never flash empty states.** Counts paint
  "…" and the empty state starts hidden; an `itemsLoaded`
  flag gates every empty state until the first snapshot.
  Commit `dc9609a`.
- **PC-72 regressions — context bar + stock phrases.** The
  context line rendered before its overlay opened, so the
  trim measured zero width and CSS cut mid-word; it now
  renders after the overlay opens with a one-frame retry.
  The prompt bans the observed repeat phrases. Commit
  `333f71a`.

## Sprint 34 — Close the loop, second pass (2026-11-23)

QA Round 2 verified three Sprint 33 fixes and failed three
(PC-84, the PC-72 regressions) plus one new P1 (PC-87). This
sprint fixes all four, P0 first. Record:
`docs/sprints/sprint-34/SPRINT.md`. The round that filed the
cards is QA Round 2, 2026-11-23
(`qa-rounds/2026-11-23-round2.md` in the studio goal
workspace). Suite: 638 passing (628 in `tests/` + 10 in
`functions/cutout-check.test.js`). Verification is QA Round 3
(Fri Nov 27), except PC-86, which was verified live the same
evening.

- **PC-88 (P0) — three-outfit asks work.** The 2500-token cap
  truncated a three-outfit JSON mid-object, so every
  three-outfit ask died with `AI_BAD_RESPONSE`. The prompt now
  contracts an `outfits` array (up to 3), bad entries drop
  instead of failing the reply, and the cap rises to 6000 only
  on multi-outfit turns. Commit `1cbbbae`.
- **PC-84 — "More formal" keeps half the outfit.** The Sprint
  33 prompt fix was live but uncountable; the model judged
  every slot must change. The rule is now countable (AT LEAST
  HALF) with server enforcement via `iterationKeepProblem`.
  Commit `c41655c`.
- **PC-87 — outfit Delete works.** The handler gated on native
  `confirm()`, auto-dismissed without a dialog. It now uses
  the in-app two-tap confirm, mirroring PC-82. Commit
  `386f914`.
- **PC-86 — context bar ends on a whole word.** The trim was a
  no-op: the shown text ends in a pin label ("I like timeless
  …") that already ends in "…", so `truncateAtWord` popped
  the ellipsis and re-added it. A trailing "…" now counts as
  a separator, and the loop breaks on no progress. Verified
  live on the saved "Evening at The Battery" conversation:
  "Today's pick · Estate Minimalist … · +2 more". Commit
  `178fd5f`.

## Sprint 35 — The daily surfaces work (2026-11-25)

Six cards, all built + deployed the same day the founder
approved the slate. Suite: 700 passing (690 in `tests/` + 10
in `functions/cutout-check.test.js`). Verification: QA Round 3
ran Wed Nov 25 (sprint-triggered, replacing Fri Nov 27) —
five of six pass (#135, #136 desktop, #137 in part, #138 in
part, #139, PC-90); the Today wear card failed (PC-91),
fixed in Sprint 36. The founder's phone checks follow QA.

- **#135 — tap a Today piece → its detail sheet.** Each pick
  piece is a tappable control opening that exact item; a
  missing piece shows as unavailable. Commit `59fa72a`.
- **#136 — Home tab.** A labeled Home tab leads the bottom
  bar and opens Today; it follows the Today-home setting.
  Commit `6ad7357`.
- **#137 — trip photos show the whole garment.** Packing
  thumbs are 64px `contain` (was 52px cover); missing photos
  leave an empty slot so rows stay aligned. Commit `d951394`.
- **#138 — Today owns its date.** Daily state resets when
  the local date changes; midnight-crossing generations are
  dropped, never saved as the new day's pick. Commit `105f4d8`.
- **#139 — Today stops repeating recent outfits.** The server
  reads the last 7 days of wears + picks on Today generations
  and repairs a repeat (same top + bottom = same outfit, even
  under a new name or different shoes). Commit `ad587ce`.
- **PC-90 — the last native confirm() gates.** Thirteen gates
  found (not nine): ten two-tap via a shared helper, three
  via one new in-app confirm sheet. Zero `window.confirm(`
  remains in the client. Commit `6de5be2`.

## Sprint 36 — Close the loop, third pass (2026-11-25)

One card: the single P1 QA Round 3 found. Suite: 711 passing
(701 in `tests/` + 10 in `functions/cutout-check.test.js`).
Verification: QA Round 4 ran Wed Nov 25 — PC-91 PASSES
("Today you wore: Estate Minimalist" immediately and after
reload), issue #156 closed. No P0, no P1.

- **PC-91 — Today shows a wear logged today, with a date.**
  The wear card's selector took the first wear strictly
  before today, so a wear logged today was excluded by the
  filter itself — even a reload could not fix it. Now the
  card shows today's wear first, else the latest pre-today
  wear (the rating job stays), and the label always carries
  a date: "Today" / "Yesterday" / "Saturday, Nov 14".
  Commit `af0648c`.

## Sprint 37 — Make the cutout + diffusion flow reliable (2026-11-26)

Direct founder order: the article cutout and diffusion image
creation were not reliable — a mirror outfit photo's new
sweatshirt got no cutout and two diffusion attempts failed.
Seven cards, all shipped the same day. Suite 752 passing.

- **PC-96 (#161):** the auto-standardize trigger had no API key
  (`secrets: []`) — the automatic path never ran. Live PATCH bound
  `FAL_API_KEY` (with a nodejs22 bump in the same call); audit
  script `scripts/verify-function-secrets.js` added; the
  deploy-time secret check now follows requires transitively.
  Commit `df0ce1e`.
- **PC-93 (#158):** parse items never showed their cutout — the
  render URL was minted in memory only and never saved. The
  confirm flow now mints it (one retry, never blocks the save);
  the backfill healed 3 items including the sweatshirt. Commit
  `596e81c`.
- **PC-95 (#160):** the geometry gate counted alpha only, so
  every opaque FLUX render failed. It now measures whiteness and
  passes real renders. Proven live on the sweatshirt.
- **PC-94 (#159):** the pipeline fed FLUX the whole mirror photo
  and the color gate compared the scene against the garment
  (ΔE=49.9 for a perfect render). It now standardizes from the
  cutout render, original as fallback. Proven live.
- **PC-97 (#162):** identical retries burned 6 paid runs on a
  deterministic failure and discarded the evidence. The loop now
  stops when the same gates fail twice, saves the rejected render,
  and never starts an attempt past a 240s budget. Proven live:
  2 runs in 42s.
- **PC-98 (#163):** the item page said only \"didn't come out
  right\". It now names the reason in one plain sentence.
- **PC-100 (#165):** the color gate still failed the sweatshirt
  at ΔE≈20 on a real FLUX shift (dusty burgundy rendered redder).
  An RGB color anchor in the prompt was built and tested — and
  proven not to work live (ΔE=22.5/23.5). Verdict recorded: FLUX
  cannot reproduce this color; the gate is right; the item keeps
  its original.

Live retests on the real sweatshirt (scripts/
retest-sweatshirt.js): geometry passes, systematic stop works,
color cannot be fixed by input or prompt. The remaining QA
retest covers the app surfaces: cutout visible, failure sentence
shown, trigger firing on the next new item.

## Sprint 38 — Standardization actually runs (2026-11-26)

QA Round 5 found standardization broken end to end for new
items — but the investigation proved the round's headline
wrong in the interesting way: the navy tee's render had
SUCCEEDED; the plumbing around it had failed. Five cards.
Four shipped the same day; the fifth (the trigger) never fired
once in the project's history, and the founder chose a direct
call instead — PC-106 replaces PC-101 and closes the sprint.
Suite 786 passing.

- **PC-104 (#169):** deployed functions ran at 60s timeouts the
  source never declared — the navy run died at exactly 59.99s.
  Live PATCHes to the declared values (standardizeItem 300s/1Gi,
  planPacking 300s, parseOutfitPhoto 120s, shopCheck 120s);
  `function-config.json` is now the single source of truth for
  deployed config, read by `deploy-create.js` at create and
  applied by `deploy-update.js` after every PATCH; the audit
  checks config drift. Audit after the PATCHes: secrets +
  config clean.
- **PC-105 (#170):** the FLUX poll ignored the pipeline
  deadline — one slow attempt could eat the whole timeout.
  The poll now takes a deadline and per-fetch timeouts (30s),
  and throws a timeout error inside the budget. Deployed to
  `standardizeItem` and `autoStandardizeItem`.
- **PC-102 (#167):** a background failure's toast read as the
  upload failing ("Something went wrong on our end…
  (Ref: req_9758)") — the ref was the sweatshirt's own
  generation failure. Failure toasts now name the piece.
- **PC-103 (#168):** after a failed run the item page went blank
  while the tile showed the cutout. The open dialog now
  refreshes from the live snapshot, the photo retries once then
  falls back to the original, the local failed state carries the
  server's reason, and `processing_interrupted` maps to the
  timeout sentence.
- **PC-101 (#166):** the trigger was never wired — the Nov 5
  REST create sent no eventTrigger. The function was deleted
  and recreated with its Firestore trigger (nam5), and the
  investigation found a third cause after the first two: the
  REST create grants nobody publisher on the trigger's Pub/Sub
  topic, so no event could publish. Both service agents are now
  publishers, and `deploy-create.js` grants the topic publisher
  at create time for any future event function. **Live proof
  still failing after six fresh-item tests — and the log
  history proves the trigger NEVER fired, not once, including
  the CLI era (zero Cloud Run invocations Oct 28–Nov 27). The
  Nov 5 theory is wrong; the break is in the Firestore→Eventarc
  source link, unobservable from this VM. SUPERSEDED 2026-11-26
  by PC-106: the founder chose the direct call.**
- **PC-106 (#171):** the trigger is deleted, not fixed. The app
  now calls `standardizeItem` directly after every item creation
  (parse, both single-item adds, shop-check add), and a sweeper
  runs every 30 min for items whose call never sent. The
  already-clean check moved into the pipeline (it reads the
  original photo, never the cutout). Live run healed 8 items,
  including the founder's Olive fleece joggers → pending_review.
  The deployed trigger function is gone (GET 404).

Verification is QA Round 6 (2026-11-26): PC-104/PC-105 PASS (manual generation inside budget); PC-106 PARTIAL FAIL (the direct call works, but the single-item run raced the cutout and FLUX drew three different outcomes from one photo — corrected: the already-clean check behaved per its rule; the race is PC-109); PC-102 FAIL (no toast on background failures); PC-103 FAIL on the photo half (the sweatshirt's files are gone from Storage — PC-107). New cards PC-107/108/109/110. Fix pass proposed as Sprint 39.

## Sprint 39 — The cutout and the run must not silently drop work (2026-11-26)

- **PC-109 (#174):** the pipeline input is live now — it waits
  briefly for a fresh item's cutout before attempt 1 and re-checks
  the doc before every later attempt, so a single-item add
  standardizes from the cutout instead of the scene. inputKind is
  persisted as soon as it is known.
- **PC-110 (#175):** the server links the render it saves
  (`linkRenderToItem`) and mints the download token at save time —
  a timeout after the save can no longer orphan a cutout. Timeout
  120s → 300s; `extractGarment` is now nodejs22.
- **PC-102 (#167):** one toast per standardization failure from
  any path — the snapshot listener announces background failures
  the foreground catches never see.
- **PC-108 (#173):** the bulk confirm button resets after a run
  (`syncBulkStartBtn`, one rule for every path that changes the queue).
- **PC-107 (#172):** a missing photo shows a named placeholder
  instead of a blank box, on every display-photo surface; one
  shared error rule replaces the dialog-only listeners. The
  sweatshirt's photo restore itself still needs the founder's
  re-upload.

Suite 823 passing, 0 fail. Deployed: `standardizeItem` +
`extractGarment` updated; hosting release `1795763213256000`.

Verification is QA Round 7.

Verification is QA Round 7 (2026-11-26): PC-109/PC-110/PC-108 PASS; PC-102 FAIL (no toast on either failure — the callable swallows pipeline failures and the snapshot listener skips the open dialog's item); PC-107 PARTIAL (tile + packing row pass, item page still a blank box); new card PC-111 (a wrong-color render reached review, then self-corrected — gates fail open on exception, pending URL unversioned). #139 PASS (outfit avoids the Nov 25 pair). Fix pass proposed as Sprint 40.

## Sprint 40 — The failure must be heard, and the review must show the truth (2026-11-26)

PC-102 (#167), PC-111 (#176), PC-107 (#172). Suite 839 passing, 0 fail (was 823, +16). Deployed: standardizeItem updated (nodejs22, 300s/1Gi); hosting release 1795766008245000. The toast path is client-only — the Round 7 'callable swallows failures' claim was withdrawn (boundary() throws; the real silences were the snapshot skip and the attribute sheet eating the Generate tap). The gates fail closed, the pending render is versioned per run, and the snapshot photo refresh only re-sets when the display URL changes. Awaiting QA Round 8.

Verification is QA Round 8 (2026-11-26/27): PC-107 PASS (placeholder settled through a bulk add mid-run); PC-111 PASS (run-stamped pending URLs, no overwrite — the gate-error case was not observed live); PC-102 UNVERIFIED (no run failed, so the toast could not be exercised — the manual-retry start and max-attempts toast remain untested; Round 9 forces a failure with a blank photo + manual Generate). #138 PASS (midnight rollover verified live). The "Saturday, Nov 14" label is still untested.

Verification is QA Round 9 (2026-11-27): the forced failure worked and the first failure toasted exactly once from the item page — but the retry failure toasted zero times from the Wardrobe tab (the Sprint 40 dedupe keys on the item alone and suppresses a new run's failure), and the stale "Generating…" toast lingered ~5 min after the failure. PC-102 stays open; Sprint 41 proposed for the per-run dedupe. The "Try again" two-tap is the designed cost confirm, not the Round 7 sheet bug — one-tap vs two-tap is the founder's call.

## Sprint 41 — A new failure must be heard, even from the same piece (2026-11-27)

PC-102 (#167) follow-up. Suite 842 passing, 0 fail (was 839, +3). Deployed: hosting release 1795796038328000 (client only). The dedupe is per run now: a new run clears the toast entry (both foreground call sites + the snapshot listener on a processing transition), so a retry's failure toasts once and replaces the "Generating…" toast. Awaiting QA Round 10.

Verification is QA Round 10 (2026-11-27): PC-102 PASS — exactly one failure toast per run, in both locations, including the max-attempts failure; the "Generating…" toast hides within ~5 s (Round 9's linger was the inline "Standardizing…" status line). The "Try again" two-tap is confirmed as the designed cost confirm. The PC-111 gate-error case still could not be forced live; the "Saturday, Nov 14" label is still untested.

Verification is QA Round 11 (2026-12-11, Friday weekly round, scope Today): no P0, two P1s filed — PC-112 (#177, Today shows no weather label; cause proven from code: the chip stays hidden whenever the browser has no location, with no fallback and no "Set location" affordance on Today) and PC-113 (#178, the Nov 25 outfit's dialog shows a broken "Outfit photo" twice; cause proven: renderOutfitDetail has no error fallback and the outfit's photoUrl is the sweatshirt's deleted crop). Smoke pass clean; cleanup verified (72/10/0). Retests: delete-dialog linger not reproduced (resolved); toast truncation moot; typed name at upload partially fixed (card right, detail heading still the AI label). The PC-111 gate-error case stayed unobserved a 4th round — flagged for the planning walk. The "Saturday, Nov 14" label is still untested. Sprint 42 proposed for PC-112 + PC-113. Next Friday round Dec 18 (scope: capture in depth).

## Sprint 42 — Today must show the weather, and the outfit photo must not break (2026-12-11)

PC-112 (#177) + PC-113 (#178). Suite 863 passing, 0 fail (was 842 at the Sprint 41 gate; +13 new tests in this sprint, +8 from the intervening OBS-3 commit). Deployed: hosting release 1797029846899000 (client only). The Today weather chip becomes a tappable "Set location" door when no location is available and shows the weather once the location settles; the outfit photo retries once, then shows the named placeholder instead of a broken image. Awaiting QA Round 12.

Verification is QA Round 12 (2026-12-11, sprint-triggered, scope capture in depth): PC-112 PASS (the chip reads "Set location", visible and tappable — caveat parked as P2: no manual-entry fallback when geolocation is unavailable, each tap only toasts "Couldn't get your location"); PC-113 PASS (the Nov 25 outfit dialog and card thumbnail show the named "Photo missing" placeholder, no broken image). Capture PASS with three new P1s — PC-114 (#179, typed name overridden by the AI label), PC-115 (#180, auto-naming wrong and self-contradictory), PC-116 (#181, duplicate detection flags nearly every upload) — all three investigated the same day, causes proven from code. Smoke pass clean; cleanup verified (72/10/0). Sprint 43 proposed for PC-114/115/116. Next Friday weekly round Dec 18.

## Sprint 43 — Capture must respect what you typed, name it right, and stop crying duplicate (2026-12-11)

PC-114 (#179) + PC-115 (#180) + PC-116 (#181). Suite 900 passing, 0 fail (was 863 at the Sprint 42 gate; +37 new tests in this sprint). Deployed: describeItem via deploy-update.js (the update also bumped it nodejs20 → nodejs22; fleet audit lists 11 nodejs20 runtimes, down from 12, no secret or config mismatches) and hosting release 1797036156462000 (2026-12-12T00:42:36Z). The typed name wins for the card label at single-add save and the heal never overwrites a user-set name; the measured dominant color grounds every describeItem call and the server repairs a mismatched leading color word; all three duplicate detectors require primary color families to agree. Awaiting QA Round 13.

## Sprint 44 — Dark colors must read as their color, not black (2026-12-11)

PC-117 (#192). Suite 906 passing, 0 fail (was 900 at the Sprint 43 gate; +6 new tests in this sprint). Deployed: describeItem via deploy-update.js (source updated; already nodejs22) and hosting release 1797037796929000 (2026-12-12T01:09:56Z). A dark chromatic target now takes the darkest chromatic palette entry within 45 degrees of its hue: #112233 detects as navy (was black), #221111 as burgundy (was black); true black, charcoal, navy, burgundy, red, and white are unchanged, and all 35 palette hexes round-trip to themselves. The regen also repaired a latent trap — the documented regen command omitted hexToOklch/oklchDistance from the client export, which the palette test caught; the command now carries them. Awaiting QA Round 14 (which also retests PC-115/PC-116 through this fix).

## Sprint 45 — The same photo twice must warn again (2026-12-12)

PC-116(b) (#181). Suite 915 passing, 0 fail (was 906 at the Sprint 44 gate; +9 new tests in this sprint). Deployed: hosting release 1797105043312000 (2026-12-12T19:50:43Z), live markers verified. Client only. All three upload paths now hash first, then check: a shared ensurePhotoHashes computes any missing hash/family at the decision point and reports failures instead of swallowing them (the single-add submit and the bulk guard previously relied on the fire-and-forget selection-time stash; add-photos already hashed first and is unified onto the helper). A color-suppressed pHash match is logged (dupeSuppressed, with distance and both families), so a missing warning is diagnosable from data. The async submit gets a double-tap guard, released on the confirm sheet's new onCancel and on every upload exit. Awaiting QA Round 15.

## Sprint 46 — Polish, variety, and no deploy landmines (2026-12-29)

PC-118 + PC-119 + PC-77–81 (#186–190) + PC-99 (#164) + bookkeeping. Suite 914 passing, 0 fail (852 client + 62 functions; was 915 at the Sprint 45 gate including the 23 pipeline tests — the pipeline suite's result is recorded in the sprint doc). Deployed: askStylist via deploy-update.js (PC-119 code), the last 11 nodejs20 functions redeployed onto nodejs22 (fleet audit: 20 functions, zero retired runtimes, no secret or config drift), hosting release 1798580947299000 (2026-12-29T21:49:07Z), live markers verified.

PC-118: the chat wear-log path refreshes Today inside `logWearForOutfit`'s success paths, so closing the stylist sheet shows "Today you wore: …" with no navigation. PC-119: cause proven — the #139 recent-history system was scoped to Today generations only and defined a repeat as top+bottom, so chat asks on different days converged on one bottom+shoes core. History (wears + daily picks + saved outfits) now loads for chat picks too (trip and demo turns excluded), the repeat definition gains the bottom+shoes core, the repair re-ask is guarded against iteration turns and explicit rewear asks, and a pick that repeats a saved combination says so in the reply. PC-77: pre-paint boot classes from localStorage mirrors — Today-home users never see the catalog hero flash, a compact hero never reflows. PC-78: the empty-state hanger illustration is larger and strongly stroked. PC-79: sheet titles take the modal serif at 19px — one title voice. PC-80: pick captions hold one line; sample photos lift in dark mode. PC-81: small icons sit on the text baseline. Bookkeeping: verified cards PC-112–117 and PC-92 removed from BACKLOG (374 lines), UX-16 stale status line removed, #179/#180/#181 closed verified, #168/#171 closed with dispositions, two-tap "Try again" stays, PR #133 closed as superseded (destination drafts preserved as an untriaged idea), PR #140's outfit-card half applied (#137 stays open for the founder phone check). Awaiting QA Round 18 (replaces the Jan 1 Friday round).
