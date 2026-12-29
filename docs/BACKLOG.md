# Closet — backlog

> **Purpose:** TRACK — the open work: what is planned and what is parked.
> **Earns its place if:** a planning walk can take the slate from this file alone, and a closed card leaves it.
> **Hygiene (recurring):** a closed card leaves this file at the next
> planning walk — the record lives in `SHIPPED.md`, never here. A card
> counts as closed when its ship line sits in `SHIPPED.md` (a dedicated
> bullet, not a passing mention) or the founder kills it with a
> disposition. Never remove a card on a status line alone. Last pass:
> 2026-12-06 (37 cards removed; record in `SHIPPED.md`).
> **Owner:** Bramble. **Status:** living.
> **Last verified:** 2026-12-06, against the December Doc Review (F9).

Product #1. Live at https://closet-404e9.web.app ·
Repo https://github.com/nachiketmparanjape/the-closet ·
Sprints run in the wardrobe-app thread; records live here.

## Sprint 1 (2026-09-30 → 2026-10-14) — done

PC-1 (delete a piece), PC-2 (edit a piece), PC-3 (auto-suggest tags),
PC-4 (multiple photos per item), PC-5 (photo management + cover choice),
plus the most-frequent-color fix — all shipped and founder-tested
2026-10-06. Full cards: `sprints/sprint-01/PLAN.md`; history: `SHIPPED.md`.

## Sprint 2 (2026-10-11 → 2026-10-28) — approved 2026-10-11, started early

Full cards in `sprints/sprint-02/PLAN.md`. Blaze approved by founder
2026-10-11 — PC-6/PC-7 unblocked. BUG-1 parked (see below).

### BUG-1: Diagnose the upload bounce (S — diagnosis only) — KILLED 2026-10-24
2 of 8 uploads bounced to the home screen on 2026-10-05; cause unknown.
Parked 2026-10-11 at the founder's call — it hasn't recurred. KILLED at
the Sprint 20 planning walk (founder-approved disposition): three weeks
of heavy uploading since, zero recurrence. If it ever recurs it re-files
as a new card with real data.

## Sprint 3 (2026-10-29 → 2026-11-11) — APPROVED 2026-10-14

Theme: the v1 core loop, complete. Full cards in `sprints/sprint-03/PLAN.md`.

## Ideas (untriaged)

- **View-aware AI descriptions:** the AI assumes the cover photo shows the
  front — founder uploaded a back-print tee 2026-10-14 and got "print on
  the front". Small fidelity detail, not a broken flow (and the description
  text isn't directly editable yet — only the name is). Proper fix: prompt
  must not assert front/back unless visible cues exist, plus make
  description/attributes user-editable (merges with PC-8's editable
  fields); the full fix belongs with the garment-model idea. Defer until
  the app is more mature.
- **"Surprise me" shuffle:** one-tap random outfit suggestion per category.
  Sprint 2 pull-in candidate if time.
- **Backfill AI descriptions for existing items:** run `describeItem` over
  the ~8+ pieces catalogued before PC-7 exists. Earns a card only if the
  founder wants the old pieces described too.

## Graduated ideas (left Ideas when they shipped — record only)

