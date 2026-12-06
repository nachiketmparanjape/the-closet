# Closet — AI wardrobe stylist

> **Purpose:** ORIENT — a stranger understands what Closet is, and that it is live, in 60 seconds.
> **Earns its place if:** a cold reader can tell what the app is and open the live app from here.
> **Owner:** Bramble. **Status:** living.
> **Last verified:** 2026-12-06, against the live app URL (200) and the repo state.

**Live app: https://closet-404e9.web.app**

## The idea

Your wardrobe, catalogued — and a stylist that already knows what's in it.

Closet turns the clothes you own into a searchable photo catalog, then helps
you decide what to wear: tell it the occasion and the weather, and it suggests
outfits built only from pieces you actually have. No store, no generic
fashion advice — just your clothes, organized, and the morning decision made
easier. (Shop check is a decision aid for a possible buy, not a store: it
judges a candidate against the wardrobe you already own.)

It's also a learning project: the app is built in small, shippable increments
("paper cuts") inside a one-person studio system, and the product thinking
lives in [`docs/`](docs/).

## What the current version does

- **Photo catalog** — add pieces with up to 4 photos each (front, back,
  detail); the first photo is the cover. Bulk upload for batch cataloguing.
- **AI descriptions at upload** — the cover photo gets a name, description,
  category, canonical-palette colors, pattern, fit, fabric guess, formality,
  warmth, parent brand, subtype, and style tags from a vision model via a
  backend proxy; you confirm or edit before saving.
- **Full piece management** — edit everything anytime (AI suggestions are
  replaceable, your edits are untouchable); delete a piece and all its
  photos go with it.
- **Conversational stylist** — describe the occasion and weather in chat and
  get outfit picks from your actual wardrobe, judged against a styling
  rubric (color theory, formality, weather, proportion, occasion) with
  per-dimension scores.
- **Outfit loop** — save outfits (edits version, originals kept), log wears
  with one tap, rate 0–10, get an honest reflection; durable style
  preferences are learned from repeated patterns with your explicit
  confirmation, and per-article wear stats accumulate automatically.
- **Today home** — the morning pick, one outfit for today, with a "you wore"
  line for the day.
- **Trips** — trips with legs and a packing list, a trip stylist room, and
  packing-plan tools.
- **Shop check** — score a candidate buy 0–10 against the real wardrobe,
  flag near-duplicates, suggest outfits from pieces you own; checks save
  with a follow-up chat.
- **Style tags and "Your vibe"** — 12 vibe tags on pieces; the learned
  taste profile shows your top 3 vibes in Settings once it has enough
  evidence.

## Product docs

The product thinking lives in [`docs/`](docs/) and evolves with the app:
[VISION.md](docs/VISION.md) (what v1 is), [PRODUCT.md](docs/PRODUCT.md)
(capabilities + research decisions), [DATA_MODEL.md](docs/DATA_MODEL.md)
(the Firestore data model), [BACKLOG.md](docs/BACKLOG.md),
[SHIPPED.md](docs/SHIPPED.md), and per-sprint plans in
[`docs/sprints/`](docs/sprints/).

## Tech stack

- **Hosting:** Firebase Hosting (auto-deploys from `main` via GitHub Actions)
- **Auth:** Firebase Authentication (anonymous-first; Google sign-in optional)
- **Database:** Cloud Firestore — `users/{uid}/items/{itemId}`
- **Storage:** Firebase Storage — `users/{uid}/items/{itemId}/{file}` (images, ≤ 10 MB)
- **On-device ML:** none — canvas color sampling only, in the browser (the
  TensorFlow.js / MobileNet category guess was removed 2026-10-15; the
  vision call runs server-side)

## Repo layout

| Path | What it is |
|---|---|
| `public/index.html` | The built app (single file, exported from the app builder) |
| `firebase.json` | Firebase project config (Hosting + Firestore rules) |
| `firestore.rules` | Database security rules — users can only read/write their own items |
| `storage.rules` | Storage security rules — owner-only image uploads under 10 MB |
| `.github/workflows/` | CI/CD: deploy to live on merge, preview URL on every PR |

## Updating the app

1. Export the latest build and copy it to `public/index.html`.
2. Commit and push to `main`.
3. GitHub Actions deploys automatically — no manual step.

Pull requests get a temporary preview URL so changes can be reviewed before merge.

> **Note:** CI deploys Hosting only. If you change `firestore.rules` or
> `storage.rules`, publish them separately with a reviewed manual deploy
> (`firebase deploy --only firestore:rules,storage`) — security rules are
> never auto-published by the pipeline on purpose.

## Security notes

- The Firebase client config in `public/index.html` is public by design.
  Real security lives in `firestore.rules` and `storage.rules`.
- The deploy service account key is stored as a GitHub Actions secret
  (`FIREBASE_SERVICE_ACCOUNT_CLOSET_404E9`) — never committed.