- **Stylist as an agent (founder vision 2026-10-18):** graduated
  2026-11-21 — the trigger fired in the founder's own thread, and the
  first writes shipped as PC-66 (add items) and PC-68 (log worn),
  Sprint 31. See `docs/VISION.md` ("Long-term: the stylist as an
  agent") and `SHIPPED.md` Sprint 31.
- **Bulk upload (one photo per article):** shipped 2026-10-14 as PC-9
  (`SHIPPED.md`).
- **Chat stylist:** shipped 2026-10-15 as PC-12 (`SHIPPED.md`).

### PC-23: Archive layer for outfits/articles (M) — parked
- **Idea (founder 2026-10-16):** soft-delete instead of hard-delete across
  objects — archived items hidden from views but restorable, old outfits
  and wears keep resolving instead of showing "Unknown item".
- **Value case:** undo for destructive actions; referential integrity for
  history; keeps the Personalization learning substrate intact.
- **Cost case:** every query + the stylist wardrobe builder needs an
  `archived == false` filter — one missed filter and the AI recommends
  ghost clothes. Plus archive/restore/purge UI.
- **Trigger to build:** founder says "I deleted something I wanted back",
  or an article delete visibly breaks an old outfit. Parked until then
  per founder 2026-10-16.

### PC-24: Wearer style preference — "shop for me like" (S/M)
- **Idea (founder 2026-10-16):** clothing norms are heavily gendered, and
  the stylist currently has zero signal about the wearer — it guesses or
  defaults. Capture an explicit, optional wearer preference: shop
  menswear-leaning / womenswear-leaning / no preference (mix).
- **Shape:** a style-profile setting (framed as "when I say 'a shirt',
  which side do you shop?" — not "what is your gender?"); passed to the
  stylist prompt as recommendation guidance. Optional, changeable anytime.
- **Deliberate non-goals:** never inferred from photos, names, or existing
  clothes; binary is not the only option; does not constrain what the
  user may own or ask for.
- **Not yet sized** — parked; candidate for prioritization.

### PC-25: Garment gender tagging (S/M)
- **Idea (founder 2026-10-16):** tag clothes as menswear / womenswear /
  unisex — a property of the *garment's design intent*, kept separate from
  the wearer's identity (PC-24). A man can own womenswear; the data model
  must allow it.
- **Shape:** optional `gender` field on items; AI suggests at upload (it can
  usually read design intent off the garment), user confirms. Enables
  filtering and gives the stylist fit language ("women's blouse" vs
  "men's shirt").
- **Not yet sized** — parked; candidate for prioritization.

### PC-26: Gender-aware stylist prompting (M, depends on PC-24 + PC-25)
- **Idea (founder 2026-10-16):** once both signals exist, teach the rubric
  to use them with nuance: honor the wearer preference by default, use
  garment tags to avoid mismatches, and handle cross-shopping gracefully
  ("I want to try something from the other side") without lecturing.
  Includes a copy audit of prompts and UI for gendered assumptions.
- **Not yet sized** — parked; candidate for prioritization.

### Personalization: exploration vs. exploitation (open modeling question)
- **Problem:** the vibe profile only learns from what the user wears —
  untried vibes score ~0, so the stylist never suggests them, so they're
  never tried. A self-reinforcing loop (selection bias).
- **Shape (open):** occasional exploratory suggestions, counterfactual
  logging, or an explicit "surprise me" handle. Deliberately un-designed
  for v1 — parked until the profile has real data.
- **Spec:** `docs/PERSONALIZATION.md` ("Open: exploration vs. exploitation").

### UX-14: Onboarding — cut time-to-first-value (L)
- **Idea (founder 2026-10-20):** onboarding is the biggest
  hurdle for the concept — the app is extremely useful once a
  wardrobe is in, and getting it in is the problem to solve for
  the long run.
- **Design:** `docs/proposals/ONBOARDING-PROPOSAL.md`. Metric:
  time-to-first-value (first pick the user rates good), not items
  added. Three attack lines: (1) cut cost per item — a
  closet-dump confirm queue (AI describes, user only confirms),
  capture in existing moments (packing, laundry), worn-today
  outfit capture that doubles as a wear log; (2) cut the
  threshold — greatest-hits first (~10 favorites unlock picks),
  a labeled demo wardrobe to feel the value before paying the
  cost; (3) grow the catalogue itself — chat-driven and
  gap-driven add prompts under a strict once-per-conversation
  budget. Subsumes UX-12's tutorial question (disposition at the
  planning walk); first-run is designed as part of UX-13.
- **Status:** Not started (proposal stage). Each attack line
  becomes its own sized cut at a planning walk.
- **Slice shipped:** UX-14a (demo wardrobe + greatest-hits-first)
  built + deployed in Sprint 32 (2026-11-23); founder phone
  verification pending. Design note:
  `docs/sprints/sprint-32/UX-14A-DESIGN.md`.

### UX-15: Sheets & popups feel native — motion, swipe, backdrop everywhere (M)
- **Size:** M
- **Value:** Founder report (2026-10-21): the stylist chat
  "looks like a bottom-up drawer but there is no visible
  smooth animation — jittery or none at all," with no
  swipe-down and inconsistent tap-outside dismissal. His
  instruction: one item that fixes this class of thing
  across the whole app, not a patch per sheet. Sheets are
  how everything in Closet happens — add, bulk, chat,
  trips, outfits, account — and right now each teleports
  in, vanishes on close, and follows its own dismissal
  rules. Per his UX-13 framing, feeling decides whether
  people stay; this is the feeling layer of every flow.
- **Current state (audited 2026-10-21, in the card so the
  cut starts from facts):** an entrance keyframe exists
  (.modal 260ms rise; chat 24px) but — (a) NO exit
  animation exists: closeOverlay hides instantly;
  (b) the backdrop dim pops with no fade; (c) 24px of
  travel on a 92dvh sheet doesn't read as a drawer slide;
  (d) backdrop-tap dismissal is wired on only 4 of 13
  overlays; (e) swipe-down exists nowhere; (f) Esc covers
  only some overlays; (g) openOverlay focuses the first
  focusable element instantly, which can jump layout on
  mobile.
- **Scope:** one sheet system for all 13 overlays (item,
  upload, bulk, chat, trip, outfit, builder, composer,
  photoParse, shopCheck, shopCheckDetail, account,
  feedback):
  - Motion both ways: backdrop fades; bottom sheets slide
    from the bottom edge with full travel (~280ms in,
    ~220ms out, standard easing), centered modals
    fade/scale subtly; transform/opacity only — no layout
    animation, no jitter; closeOverlay gains a closing
    state so the exit plays before hidden flips.
  - Dismissal parity on every sheet: close control,
    backdrop tap, swipe-down (drag follows the finger,
    threshold/velocity snap), Esc. Dismissal respects
    in-flight work — the bulk sheet's minimize semantics
    are the model; a dirty form's rule (confirm vs stay)
    is decided per sheet in the cut, never by accident.
  - No focus theft on open: focus moves only when the
    sheet's job needs the keyboard, never an instant
    programmatic focus that jumps scroll.
  - prefers-reduced-motion: crossfade only, no travel.
- **Acceptance:** on the founder's phone, every sheet in
  the app opens and closes with visible, smooth motion;
  every sheet dismisses by backdrop tap and swipe-down;
  nothing teleports; DESIGN.md §5 is updated to describe
  the system as built (the spec already promises motion —
  this cut makes the promise true).
- **Status:** In Sprint 19 (card 1). BUILT 2026-10-24 — one sheet
  system live on all 17 overlays; browser-smoke verified;
  founder phone validation (the acceptance gate) pending.

### PC-34: Garment extraction & clean rendering
- **Status:** Built and deployed; the access token is
  in and verified. One founder step remains before the
  first live run: add a payment method to the Replicate
  account (the account refuses every run until then —
  see History, 2026-10-27). Then the founder's phone
  check is the ship gate.
- **In plain words:** When a user adds a photo of a
  garment — usually the garment lying on a bed or a
  carpet — the app cuts the garment out of the photo and
  shows that cutout on a clean background on every screen.
  The original photo is never changed and never deleted.
  The feature is built. It cannot run yet, because the
  outside service that does the cutting needs an access
  key (a "token") that only the founder can add.
- **Why it matters:** The background of a photo decides
  how the whole wardrobe looks. Beds and carpets make
  every screen look cluttered, however good the layout
  is. Clean cutouts are also the base for two later
  cards: PC-36 (a photo of a person wearing an outfit
  becomes the separate pieces plus the outfit) and PC-56
  (recognizing the same garment in a different photo).
- **Key terms:**
  - *Segmentation* — the step that decides which pixels
    in a photo belong to the garment and which belong to
    the background.
  - *Render* — the cutout image. The app stores the
    render next to the original photo and displays it
    when it passes the quality gate.
  - *Quality gate* — two automatic checks a render must
    pass before the app displays it. A render that fails
    is never displayed; the app keeps showing the
    original photo.
  - *Provider* — the outside service that runs the
    segmentation model. The provider today is Replicate
    (a service that runs models on its own computers and
    charges per run), running an open-source model named
    BiRefNet.
- **What was decided:**
  - The original photo is retained untouched, always.
    Extraction is a display layer, not a data change.
  - Duplicate detection keeps using the PC-19 perceptual
    hash (a fingerprint of what a photo looks like),
    computed on the original photo. Renders play no part
    in it.
  - Only each item's first photo gets a render in this
    version. The first photo is the only photo any
    screen displays.
  - Provider history: the first choice (2026-10-21) was
    Photoroom, a managed service with a $20-per-month
    minimum covering 1,000 images. The founder chose
    BiRefNet via Replicate on 2026-10-23: pay per use at
    about $0.001 per image and no monthly minimum. At
    our volume the minimum costs more than the usage,
    and the trial (below) showed equal quality.
- **What was built (2026-10-23):**
  - A callable function, `extractGarment`, so the
    provider can be swapped by changing one module
    (`functions/birefnet.js`) and nothing else.
  - The steps: read the original photo; fix its
    orientation in the pixels on the server (a phone
    photo can carry a rotation flag instead of rotated
    pixels, and a rotated render must never pass
    silently); call the provider; run the quality gate;
    store the render at `users/{uid}/renders/` under a
    name hashed from the original's path; record the
    render's location on the photo.
  - The quality gate, layer 1: measurements on the
    cutout's mask (which pixels the model kept), plus a
    shape check that catches a wrongly rotated result.
    Layer 2: a vision model sees the original and the
    cutout side by side (the cutout shown on a magenta
    background) and answers pass or fail, with reasons.
  - The client displays the render when one exists and
    has passed, and the original photo otherwise.
  - Both AI calls (the provider call and the gate's
    vision check) write usage records, like every AI
    call in the app.
- **Evidence:** Trial, 2026-10-22, on the founder's real
  photos. Photoroom ran on 10 photos. BiRefNet ran
  locally on the same photos and more: 14 raw photos,
  20 trial originals. On the items compared head to
  head, quality was equal. On the hardest item —
  sunglasses with translucent lenses — Photoroom washed
  the lenses out and BiRefNet kept them dark, as in the
  source. All 14 raw photos cut cleanly off beds and
  carpets; the only flaws were thin slivers of nearby
  dark objects on the two most cluttered photos. Full
  record: the studio research note on this spike and
  `photoroom-trial/results.md` in the studio files.
- **Costs (measured or quoted, as labelled):** BiRefNet
  through Replicate costs about $0.001 per image,
  quoted, pay per use, no monthly minimum. Photoroom's
  $20-per-month minimum is quoted from its pricing at
  decision time. Running the model on our own servers
  was not chosen; the earlier research record says to
  revisit it only past about 5,000 images per month.
- **Questions for a reader:**
  1. The provider call has never run live. The model
     name (`zhengpeng-7/birefnet`) and the name of its
     image input are unverified against the real
     Replicate service; the smoke test below checks
     them. Do hosted versions of this model differ from
     the local run in any way we should expect?
  2. Layer 2 of the gate spends one vision-model call
     per photo to judge the cutout. Is there a cheaper
     or more reliable signal for "this cutout is wrong"
     that we are missing?
  3. A pay-per-use hosted model can be slow on its
     first call after idle time (a "cold start"). At
     one photo at a time, is that a real problem for a
     consumer app, or a non-issue?
- **What remains, in order:**
  1. The founder adds a payment method to the Replicate
     account (Replicate → Settings → Billing). Until
     then the account refuses every prediction create,
     however the calls are spaced.
  2. Bramble re-runs the pipe tests (SAM 3 and Qwen
     through the spike harness) to confirm creates go
     through.
  3. The founder checks extraction on his phone: add
     one new item with a photo; the clean cutout, right
     way up, is the pass. That check is the ship gate.
- **History:**
  - 2026-10-21 — The founder sets the direction after
    seeing Google Photos' auto-built clothing collection
    and its clean cutouts. The card opens as a research
    spike with his two questions: is this possible for
    us, and what does it cost? He approves the readymade
    route the same day: one provider behind one
    swappable function, the original never destroyed.
  - 2026-10-22 — Research and the trial (see Evidence)
    run. The founder's call: build it, if costs stay
    low. The build lands the same day, dark: the client
    side live, the function waiting for its key.
  - 2026-10-23 — The founder chooses BiRefNet via
    Replicate over Photoroom. The full package is
    built: orientation handling, the two-layer quality
    gate, first-photo scope.
  - 2026-10-24 — A document check catches this card's
    status still reading "Not started," three sprints
    after the build. Status corrected.
  - 2026-10-25 — This card rewritten in the studio's
    shareable-card structure (standards/shareable-cards)
    as the first worked example.
  - 2026-10-25 — A render standard joins the pipeline
    (founder's SAM 3 flow for PC-36, adopted the same
    day): every item view — from a flat photo here, or a
    worn photo there — is normalized to one shape:
    fixed canvas, garment centered, standard margin and
    fill, the cutout transparent over the app's own
    ground. Normalization joins this pipeline when it
    goes live, and the quality gate judges the final,
    normalized render. Deploy note: items already in the
    wardrobe have no renders (extraction has never run),
    so standard views for them are a one-time backfill,
    sized at deploy time.
  - 2026-10-25 — The standard's canvas is set from
    measurement: 4:5, the frame the app's item tiles
    already use; all 69 current photos measured (80%
    already square, median ~0.5 megapixels). The cutout
    is centered, its longest side filling a fixed share
    of the frame, set in the PC-36 prototype.
  - 2026-10-27 — The founder added the Replicate token
    (secret version 1, enabled), and extractGarment is
    deployed: state active, token binding confirmed,
    unauthenticated calls answered 401 (the healthy
    sign). The first live check caught a real defect:
    the pinned model id zhengpeng-7/birefnet does not
    exist on Replicate (its page returns 404, and it
    appears in no listing). The endpoint is now
    sprited/birefnet — a maintained packaging of the
    same MIT model — with the output format pinned to
    a cutout; tests updated, suite green. Remaining
    gate: the founder's phone test (add one new item
    with a photo; the clean cutout, right way up, is
    the pass). The three-experiment plan is
    docs/proposals/IMAGE-PIPELINE-EXPERIMENTS.md.
  - 2026-10-27 — Correction to the entry above: the
    token's value is not a Replicate API token. The
    spike harness's first live calls were refused by
    Replicate (401), and its safe shape diagnostics
    (length and prefix only — the value is never read)
    show what is stored is 238 characters and does not
    start with r8_; a Replicate token is about 40
    characters and starts with r8_. Everything else in
    the chain is ready (function deployed, harness
    live, gate working). Remaining step, the founder's:
    add a new secret version whose value is the token
    from replicate.com/account/api-tokens, then
    Bramble re-checks the shape and re-runs the tests.
  - 2026-10-27 — The founder added secret version 2
    (and disabled version 1). The shape check passes:
    40 characters, starts with r8_, no whitespace —
    the token is a real Replicate token, and the spike
    harness's calls are now accepted as authenticated.
    The pipe tests then caught two mechanics defects,
    both fixed the same evening in the harness and in
    this card's production seam (functions/birefnet.js),
    tests green throughout: (1) community models cannot
    be created through the /models/{owner}/{name}
    endpoint (it returns 404) — creation must name a
    version hash, so the code resolves the model's
    latest version first; this would have broken
    extraction itself on its first live call. (2)
    Accounts with no payment method are throttled on
    prediction creates (429, "burst of 1"); the code
    now waits out the window and retries. Even with
    the retries, every create across two minutes of
    spaced attempts was refused — in practice the
    account creates nothing until a payment method is
    added. That is the one remaining founder step
    (see "What remains"). Until then, extraction
    attempts fail loudly and safely: the original
    photo stays on display.
  - 2026-10-27 — The founder added the payment method.
    The throttle lifted at once; the refusal changed
    to 402 "insufficient credit": Replicate runs on
    prepaid credit, so a payment method alone is not
    enough — credit must also be purchased on the
    same billing page. That purchase is now the one
    remaining founder step; the pipe tests re-run the
    moment it lands (Replicate advises waiting a few
    minutes after purchase before retrying).
  - 2026-10-27 — Credit added; the pipe is proven
    end to end through the spike harness (BiRefNet on
    the Jujutsu Kaisen photo: pixel-exact cutout in
    3 seconds). Extraction itself still awaits the
    founder's first phone adds. Also this evening:
    the founder adopted the review-gate pattern as
    PC-58 — this card's renders gain a review state
    when that card is built (later, if it makes
    sense; see PC-58).

### PC-36: Photo of a person → individual articles + the outfit
- **Status:** BUILT (Sprint 25) — the multi-garment flow is in the code
  (Gemini lists garments → SAM cutout per garment → draft review →
  `finishOutfitParse` saves the outfit). Design validated by the founder
  2026-10-28. Founder phone validation pending — no validation record
  in SHIPPED.md or the sprint folder. The prototype precondition is met:
  PC-34's renders are live (69 normalized renders) and SAM
  3 is proven on the founder's photos.
- **In plain words:** Take one photo of a person wearing
  an outfit — a new photo, or one already on the phone.
  The app finds each garment in the photo, creates a
  wardrobe entry for each one with a clean cutout image,
  and saves the combination as an outfit. The user
  checks the new entries before anything is kept.
  Today the app can only recognize, in such a photo,
  pieces it already knows. This card makes it create
  the pieces.
- **Why it matters:** Adding clothes one by one is the
  app's largest cost to a new user, and it all falls at
  the start, before the app has given anything back.
  One photo the user already owns could do the whole
  job: the pieces enter the wardrobe and the outfit
  arrives with them. Every old outfit photo a user has
  becomes wardrobe plus outfits in one step. This is
  the direct attack on the onboarding problem (UX-14 —
  the card about getting a new user's wardrobe into the
  app without a long setup chore).
- **Key terms:**
  - *Worn photo* — a photo of a person wearing clothes,
    as opposed to a photo of one garment lying flat.
  - *Segmentation* — the step that decides which pixels
    in a photo belong to which garment. (Same term, same
    meaning as in PC-34.)
  - *Render* — a clean cutout image of one garment, as
    PC-34 produces from a flat photo.
  - *Draft article* — a wardrobe entry the app proposes
    from a photo. The user confirms or edits it; a draft
    is never kept silently.
  - *Human parsing* — the branch of image software that
    separates the parts of a person in a photo: each
    garment, the body, the background. This card needs
    it, and it is harder than flat-photo segmentation
    for two reasons: garments overlap each other, and a
    garment changes shape when a body wears it.
- **What was decided:**
  - Prototype before build (founder approved "Option
    A," 2026-10-21): try the capability on PC-34's
    extraction core, judge it on the founder's real
    outfit photos, and size any build only after that
    evidence exists.
  - Nothing lands silently. The build's shape is one
    worn photo → draft articles (clean render plus the
    app's usual descriptive tags) → the user confirms
    or edits → one outfit composed of exactly those
    articles.
  - The acceptance bar is named in advance: Alta (a
    competing wardrobe app) ships this feature today
    under the name Prettify — one selfie in, isolated
    pieces out. A prototype must match that shape
    before the shape counts as proven for us.
- **What exists today:** A function named
  `parseOutfitPhoto` reads a worn photo and matches it
  against pieces already in the wardrobe. It creates
  nothing. The gap between matching and creating is
  exactly this card.
- **Evidence:** The capability exists in production
  elsewhere: Alta's Prettify does it (their own post,
  plus an independent stylist's hands-on report, both
  reviewed in the studio's Alta teardown, 2026-10-24).
  Google Photos also builds a clothing collection on
  its own from photos of the founder wearing clothes
  (founder-reported, 2026-10-21 — the sighting that
  opened this card). What is not yet known: whether a
  readymade service, or a build of our own, reaches
  that quality at our cost. The founder's two questions
  for the shared PC-34/PC-36 research spike stand:
  (Q1) is it possible for us — a readymade solution, or
  one we build as good? (Q2) what does it cost, per
  photo and to maintain?
- **Questions for a reader:**
  1. Which route separates garments on a person most
     reliably today: a dedicated human-parsing model
     that labels every pixel, or a vision model that
     first locates each garment and a segmentation
     model that then cuts each one out?
  2. How much of a partly hidden garment (a shirt under
     an open jacket) can any current method recover —
     and is a partial piece better shown to the user as
     a draft, or refused?
  3. One worn photo becomes several model calls (one
     per garment, plus checks). Is the per-photo cost
     still sane at consumer scale, or does the shape
     need batching?
- **What remains, in order:**
  1. PC-34 goes live (its own card carries that chain:
     token → deploy → smoke test → phone check).
  2. The prototype: run real outfit photos of the
     founder through the extraction core, extended to
     several garments on a person.
  3. The founder judges the prototype against the Alta
     bar. Only then is a build sized, and it enters
     work through a planning walk.
- **History:**
  - 2026-10-21 — The founder files the direction after
    seeing Google Photos' auto-built clothing
    collection and its clean cutouts: parse a worn
    photo into its garments, create the articles and
    the outfit. Option A approved the same day
    (prototype on PC-34's core, judged on his photos).
  - 2026-10-24 — Alta's Prettify is set as the
    acceptance bar (Alta teardown, disposition round).
    At the Sprint 24 planning walk the card is kept;
    the round's vision-input slot went to the smaller
    PC-38 (reference photos in chat).
  - 2026-10-25 — This card rewritten in the studio's
    shareable-card structure (standards/shareable-cards).
  - 2026-10-25 — Research amendment (founder's question;
    report `research_notes/closet-sam3-sam3d.md`): SAM 3
    (Meta, Nov 2025) does the finding step directly —
    prompt it per garment type ("shirt", "trousers") and
    it returns every matching mask in the photo, under a
    license that permits commercial use, hosted at about
    $0.0025–0.005 per image. Recommended prototype shape,
    founder verdict pending: SAM 3 (via fal) finds and
    separates the garments; BiRefNet refines each cutout.
    The parser+boxes assembly stays as the fallback. What
    is unproven: mask quality on layered outfits — the
    prototype on the founder's real photos settles it, as
    chartered.
  - 2026-10-25 — Founder verdict on the SAM research:
    SAM 3D is ruled out, and the flow is adopted in his
    shape: (a) SAM 3 crops each garment out of the photo;
    (b) the crop is mapped to the standard item shape —
    the presentation Google Wardrobe uses for an item:
    isolated, centered, uniformly framed; (c) the same
    standard view is generated for wardrobe items
    generally, so every item presents the same way. The
    render standard is geometry, not a baked background
    (Bramble's design call): fixed canvas shape, garment
    centered, standard margin and fill; the cutout stays
    transparent and the app's surfaces provide the
    ground. This is now the prototype's shape; PC-34's
    renders adopt the same standard. Carried limit: a
    worn photo shows only the visible part of a garment,
    and the render shows what was seen — no silent
    generative completion.
  - 2026-10-25 — The standard's shape, measured on the
    founder's ask: all 69 wardrobe photos measured — 80%
    are already square, median ~0.5 megapixels — and the
    app's item tiles already present every piece in a 4:5
    frame. The standard canvas is therefore 4:5, the
    cutout centered, its longest side filling a fixed
    share of the frame; the exact share is set in the
    prototype. In the same exchange the founder asked why
    BiRefNet is still in this flow at all: it is not
    required here — SAM 3's mask may be enough on its own.
    The prototype tests mask-only against mask-plus-
    BiRefNet through the quality gate; if mask-only
    passes, BiRefNet leaves this pipeline. (BiRefNet
    stays PC-34's engine for flat photos, where it finds
    and cuts in one call.)
  - 2026-10-25 — Virtual try-off research (the founder's
    diffusion question; note research_notes/
    closet-virtual-tryoff.md): purpose-built lightweight
    diffusion models do exactly this step — they are
    called virtual try-off models; TryOffDiff is the best
    measured — but there is no usable route today. Its
    weights are academic-only by license (no commercial
    use), no try-off model has a hosted endpoint on
    Replicate or fal, and self-hosting is an unmeasured
    estimate (~$0.003–0.008 per image). The general
    image-to-image route is the research papers' own
    losing baseline. The deeper problem: the method works
    by inventing the hidden parts of a garment, and this
    catalog's promise is that the picture IS the user's
    piece; even Google's version reportedly ships with a
    'regenerate inaccurate render' button.
    Recommendation (founder verdict pending): extraction
    stays the canonical view; try-off may enter this
    prototype only as a labeled, opt-in second view, and
    only behind two gates — a license-clean model, and a
    pre-set fidelity test on the founder's real garments,
    including a printed-logo piece.
  - 2026-10-25 — Founder verdict: the try-off
    recommendation is adopted as written. Extraction
    stays the canonical view; try-off enters this
    prototype only as a labeled, opt-in second view,
    behind the license gate and the fidelity gate.
  - 2026-10-25 — The founder splits the experiment
    into its own card, PC-57, so it can be tested
    independently of this card and of PC-34; this
    card consumes PC-57's verdict when it lands. If
    the experiment passes, the generated view arrives
    here as a feature written from PC-57's findings.
  - 2026-10-26 — SAM 3 hosting for the prototype
    decided (founder): Replicate, the same API and
    token as PC-34's BiRefNet and PC-57's Qwen —
    checked live, there is still no official Meta
    SAM 3 model there; the community build
    (yodagg/sam3-image-seg, ~$0.0019 per run) is
    enough for a prototype whose real question is
    mask quality on the founder's photos. Caveat:
    community builds can drift or vanish; if SAM 3
    graduates to production, hosting is re-decided —
    the official weights deployed as our own pinned
    Replicate model, or that one call moved to fal
    (~$0.0025–0.005 per image there).
  - 2026-10-27 — This prototype is Experiment 2 in the
    image pipeline experiments plan
    (docs/proposals/IMAGE-PIPELINE-EXPERIMENTS.md):
    test set, steps, and pass bar are written there.
    It runs after Experiment 1 (PC-34's live
    verification) passes, because its finishing step
    is PC-34's pipeline.
  - 2026-10-25 — Two suggestions arrived via the founder
    from a friend, checked the same day: (1) Qwen Image
    Edit for the generated views — it is the first named
    candidate for the gated try-off slot above (hosted
    today at ~$0.02–0.04 per image; might clear the
    license gate through hosted terms — unverified; see
    the try-off note's addendum) and a candidate engine
    for on-model views under PC-49. It changes nothing
    about the canonical extraction view. (2) One-photo
    'what I wore today' logging — already shipped, as
    PC-13's 'Save + log worn today' in the Match-a-photo
    flow (Sprint 14); this card's stronger separation is
    what improves its matching when it lands.
  - 2026-10-27 — First live SAM 3 attempts (spike
    harness, founder's photos). The community build
    yodagg/sam3-image-seg takes its prompt in a field
    named `prompt` (its own error named it, after a
    first attempt sat in "starting" for ~25 minutes
    and then failed validation). With the right field
    it booted — and crashed inside the build on a
    channel mismatch (tensor of 4 channels against 3),
    on a wardrobe product photo. A retry on a clean
    3-channel JPEG (IMG_6949, prompt "sweatshirt") is
    running. If the build fails the same way on a
    clean input, the Replicate community builds are a
    dead end for SAM 3 and hosting goes to the
    graduation options early: our own pinned
    deployment of the official weights, or fal. The
    second community build (visionaix/sam3-1) exposes
    no version to create against through the API.
  - 2026-10-27 — SAM 3 WORKED. The retry on the clean
    JPEG resolved after a long boot (~20 minutes;
    the run itself took 10 seconds, ~$0.002): prompt
    "sweatshirt" on the fitting-room photo returned
    one mask, score 0.67, and the polygon (6,500+
    points) hugs the quarter-zip exactly — collar,
    both sleeves, hem — excluding phone, hand, watch
    and trousers. First hard evidence for Experiment
    2's core question: SAM 3 finds a worn garment.
    Output shape: boxes, polygon coordinates, scores,
    RLE mask strings, and a visualization image —
    polygons are enough to cut with. Five more runs
    fired the same night (trousers on the same photo;
    jacket + trousers on the layered outdoor photo;
    jacket + t-shirt on the noisy store photo). The
    community build's problem is boot latency and
    flakiness, not quality — the case for the
    pre-approved host switch (fal, or our own pinned
    deployment) is reliability. Founder's pipeline
    shape (2026-10-27): a Gemini call lists the
    garments first; SAM runs once per garment type.
    His guiding hypothesis: SAM 3 serves both use
    cases — this parsing and PC-34's single-garment
    cutting — one service instead of three.
  - 2026-10-27 — Batch evidence complete (overlays in
    the spikes folder, visually verified): trousers
    on IMG_6949 (0.96, waistband-to-ankles exact);
    jacket (0.70) + trousers (0.93) on the layered
    Fuji photo — the jacket mask respects the fleece
    collar, excludes the beanie in hand and the top
    beneath, and stops at its hem where the trousers
    begin; the noisy store photo — his black jacket
    and mint tee are both masked tightly (the tee's
    visible strip inside the open jacket included).
    Experiment 2's mask question is answered: SAM 3
    finds worn garments, layered and occluded
    included. NEW PIPELINE FACT: a concept call
    returns EVERY instance (14 "jacket" detections in
    the store photo — racks, mannequin, other
    shoppers). The pipeline needs an instance-
    selection step: two levers, both cheap — the
    Gemini first pass supplies color-attributed
    prompts ("black zip jacket", not "jacket"), and
    a center/size preference picks the main subject's
    instance. OPERATIONS LESSON (paid for once):
    Replicate prunes a finished prediction's output
    quickly — batch 2's masks were lost by polling
    ~90 minutes late; production must persist outputs
    the moment a job completes. (Batch 3 re-ran with
    harvest-at-completion; all JSON saved under
    spikes/sam-results/.)
  - 2026-10-27 — DECIDED (founder, late): SAM 3 is
    the parsing foundation. His reasoning: it is
    good enough on this evidence, and it identifies
    multiple garments from one photo especially when
    told what to detect (the Gemini-first,
    per-garment-prompt shape). The template-method
    arm of the close-out is CLOSED without a
    prototype — SAM answered both use cases (this
    parsing and PC-34's cutting), so the head-to-head
    is moot. One sub-decision remains for build time:
    SAM hosting (community build vs our own pinned
    deployment vs fal).

### PC-37: Trip chat is a full stylist room — outfit suggestions you can add
- **Size:** M
- **Value:** Founder, from an experimenting session
  (2026-10-21): "I treat this trip page as its own
  dedicated chat and you should be able to do whatever you
  want." Today the trip chat only rewrites the packing
  plan, and the plan's ~2 suggested outfits are a closed
  set — ask for more and nothing happens; like one and
  there's no way to keep it. His model: suggest an outfit
  in the trip chat → it gets added to the trip AND to the
  overall list of outfits, tagged with the trip. A default
  plan with a couple of outfits is fine; the incomplete
  experience is having no way to ask for more or to keep
  the ones you like.
- **Scope:** (1) Trip mode gains outfit proposals on
  demand — "suggest more outfits" returns additional,
  distinct outfit suggestions (from the packed pieces; the
  whole-wardrobe scope from the 2026-10-21 fix applies),
  not a silent plan rewrite. (2) Suggestions render in
  chat as outfit cards with a Save/Add action, in the same
  card language as the trip page and normal chat.
  (3) Saving creates the outfit — dedup by hash, like
  saveChatOutfit — tagged with the trip (the outfit model
  already carries a tripId field), so it appears on the
  trip page and in the Outfits list with its trip tag.
  (4) The trip page's outfit section reflects saved trip
  outfits alongside the plan's suggestions.
- **Acceptance:** in the Vancouver chat: "suggest three
  more outfits from what I'm packing" → three outfit
  cards; saving one puts it on the trip page and in
  Outfits tagged Vancouver; asking again produces new
  suggestions, not repeats.
- **Status:** Built 2026-10-21 (the founder pulled it the
  same day it was filed): a dedicated suggestTripOutfits
  tool (suggestions never rewrite the plan), saveable
  outfit cards in trip chat, saves tagged with the trip,
  a "Saved for this trip" section on the trip page, and a
  trip tag in the Outfits list. Founder phone validation
  pending — the card flips when he confirms on device.
  Known v1 limits: an outfit carries one tripId (the same
  combination kept for a second trip links to the first
  save instead of re-tagging), and suggestion memory is
  per-session (chat history is not persisted), so a fresh
  session can re-suggest an older combination — save-time
  dedup still prevents a duplicate outfit. The two bugs
  from the same session — Today's Pick inside the trip
  chat, and a raw-JSON reply — went out as a fix buffer
  earlier that day.

### PC-35: Beginner guide — ways to add clothes (incl. Google Photos)
- **Size:** S
- **Value:** Founder discovery (2026-10-21, verified by doing
  it): Google Photos' wardrobe collection — auto-extracted
  garments on clean grounds, Items/Outfits — saves its images
  to the camera roll, and those upload straight into Closet.
  For a beginner this skips the worst onboarding step entirely
  (photographing clothes on a bed) and the pieces arrive as
  clean cutouts — the look the redesign wants (PC-34).
  Onboarding's core problem is cost front-loaded, value
  back-loaded (UX-14); a guide teaching the cheap paths is
  the cheapest attack on it.
- **Scope:** A short in-app guide, "Ways to add your clothes,"
  reachable in one tap from the wardrobe/Today empty states
  and from the Add flow. Three paths, a few lines each plus
  the action: (1) photograph a piece — the standard flow;
  (2) many at once — bulk add, one photo per piece; (3) bring
  them from Google Photos — open the wardrobe collection,
  save pieces to the camera roll, add them here like any
  photo. Copy stays honest: Closet doesn't connect to Google
  Photos directly; it's a download-then-add path. Founder's
  2026-10-21 screenshots (Items grid, "saved to the Camera
  Roll," sample cutouts on white) are the reference for how
  path (3) actually looks.
- **Acceptance:** a new user with an empty wardrobe reaches
  the guide in one tap, reads it in under a minute, and can
  follow the Google Photos path without guessing a step.
- **Status:** In Sprint 19 (card 3). BUILT 2026-10-24 — guide live from
  the zero card, wardrobe empty state, and capture screen;
  verified in a live guest session.

### NAMING-1: Short-name standard at the data level
- **Problem (founder, 2026-10-23):** outfit titles and shop-item
  titles render as full AI prose sentences ("White bear graphic
  crew-neck tee + The North…", "An off-white running hat with a
  dark green brim…") — wordy, truncated, ugly on cards. Teardown
  evidence (Essembl APK pilot, 2026-10-23): reference apps never
  title cards with prose; descriptions live in detail views.
- **Interim fix shipped 2026-10-23 (fix buffer):** display-layer
  formatters — outfit cards use the stylist look name, else hero
  piece + "+ N more"; shop cards cut the note to a short noun
  phrase. Stored data is still prose.
- **Scope:** give items, outfits, and shop checks a real
  `shortName` at creation time: describeItem and shopCheck return
  a ≤5-word label alongside the description; stylist outfits keep
  lookName as the short name; composer/photo outfits generate one
  at save. One-time backfill for existing docs. Cards/detail
  headers read shortName; full prose stays in detail bodies.
- **Acceptance:** no card in Wardrobe, Outfits, Shop list, or
  Today renders a title longer than ~6 words or ending mid-word;
  detail views keep the full descriptions.
- **Status:** In Sprint 19 (card 4). BUILT 2026-10-24 — shared cap rule
  server + client, minted at every creation path, backfill
  applied (72 docs). Founder phone spot-check pending.

### UX-16: Context-handoff audit — a chat opened from a surface carries that surface's subject (S)
- **Origin:** Founder bug, 2026-10-24: asking the stylist
  about Today's pick went in context-free (the pick was
  DISPLAYED in the chat but never SENT), with the standing
  note: "these kinds of things in general should not happen."
  The instance is fixed (the pick now rides the payload and
  is the iteration base). This card audits the CLASS.
- **Inventory to verify (each entry point: does the subject
  ride the payload?):** Today strip → stylist (FIXED
  2026-10-24, `todayPick`); trip chat → trip context (by
  design, TRIPCHAT-1 ✓); @-references (PC-22 ✓); piece /
  outfit card "ask" affordances if any exist; shop check →
  PC-41 (must carry the check by construction — acceptance
  there covers it); Today "Ask the stylist" button vs the
  chat opened from Wardrobe (no subject — correct for the
  generic room).
- **Acceptance:** every row of the inventory is either
  verified-carrying (with the payload field named), verified
  intentionally context-free, or filed as its own fix;
  results recorded on this card.
- **Audit results (2026-11-23, Sprint 32):** every row verified.
  No fixes filed. Carrying: Today Ask → `todayPick`; trip chat
  → `tripContext`; @-references → `references`; gallery "Build
  a look" and item-page Style button → `references`
  (`articleIds`); shop detail Ask and follow-up "Open in
  stylist chat" → `shopItem`; follow-up sheet Ask (direct
  call) → `shopItem` + `tripContext`; demo chat → `items` +
  `demoWardrobe`; "Not for me" → `rejectedOutfits`. Carrying
  as message text: composer "Dress me" (occasion), Today
  auto-compose (rejection reason), PC-66 add-flow follow-up
  (new piece names). Intentionally context-free: Wardrobe
  chat, chatFab, Stylist tab (generic room, no subject);
  "Surprise me" (the request is the message). No outfit-card
  Ask affordance exists. The Today header chip is navigation
  to Today, not a chat door. One asymmetry, not a gap:
  gallery "Build a look" starts a fresh thread (askDoor);
  the item-page Style button resumes the current thread.
  Guard: `tests/ux16-handoff.test.js` pins every row.
- **Lane:** Stylist. **Effort:** S.
- **Status:** Filed 2026-11-21. In Sprint 32 — AUDITED
  2026-11-23 (built + deployed; awaiting founder phone
  verification). All rows verified. No fixes needed.
- **Status:** Filed 2026-10-24. Competes at the next
  planning walk; the Today instance is already fixed.

### PC-48: Activity + luggage-aware trip planning (M/L)

- **Origin:** Alta teardown P3, saved by the founder
  2026-10-24 (Alta's own trip posts: per-activity planning
  across cities/climates, luggage size as an input, every
  packed item tied to a planned outfit).
- **Problem:** our trips are single-destination-first;
  activities live in free-text notes the planner cannot
  use; nothing respects a luggage constraint.
- **In scope:** activities as structured trip input (a
  short list per leg: e.g. hiking, dinner, work) shaping
  the packing plan; a luggage choice (carry-on / checked)
  capping the plan's volume; packed items stay tied to
  the outfits they serve.
- **Out of scope:** shareable lookbook links (a separate
  privacy decision), multi-city routing beyond legs as
  they exist today.
- **Acceptance:** a trip with activities + carry-on gets
  a visibly smaller, activity-shaped plan vs the same
  trip without them.
- **Lane:** Outfits (trips). **Effort:** M/L.
- **Status:** FIRST ALTERNATE (2026-10-24 walk). Ranked #1
  in the first proposed slate on a Hong Kong deadline that
  turned out not to exist (the in-app trips are test trips —
  founder correction, 2026-10-24). Pull trigger: a real
  trip lands on the calendar (the pre-Canada sprint, if the
  visa lands, is its natural home).

### PC-49: Personal avatar outfit preview (L)

- **Origin:** Alta teardown P3, saved by the founder
  2026-10-24. Alta's breakout surface (outfits rendered
  on a personal avatar). Ranked last by the teardown on
  purpose.
- **Problem it would solve:** seeing a pick "on you"
  before wearing it. Against it: reviewers in both
  directions call Alta's an impression, not fit; body-
  photo sensitivity; worst fit-to-effort ratio today.
- **In scope (when the trigger fires):** a design spike
  only — what an honest, labeled "impression, not fit"
  preview would take with our extraction stack.
- **Out of scope:** any build before the spike; marketing
  it as fit evidence, ever.
- **Acceptance:** the spike returns a go/no-go with the
  honesty labeling designed in.
- **Lane:** Stylist + Outfits. **Effort:** L.
- **Status:** Parked — SHELVED by founder decision
  2026-11-23. Essembl shipped "See it on you" (v1.0.3,
  Nov 19) and the founder's call was still no: it is a
  complicated feature, the app is reasonably feature-rich,
  and the focus now is polishing the existing experience —
  ease of use and feature discoverability. The old trigger
  (PC-34 live + PC-36 verdict) is superseded. Revisit when
  the polish/discoverability phase has shipped and the
  founder re-opens new-feature work, or if on-model preview
  becomes table stakes in the competitor set.
- **Watch note (2026-10-25, SAM research —
  `research_notes/closet-sam3-sam3d.md`):** SAM 3D
  (single photo → a 3D mesh of an object or a body) is
  the named tool if this spike ever needs a real 3D
  view of a piece. It does not dress a body — try-on
  imagery is a generative technology, not this — and its
  garment quality is unevaluated. Revisit trigger: this
  spike's design work actually calls for a rotatable 3D
  view.

### PC-55: Web Share Target — photos from the share sheet (M)

- **Origin:** Split out of PC-54 during its Sprint 24 build
  (2026-10-24), on the evaluation recorded here.
- **Problem:** the real phone gesture for "I found a photo"
  is the system share sheet. PC-54's Paste button covers
  Android Chrome's clipboard read; iOS offers no clipboard
  read at all, so on iPhone the only frictionless door is
  Share → Closet.
- **Evaluation (2026-10-24):** the app has a manifest but NO
  service worker. A share target needs the manifest field
  (POST, multipart) PLUS a service worker to receive the
  POST, stash the file, and redirect into the app — and a
  service worker is new infrastructure for this app
  (update lifecycle, cache versioning, offline behavior),
  an important invisible that deserves its own design
  pass, not a bolt-on inside an S card. Platform truth:
  share targets surface only for installed PWAs, and iOS
  support is recent and partial — the payoff is real but
  narrower than the spec's promise.
- **In scope (when pulled):** a service-worker design note
  first (what it caches, how updates ship, how it can
  never serve a stale app), then the share_target field
  receiving an image into the same routing as paste
  (chooser: add or check).
- **Revisit trigger:** service-worker infrastructure gets
  pulled for any other reason (offline, install polish),
  or the founder's phone use shows screenshot → Photos →
  upload is a recurring friction.
- **Status:** Filed 2026-10-24 from the PC-54 split.
  Enters work only via a planning walk.

### PC-73: Outfit object + save-from-chat + history list (L)

- **Origin:** Outfit-as-first-class-object epic, sliced at the Sprint 32
  planning walk (2026-11-23).
- **Problem:** recommendations are bare text — nothing persists as an
  outfit, so there is no history, no worn tracking, no object to
  favorite or search.
- **In scope:** the Outfit object `{ items, source, occasion, weather,
  createdAt }` (DATA_MODEL.md join key already decided); save a stylist
  pick from chat; a history list of saved outfits.
- **Out of scope:** worn flags/ratings (PC-74), manual builder (PC-75),
  favorites/search/worn-calendar (PC-76).
- **Done looks like:** a pick saved from chat appears as an Outfit in
  the history list with its items, occasion, and weather.
- **Lane:** Stylist + Outfits. **Effort:** L.
- **Status:** Filed 2026-11-23. Parked — new-feature work waits for the
  post-polish phase.

### PC-74: Worn flags + two-sided ratings on outfits (M)

- **Origin:** Same epic slice as PC-73.
- **Problem:** the app never learns whether a pick was worn or liked;
  the prediction-vs-outcome delta (the compounding asset for taste)
  does not exist.
- **In scope:** user flags worn / not worn on a saved outfit; user
  rates 0–10 + a descriptive opinion; the app gives its own quality
  score/suggestion on the same outfit; confidence at recommendation
  time ("8/10 because…") vs reflection after the fact.
- **Done looks like:** a worn outfit carries the user's rating +
  opinion and the app's reflection; the delta is stored as a labeled
  example.
- **Effort:** M.
- **Status:** Filed 2026-11-23. Parked — post-polish phase.

### PC-75: Manual outfit builder (M)

- **Origin:** Same epic slice as PC-73.
- **Problem:** the user cannot combine items into an outfit by hand —
  only the stylist can create outfits.
- **In scope:** user picks items into an Outfit by hand, same object,
  source=manual.
- **Done looks like:** a hand-built outfit saves and appears in history
  alongside stylist picks.
- **Effort:** M.
- **Status:** Filed 2026-11-23. Parked — post-polish phase.

### PC-76: Outfit favorites, search, worn-calendar (M)

- **Origin:** Same epic slice as PC-73.
- **Problem:** once outfits exist, there is no way back to them — no
  favorites, no search, no worn-on-which-day view.
- **In scope:** favorite an outfit; search history; a worn-on-which-day
  calendar/view.
- **Depends on:** PC-73 (the object), PC-74 (worn flags).
- **Effort:** M.
- **Status:** Filed 2026-11-23. Parked — post-polish phase.

### PC-77: First-paint layout shift — hero CTAs + Today flash (S)

- **Origin:** UI-unslop round-2 findings, 2026-11-08.
- **Problem:** hero CTAs render side-by-side then reflow to stacked;
  the app briefly flashes the catalog hero before Today renders.
- **Done looks like:** first paint matches the settled layout; no hero
  flash on load.
- **Effort:** S.
- **Status:** Filed 2026-11-23.

### PC-78: Empty-state card's blank sage-green panel (S)

- **Origin:** Round-2 findings, 2026-11-08.
- **Problem:** the empty-state card's left panel is a large blank
  sage-green block with no illustration — reads like a missing image.
- **Done looks like:** the panel carries an illustration, or the layout
  no longer reads as a missing image.
- **Effort:** S.
- **Status:** Filed 2026-11-23.

### PC-79: Modal title style split (S)

- **Origin:** Round-2 findings, 2026-11-08.
- **Problem:** big serif titles in modals vs small-caps sans titles in
  bottom sheets — pick one.
- **Done looks like:** one title style across modals and bottom sheets.
- **Effort:** S.
- **Status:** Filed 2026-11-23.

### PC-80: Sample pick card — murky photo, ragged labels (S)

- **Origin:** Round-2 findings, 2026-11-08.
- **Problem:** the sample pick card's jeans photo is murky in dark mode
  and blends into the card; photo labels wrap raggedly to two lines.
- **Done looks like:** the photo reads in dark mode; labels sit on one
  line.
- **Effort:** S.
- **Status:** Filed 2026-11-23.

### PC-81: "Start fresh" and "Set location" icons sit high (S)

- **Origin:** Round-2 findings, 2026-11-08.
- **Problem:** the ↻ and pin icons sit a touch high (G1 .ic-sm vertical
  alignment).
- **Done looks like:** both icons align with their text.
- **Effort:** S.
- **Status:** Filed 2026-11-23.

### PC-89: Blocked intents return action cards, never bare refusals (M)

- **Origin:** Founder's own chat-thread review, 2026-11-21 (P1
  cluster, "give the stylist hands"). PC-83 fixed one instance
  (attached shop item judged instead of deflected); the general
  rule was never filed.
- **Problem:** when the stylist cannot do what was asked, it
  answers with a bare refusal and the thread dead-ends. The
  founder hit this twice in one thread ("add it to the wardrobe
  and create outfit with that" → two refusals).
- **In scope:** enumerate the blocked intents (no photo attached,
  no matching piece, out-of-scope ask, …) and give each an
  action card or deep link (attach a photo, open the capture
  flow, open the relevant surface) instead of a refusal.
- **Done looks like:** a blocked ask returns a card the user can
  act on; no bare "I can't do that" ends a thread.
- **Effort:** M.
- **Status:** Filed 2026-11-25 (Sprint 35 walk, alternate #1).

### PC-92: Today keeps orphan cards for deleted items (S/M) — issue #157

- **Origin:** Weekly QA Round 1, 2026-11-23, parked as P2-8.
  Round 3 (Fri Nov 27) probes the Today area in depth.
- **Problem:** a deleted QA trip and a deleted QA shop check
  still showed on Today after deletion and reload — orphan
  cards for things that no longer exist.
- **In scope:** Today drops cards whose trip / shop check /
  item no longer exists (or hides them until the source
  returns).
- **Done looks like:** deleting a trip or shop check removes
  its Today card on the next render; no orphan cards.
- **Effort:** S/M.
- **Status:** Filed 2026-11-25 (Sprint 35 walk, alternate).
  Tested 2026-11-25 (Round 3): PASSES — deleted the QA Test — Tahoe
  trip; Today dropped its trip card immediately, still gone after
  reload. No orphan cards. Close at the next planning walk unless
  kept as regression cover.

### PC-99: Most Cloud Functions still run retired nodejs20 and cannot be updated (S/M) — issue #164

- **Origin:** PC-96 audit (`scripts/verify-function-secrets.js`),
  2026-11-26. Google retired nodejs20: any update to a nodejs20
  function fails with INVALID_ARGUMENT, including a secret bind.
- **Problem:** 19 of 21 deployed functions still run nodejs20
  (parseOutfitPhoto, shopCheck, standardizeItem, reflectOutfit,
  advanceParsesHttp, approveStandardization, listOutfitParses,
  discardOutfitParse, spikeRun, fetchLinkItem, extractGarment,
  startOutfitParse, finishOutfitParse, retryOutfitGarment,
  critiqueOutfit, describeItem, planPacking, pollOutfitParse,
  rejectStandardization). The Nov 21 migration set nodejs22 in
  `deploy-update.js`, but only functions redeployed since then
  moved. The next fix to any of the 19 will fail at deploy time
  until its runtime is bumped — the PC-96 trigger patch hit
  exactly this wall and had to ride the bump in the same call.
- **In scope:** redeploy each remaining function via
  `deploy-update.js` (no code change; the script already PATCHes
  `runtime: "nodejs22"`), verifying each lands ACTIVE on
  nodejs22; re-run the audit to zero mismatches. The in-flow
  functions (extractGarment, standardizeItem, parse functions)
  bump inside Sprint 37's own deploys and do not wait for this
  card. (Update 2026-11-26: standardizeItem bumped in Sprint 37;
  18 of 21 remain on nodejs20.)
- **Done looks like:** the audit reports zero retired runtimes
  across the fleet.
- **Effort:** S/M.
- **Status:** Filed 2026-11-26 (PC-96 audit). Next planning walk.

### PC-112: Today shows no weather label (S/M) — issue #177

- **Origin:** QA Round 11 (2026-12-11, Friday weekly round,
  scope Today). Home shows the greeting and the pick, but no
  temperature, forecast, or conditions anywhere. Weather
  exists only as a chip on trip detail.
- **Problem:** DESIGN.md's Today anatomy specs "a serif
  greeting (Display) + the weather label; then the pick", and
  the core journey says "Open Today → the pick and the
  weather show". Cause proven from the code
  (2026-12-11): `renderToday()` creates the chip hidden
  (`wchip.hidden = true`) and only unhides it when
  `getWeatherSummary()` resolves a summary; that needs coords
  from `getUserPosition()`. With no cached coords (24 h) and
  geolocation unavailable or denied, it resolves null — the
  cloud browser's permanent state, and the one lifetime ask
  (`closet.locAsked.v1`) is consumed after the first prompt,
  then never asked again. There is no fallback: no stored home
  location, no default city, and no "Set location" affordance
  on Today itself (the only door lives in the context sheet).
  Caveat: the founder's phone state is unconfirmed — his
  phone may have location granted. The phone check is still
  open.
- **In scope:** give Today a weather label in the no-location
  state — a saved home location or default, a visible "Set
  location" affordance on Today, or surfacing the denied
  state — so the label the design specs is actually there.
  The label must match the stylist's WX-1 weather context.
- **Done looks like:** opening Today shows the weather label
  (or a clear path to enable it) with no prior location
  action in the browser.
- **Effort:** S/M.
- **Status:** Filed 2026-12-11 (Round 11). Issue #177.
  Investigation complete the same day — cause proven from
  code. In Sprint 42 — **SHIPPED 2026-12-11** (client only:
  the chip becomes a tappable "Set location" door when no
  location is available and shows the weather once the
  location settles; 8 tests; hosting release
  `1797029846899000`, live markers verified). Retest
  2026-12-11 (Round 12): PASS — the chip reads "Set
  location", visible and tappable. Caveat (parked P2):
  tapping it in the cloud browser only yields the toast
  "Couldn't get your location" — no manual-entry fallback
  when geolocation is unavailable. VERIFIED. Retest 2026-12-11 (Round 12): PASS — the chip
  reads "Set location", stays visible and tappable. A tap
  yields only the toast "Couldn't get your location." (the
  cloud browser blocks geolocation; no manual-entry fallback
  is offered — parked as a P2 in the Round 12 report).

### PC-113: Outfit dialog shows a broken "Outfit photo" image (S) — issue #178

- **Origin:** QA Round 11 (2026-12-11). The Nov 25 outfit's
  dialog ("Burgundy yellow + Brown corduroy") shows a broken
  "Outfit photo" image twice, while the piece thumbnails in
  the same dialog load fine.
- **Problem:** proven from code + live data (2026-12-11).
  `renderOutfitDetail()` renders `o.photoUrl` as an `<img>`
  with no `onerror` fallback at all — unlike item photos,
  which go through `showDisplayPhoto` and the PC-107
  placeholder chain. The Nov 25 outfit's `photoUrl` is the
  sweatshirt's deleted crop
  (`outfit-photos/1795634499576-outfit-crop.jpg`) — the
  Storage object is gone (PC-107 data loss; the URL returns
  403, re-confirmed 2026-12-11). The outfit photo died with
  the sweatshirt's files. The single render site is
  `renderOutfitDetail()`; the "twice" is QA's observation
  and the fallback fix covers it regardless. Note: re-adding
  the sweatshirt photo does NOT repair this — the outfit
  points at the old crop path, which a re-add will not
  recreate.
- **In scope:** give the outfit photo the same missing-photo
  treatment as item photos (retry → named placeholder),
  and/or re-derive the outfit photo from its pieces when the
  stored URL is dead.
- **Done looks like:** the Nov 25 outfit's dialog shows a
  named placeholder (or the pieces) instead of a broken
  image; no broken image anywhere an outfit photo is shown.
- **Effort:** S.
- **Status:** Filed 2026-12-11 (Round 11). Issue #178.
  Investigation complete the same day — cause proven from
  code + live data. In Sprint 42 — **SHIPPED 2026-12-11**
  (client only: the outfit photo retries once, then shows
  the named placeholder; 5 tests; hosting release
  `1797029846899000`, live markers verified). The Nov 25
  outfit's stored URL stays dead — the dialog now shows the
  placeholder instead of a broken image. Retest 2026-12-11
  (Round 12): PASS — the Nov 25 outfit dialog shows the
  named "Photo missing" placeholder, and the outfit card
  thumbnail shows the same. No broken-image icon in either
  place. VERIFIED.

### PC-114: Typed name at upload is overridden by the AI label (M) — issue #179

- **Origin:** QA round, 2026-12-11 (Sprint 42), scope
  capture. Round 12: "QA Navy Test Tee R12" was typed, but
  the card caption AND the detail heading both show the AI
  label "Navy crewneck tee". The typed name survives only
  in the edit field, button/alt text, and search.
- **Problem:** proven from code (2026-12-11). The
  single-add save writes `name: <typed>` but `shortName:
  ai.shortName || capShortName(<typed>)` — the AI label
  wins whenever a suggestion exists. Every display surface
  reads `item.shortName || item.name` (NAMING-1), so the
  typed name never shows on a visible heading. Worse, the
  later describeItem heal path overwrites BOTH `name` and
  `shortName` from the AI unconditionally, so even the
  stored typed name can be replaced. Bulk adds have no
  typed name, so they keep AI names by design — no change
  there.
- **In scope:** at single-add save, the typed name wins for
  the card label too (typed → shortName when the user typed
  one); the heal path must not overwrite a user-set name.
  A user-set marker (e.g. `nameSource`) is the honest way
  to tell the heal what it may touch.
- **Done looks like:** typing a name at upload shows that
  name on the card caption and in the detail heading, and a
  later AI heal does not replace it.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 12). Issue #179.
  Investigation complete the same day — cause proven from
  code. In Sprint 43 — **SHIPPED 2026-12-11** (typed name
  wins for the card label at single-add save; `nameSource`
  recorded on every save; the heal never overwrites a
  user-set name; hosting release `1797036156462000`, live
  markers verified). Retest 2026-12-11 (Round 13): PASS —
  typed "QA R13 Typed Name" shows on the card caption, the
  detail heading, and the edit field at once and after the
  heal (~3 and ~6 min later); the AI label never overwrote
  it.

### PC-117: Dark-color detection collapses navy and red to black (M) — issue #192

- **Origin:** QA round, 2026-12-11 (Sprint 43), scope
  capture. Round 13 retest: a navy photo detected black
  #112233 and a red photo detected black #221111, so the
  grounded auto-name said "Black" for both (PC-115 retest
  failure) and the color-agreement duplicate check agreed
  (PC-116(a) false warning).
- **Problem:** the Sprint 43 fixes (PC-115 name grounding,
  PC-116 color agreement) both sit on top of the measured
  color — and the measured color is wrong for dark colors.
  Dark navy and dark red both collapse to the "black"
  family, so every layer above the detection inherits the
  error. Cause PROVEN from code + computation (2026-12-11,
  Sprint 44 build): `dominantColor` is fine — it returns
  genuine garment pixels. The collapse is in
  `nearestFamily` (`functions/palette.js`): the OKLCH
  distance lets lightness dominate, and the hue term is
  weighted by the *minimum* chroma — black's chroma is
  near zero, so the hue that distinguishes navy from black
  is weighted away and black wins on lightness alone. Fix:
  for a dark chromatic target (L < 0.35, C ≥ 0.02), take
  the darkest chromatic palette entry within 45° of the
  target's hue — a very dark blue is navy, a very dark red
  is burgundy.
- **In scope:** the measured color must distinguish dark
  navy from black and dark red from black, so the grounded
  name and the color-agreement check see the real color.
  Fix in the detection layer, not in the name repair or
  the duplicate gate.
- **Done looks like:** a navy photo detects as navy (the
  name says navy, not black); a red photo detects as a red
  — burgundy for a very dark red, the correct shade name;
  a red tee does not warn as a duplicate of a navy tee;
  the same piece twice still warns.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 13). Issue #192.
  In Sprint 44 — **SHIPPED 2026-12-11** (dark chromatic
  targets take the darkest chromatic entry within 45° of
  their hue: #112233 → navy, #221111 → burgundy;
  `describeItem` redeployed, hosting release
  `1797037796929000`, live markers verified). Retest
  2026-12-11 (Round 14): PASS — navy photo named "Navy
  crew-neck t-shirt" (detected navy #112233), red photo
  named "Burgundy crew-neck t-shirt" (detected burgundy
  #221111); neither said black.

### PC-115: Auto-naming produces wrong, self-contradictory names (M) — issue #180

- **Origin:** QA round, 2026-12-11 (Sprint 42), scope
  capture. Round 12, two cases: a navy photo got the name
  "Dark brown crew-neck tee" while its own color was navy
  #112233 and its own description said "solid dark navy
  blue"; a red tee was named "Brown crew-neck t-shirt".
  Bulk adds keep these wrong names silently.
- **Problem:** proven from code (2026-12-11). The name and
  description both come from one Gemini response
  (`functions/describe.js` prompt asks for name +
  short_name + description), while the color comes from
  pixel analysis (dominantHex via the upload palette) —
  computed independently, with no consistency check
  anywhere. The model itself produced the contradiction:
  its name said "Dark brown" while its own description said
  "solid dark navy blue".
- **In scope:** ground the name in the measured color —
  pass the measured dominant color into the naming call
  and/or repair a mismatched color word server-side, so a
  name can no longer contradict the item's own color and
  description.
- **Done looks like:** the auto-name's color word agrees
  with the measured color and with the description on every
  add, single and bulk.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 12). Issue #180.
  Investigation complete the same day — cause proven from
  code. In Sprint 43 — **SHIPPED 2026-12-11** (measured
  dominant color passed into every `describeItem` call;
  server grounds the prompt and repairs a mismatched
  leading color word; `describeItem` redeployed on
  nodejs22; hosting release `1797036156462000`, live markers
  verified). Retest 2026-12-11 (Round 13): FAIL — the "Dark
  brown"/"Brown" words are gone, but navy and red photos
  are both still named "Black" (detected black #112233
  navy, #221111 red). No self-contradiction — the name
  agrees with its own detected color — but the detection
  itself collapses dark navy and dark red to black. Root
  cause filed as PC-117. Retest 2026-12-11 (Round 14,
  through the PC-117 fix): PASS — both names agree with
  their detected colors and descriptions (navy/navy;
  burgundy/burgundy), and the color word is now correct
  against the photo.

### PC-116: Duplicate detection flags nearly every upload (M) — issue #181

- **Origin:** QA round, 2026-12-11 (Sprint 42), scope
  capture. Round 12: flagged every test upload, including
  clearly different-colored items; the bulk guard flagged
  both files as duplicates of a single item. Warning, not a
  block — but it fires so often it adds friction to the core
  capture journey.
- **Problem:** proven from code (2026-12-11) — two
  detectors, both color-blind. The single-add dialog is the
  embedding detector (`findEmbeddingDupe`, cosine >= 0.85
  on the cutout render embedding): same-category basics
  (two crew-neck tees) score high regardless of color, and
  the code comment already concedes similar-but-different
  garments are indistinguishable at this threshold. The
  bulk guard is the pHash detector
  (`findQueuedDupes`): `computePHash` converts to
  grayscale before hashing, so color is discarded entirely
  — a red tee and a navy tee with similar shape/layout hash
  the same.
- **In scope:** the proposal must agree on color as well as
  shape — a color-agreement requirement on the embedding
  proposal, and/or a color-aware pHash for the bulk guard —
  so the warning fires on likely-same pieces, not on every
  plain tee.
- **Done looks like:** uploading a clearly different-colored
  piece shows no duplicate warning; uploading the same
  piece twice still warns.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 12). Issue #181.
  Investigation complete the same day — cause proven from
  code. In Sprint 43 — **SHIPPED 2026-12-11** (all three
  duplicate detectors require primary color families to
  agree; unknown on either side never blocks; hosting
  release `1797036156462000`, live markers verified).
  Retest 2026-12-11 (Round 13): SPLIT — (a) FAIL: a clearly
  red tee still fires the duplicate warning against a navy
  tee ("PHOTO ALREADY ON FILE?"); (b) PASS: the same navy
  photo twice still warns. Likely shared root cause with
  PC-115 (both photos detect as black); filed as PC-117.
  (Note: a Round 12 retest line that sat here described
  PC-113's placeholder, not this card — removed in the
  Round 13 closeout.) Retest 2026-12-11 (Round 14,
  through the PC-117 fix): MIXED — (a) PASS: a red tee
  uploaded while a navy tee exists fires no warning; (b)
  FAIL: the same navy photo twice fires no warning
  either, creating a silent duplicate (only a post-hoc
  toast). Regression against Round 13, where (b) warned;
  cause unproven from the pass. In Sprint 45 — **SHIPPED
  2026-12-12** (hash-first at the decision point on all
  three upload paths via `ensurePhotoHashes`; stash
  failures reported instead of swallowed; a
  color-suppressed match is logged as `dupeSuppressed`;
  hosting release `1797105043312000`, live markers
  verified). Retest 2026-12-12 (Round 15): PASS — (b)
  the same navy photo twice fires "PHOTO ALREADY ON
  FILE?" again; (a) the burgundy tee against the navy
  tee stays quiet; the bulk guard flags the navy file.
  Both halves verified.

### PC-114: Typed name at upload is overridden by the AI label (M)

- **Origin:** QA round, 2026-12-11 (Sprint 42), scope capture.
  A name typed at upload ("QA Navy Test Tee R12") is
  overridden on both visible headings: the wardrobe card
  caption AND the item detail heading both show the AI label
  ("Navy crewneck tee"). The typed name survives only in the
  edit field, button/alt text, and search. Round 11's split
  (card showed the typed name, detail showed the AI label)
  has changed — now both show the AI label. Affects every
  add.
- **Problem:** the add flow asks for a name, then displays
  a different one. The user cannot tell from the card or the
  detail page which name the item actually carries, and
  failure toasts name the piece by the AI label too.
- **In scope:** the name the user types at upload becomes
  the displayed name on the card and the detail heading; the
  AI label is the fallback only when the user types nothing.
- **Done looks like:** type a name at upload → the card and
  the detail heading show that name; toasts name the piece by
  the typed name.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 12).

### PC-115: Auto-naming produces wrong, self-contradictory names (M)

- **Origin:** QA round, 2026-12-11 (Sprint 42), scope capture.
  A single large-photo add suggested "Dark brown crew-neck
  tee" while its own Color was navy #112233 and its
  description read "solid dark navy blue". A bulk add named
  a hue-rotated red tee "Brown crew-neck t-shirt". Bulk adds
  silently keep these wrong names; nothing flags the
  contradiction between the name and the detected color.
- **Problem:** the name is the piece's identity everywhere
  (cards, headings, toasts, search). A wrong name that
  contradicts the item's own color data misleads the user
  and persists unless the user catches it by hand.
- **In scope:** the suggested name must agree with the
  detected color and description; a name/color contradiction
  gets flagged or the name falls back to the color-derived
  label.
- **Done looks like:** a navy photo never gets a "brown"
  name; a red photo never gets a "brown" name; bulk adds
  surface wrong names for review instead of silently keeping
  them.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 12).

### PC-116: Duplicate detection flags nearly every upload (M)

- **Origin:** QA round, 2026-12-11 (Sprint 42), scope capture.
  Round 12 flagged every test upload, including clearly
  different-colored items: the navy WebP flagged against
  "Brown crew-neck t-shirt" (prior rounds: the White
  crew-neck); the bulk guard flagged both files as
  duplicates of a single item ("2 photos look like pieces
  already in your wardrobe: 'QA Navy Test Tee R12', 'QA Navy
  Test Tee R12'"). It is a warning, not a block ("Upload
  anyway" / "Skip them"), but it fires so often it adds
  friction to the core capture journey.
- **Problem:** a warning that fires on nearly every upload
  trains the user to dismiss it, so a real duplicate slips
  through with the noise. The bulk guard naming one item
  twice also misdescribes what matched.
- **In scope:** tighten the match so clearly different
  colors and shapes do not flag; the bulk guard must name
  each match distinctly, one per file.
- **Done looks like:** a navy tee does not flag against a
  brown or white tee; the bulk guard lists distinct matches
  per file; a real duplicate still flags.
- **Effort:** M.
- **Status:** Filed 2026-12-11 (Round 12).

### PC-118: Today worn banner stays stale after logging worn from the stylist sheet (S)

- **Origin:** Weekly QA round, 2026-12-18, scope chat/stylist.
  Round 16 (also parked as a P2 in Round 15, 2026-12-12;
  reproduced again, so it files now). "Wore it today" on a
  stylist pick logs the wear, but closing the stylist sheet
  back onto Today still shows the previous wear ("Wednesday,
  Nov 25 you wore: …"). The banner updates only after
  navigating away and back (Wardrobe → Home).
- **Problem:** proven from code (2026-12-18). The chat
  wear-logging path (`logWearForOutfit`) and both its success
  callbacks (outfit-card "Wore it today", worn-proposal
  "Log as worn") re-render the chat and save the thread, but
  never call `maybeRenderToday()`. Today re-renders only on
  `switchView("today")` or a visibility change, so the wear
  card (`renderTodayThread`) keeps its pre-log state while
  the sheet was open over it. The Today pick's own "Wear
  this" path updates the card immediately (Round 11), so the
  two log-worn paths disagree.
- **In scope:** after a successful chat wear log, refresh
  Today the same way other mutations do (`maybeRenderToday()`
  or equivalent), covering both the outfit-card and the
  worn-proposal paths.
- **Out of scope:** the wear card's design, truncation, or
  rating flow; wear logging from Today or Outfits (already
  refresh).
- **Done looks like:** log a pick as worn in the stylist
  sheet, close the sheet onto Today, and the banner reads
  "Today you wore: <outfit>" with no navigation in between.
- **Effort:** S.
- **Status:** Filed 2026-12-18 (Round 16, P1). Awaiting a
  planning walk.

### PC-119: Stylist keeps repeating the same pants+shoes pairing (M)

- **Origin:** Weekly QA round, 2026-12-25, scope trips.
  Round 17's smoke pick ("AUTUMNAL EASE": Olive green plaid
  flannel shirt + Brown corduroy five-pocket pants + White
  sneakers) repeats the Brown corduroy five-pocket pants +
  White sneakers pairing for the fourth consecutive QA pick.
  Round 16 (2026-12-18) parked this as a P2 — the same
  pairing in three consecutive picks, one duplicating the
  saved outfit "Espresso Cord" without the stylist noting
  the repeat — with "monitor; one conversation is thin
  evidence." A week later, in a fresh ask, it repeats again.
- **Problem:** the stylist converges on one bottom+shoes
  core and varies only the top. The wardrobe holds 72
  pieces; picks that recycle the same core read as the
  stylist not knowing the wardrobe, and a repeated saved
  combination passes without comment.
- **In scope:** recent-pick awareness in the stylist pick
  path — penalize or rotate bottom/shoes pairings used in
  the last few picks (and saved outfits) unless the user
  asks to keep them; note it when a pick repeats a saved
  outfit's combination.
- **Out of scope:** the pick's scoring/confidence display;
  trip packing outfit options; manual outfit building.
- **Done looks like:** three consecutive casual asks on
  different days do not all share the same pants+shoes
  pairing; a pick that repeats a saved combination says so.
- **Effort:** M.
- **Status:** Filed 2026-12-25 (Round 17, P1). Awaiting a
  planning walk.
