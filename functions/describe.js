"use strict";

// describe.js — the one vision call behind PC-6/PC-7.
//
// Design notes (see studio plan: sprints/sprint-02/PLAN.md, PC-6/PC-7):
// - Runs ONLY on the server. The web client never sees a model key: this
//   function authenticates to Google via the project's own service account
//   (Vertex AI), so there is no API key to leak in the first place.
// - One call on the cover photo at upload time; the result is cached as
//   text on the Firestore item by the client. Chat never re-sends photos.
// - Output is a small fixed shape. Everything is a suggestion: the user
//   confirms or edits before saving, so a mediocre guess costs one tap,
//   not bad data.

const { GoogleGenAI } = require("@google/genai");

// PC-11: describe.js throws codedError for expected downstream failures
// (mapped to client-safe messages at the callable boundary) and plain
// Errors for unexpected ones (bugs, misconfiguration).
const { codedError } = require("./errors");
// Canonical color vocabulary + brand grouping key (PC-8 follow-up).
const { PALETTE_NAMES, canonicalName, nearestFamily, brandKey } = require("./palette");
const { capShortName } = require("./shortname");

const CATEGORIES = ["Tops", "Bottoms", "Outerwear", "Shoes", "Accessories", "Other"];
const PATTERNS = ["solid", "striped", "plaid", "check", "floral", "graphic", "other"];
const FITS = ["slim", "regular", "relaxed", "oversized", "unknown"];
const FORMALITIES = ["casual", "smart-casual", "formal"];
const WARMTHS = ["light", "medium", "heavy"];
// Sprint 5: controlled style-tag vocabulary. Each tag must earn its place —
// these are the ones that change outfit decisions.
const STYLE_TAGS = ["classic", "minimalist", "preppy", "streetwear", "vintage", "bohemian", "edgy", "romantic", "sporty", "rugged", "refined", "avant-garde"];
const MODEL_VERSION = "gemini-3.5-flash"; // Probed live 2026-10-20 on the
// GLOBAL endpoint with this app's exact request shapes (thinkingBudget
// 512/1024, vision + JSON mode) — all 200, ~3s. History: the 2.5 family
// retired 2026-10-20. Also probed, same day: 3.8-flash was flaky on
// these shapes (timeouts on think512 and vision+JSON, a 429 on
// recheck); both lite models (3.5-flash-lite, 3.1-flash-lite) passed
// every shape but are a capability tier down — the stylist leans on
// reasoning quality, and the app's burn makes that free.
// The 3.x family also 404s on regional endpoints — it only serves from
// global; the Oct 19 outage was deployed env pinning
// VERTEX_LOCATION=us-central1, not the model name. Deployed env
// (GEMINI_MODEL / VERTEX_LOCATION) must match this: gemini-3.5-flash /
// global. Never re-point blind — probe first, on the endpoint the
// code actually uses, with the app's real request shapes.

const PROMPT = `You are cataloguing one garment from its photo for a personal wardrobe app.
Look at the photo and answer with ONLY a JSON object (no markdown, no prose) with exactly these keys:

{
  "name": "short, specific name a person would use, e.g. 'Navy striped crew-neck tee' (max 6 words)",
  "short_name": "the card label: a noun phrase of AT MOST 5 words — no commas, no clauses, no 'with/featuring' tails — e.g. 'Navy linen overshirt', 'White bear graphic tee'",
  "description": "one plain sentence describing the garment for outfit planning (style, cut, notable details)",
  "category": one of ${JSON.stringify(CATEGORIES)},
  "colors": ["1 to 3 dominant colors of the GARMENT itself (ignore background) — pick ONLY from this list: ${PALETTE_NAMES.join(", ")}"],
  "pattern": one of ${JSON.stringify(PATTERNS)},
  "fit": one of ${JSON.stringify(FITS)} (use 'unknown' if the photo can't tell),
  "fabric_guess": "best guess at the fabric in 1-3 words, or 'unknown' — this is a guess, be honest",
  "formality": one of ${JSON.stringify(FORMALITIES)},
  "warmth": one of ${JSON.stringify(WARMTHS)},
  "brand": "the PARENT brand in 1-3 words — strip sub-lines and collections ('Uniqlo UT' → 'Uniqlo', 'Nike SB' → 'Nike', 'H&M Conscious' → 'H&M'), or null if none is visible — best effort, never guess",
  "subtype": "the specific garment type in 1-3 words ('oxford shirt', 'crewneck tee', 'straight-leg jeans', 'chelsea boots') — null if unclear. An oversized graphic tee and an oxford shirt are both 'Tops' but play totally different roles; be specific",
  "style_tags": ["0 to 3 tags from this list ONLY: ${STYLE_TAGS.join(", ")} — the garment's style lane(s); empty array if none fit clearly"]
}

Describe ONLY what is visible in THIS photo. If it shows the back of the garment, say so in the description and do not assume the front matches. Never invent details for the unseen side.

If the photo shows no garment, return every field as its safest value
(category "Other", fit "unknown", fabric_guess "unknown", pattern "other",
formality "casual", warmth "light", colors [], brand null, subtype null,
style_tags [], name
"Unidentified item",
description "No garment could be identified in the photo.").`;

function oneOf(value, allowed, fallback) {
  return typeof value === "string" && allowed.includes(value) ? value : fallback;
}

function cleanString(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

// Leading shade modifiers the model prepends to a color
// ("dark brown", "light blue") — stripped before the canonical
// lookup so "dark brown" matches the "brown" family.
const COLOR_MODIFIERS = ["dark", "light", "deep", "pale", "bright"];

// PC-115: the model's name can contradict the measured color
// ("Dark brown" for a navy photo). The measured dominant color
// (pixel analysis) is ground truth; the model's words are not.
// If the name opens with a color word from another canonical
// family, replace that word with the measured family name.
// A name with no color word, or a matching one, is left alone.
function repairNameColor(name, measuredFamily) {
  if (typeof name !== "string" || !name.trim() || !measuredFamily) return name;
  const words = name.trim().split(/\s+/);
  // Try the first two words, then the first word, as a color —
  // with an optional leading shade modifier stripped.
  for (let n = 2; n >= 1; n--) {
    const span = words.slice(0, n);
    const start = span.length > 1 && COLOR_MODIFIERS.indexOf(span[0].toLowerCase()) !== -1 ? 1 : 0;
    const canon = canonicalName(span.slice(start).join(" "));
    if (!canon) continue;
    if (canon === measuredFamily) return name;
    const replacement = measuredFamily.charAt(0).toUpperCase() + measuredFamily.slice(1);
    const fixed = words[0].charAt(0) === words[0].charAt(0).toUpperCase() ? replacement : measuredFamily;
    return [fixed].concat(words.slice(n)).join(" ");
  }
  return name;
}

// Parse + validate the model's reply. Never throws: a bad reply degrades to
// safe defaults, and the caller can check `identified` / the raw fields.
// measuredFamily (optional): the canonical name of the measured dominant
// color — the name's color word is repaired to agree with it (PC-115).
function parseModelJson(text, measuredFamily) {
  let obj = null;
  if (typeof text === "string") {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        obj = JSON.parse(match[0]);
      } catch (e) {
        obj = null;
      }
    }
  }
  if (!obj || typeof obj !== "object") obj = {};

  // Colors: constrain to the canonical palette (exact → alias → drop).
  // Anything off-palette is the model improvising — drop it rather than
  // store a name the color-theory work can't reason about.
  const colors = [];
  if (Array.isArray(obj.colors)) {
    const seen = new Set();
    for (const c of obj.colors) {
      const canon = canonicalName(c);
      if (canon && !seen.has(canon)) { seen.add(canon); colors.push(canon); }
      if (colors.length >= 3) break;
    }
  }

  const brand = cleanString(obj.brand, 40) || null;

  // Style tags: constrained to the controlled vocabulary.
  const styleTags = [];
  if (Array.isArray(obj.style_tags)) {
    for (const t of obj.style_tags) {
      const tag = String(t || "").trim().toLowerCase();
      if (STYLE_TAGS.indexOf(tag) !== -1 && styleTags.indexOf(tag) === -1) {
        styleTags.push(tag);
      }
      if (styleTags.length >= 3) break;
    }
  }

  const displayName = cleanString(obj.name, 60) || "Untitled item";
  // PC-115: repair a mismatched leading color word in both the
  // name and the card label, so neither can disagree with the
  // stored (measured) color again.
  const repairedName = repairNameColor(displayName, measuredFamily);
  const rawShort = capShortName(obj.short_name);
  return {
    name: repairedName,
    // NAMING-1: the data-level card label. The model's short_name
    // wins; a missing or prose-y one is derived from the name by
    // the shared cap so a card can never render a clause again.
    shortName: rawShort ? repairNameColor(rawShort, measuredFamily) : capShortName(repairedName),
    description: cleanString(obj.description, 240),
    category: oneOf(obj.category, CATEGORIES, "Other"),
    colors,
    pattern: oneOf(obj.pattern, PATTERNS, "other"),
    fit: oneOf(obj.fit, FITS, "unknown"),
    fabric_guess: cleanString(obj.fabric_guess, 40) || "unknown",
    formality: oneOf(obj.formality, FORMALITIES, "casual"),
    warmth: oneOf(obj.warmth, WARMTHS, "light"),
    brand,
    brandKey: brandKey(brand), // grouping key: "UNIQLO" and "Uniqlo" → "uniqlo"
    subtype: cleanString(obj.subtype, 40) || null,
    style_tags: styleTags,
  };
}

// OBS-3b: normalize one generateContent response into an
// ai_usage call record and hand it to the caller's tracker hook
// (usage.js createAiTracker). Every AI module reports through
// this one function so token fields mean the same thing
// everywhere. No-op when no hook was passed — instrumentation is
// always optional for callers and tests.
function reportUsage(hooks, response, model, startMs) {
  if (!hooks || typeof hooks.onUsage !== "function") return;
  const u = (response && response.usageMetadata) || {};
  hooks.onUsage({
    provider: "vertex",
    model,
    tokensIn: typeof u.promptTokenCount === "number" ? u.promptTokenCount : null,
    tokensOut: typeof u.candidatesTokenCount === "number" ? u.candidatesTokenCount : null,
    tokensThinking: typeof u.thoughtsTokenCount === "number" ? u.thoughtsTokenCount : null,
    latencyMs: Date.now() - startMs,
  });
}

let client = null;
function getClient() {
  if (client) return client;
  const project = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
  // 2026-10-15: 3.x Gemini models serve from the *global* Vertex endpoint
  // (aiplatform.googleapis.com), not the regional ones — regional
  // publishers/google/models/<3.x> 404s. VERTEX_LOCATION still overrides.
  const location = process.env.VERTEX_LOCATION || "global";
  client = new GoogleGenAI({ vertexai: true, project, location });
  return client;
}

// imageBuffer: Buffer of JPEG/PNG/WebP bytes. photoIds: optional array of
// client photo identifiers (which photos were analyzed — hook for the
// future multi-photo garment model). measuredHex (optional): the dominant
// color hex from the client's pixel analysis — grounds the model's name
// and is repaired against at parse time (PC-115). Returns the validated
// shape plus analysis metadata (v2 raw cache).
async function describeImage(imageBuffer, mimeType, photoIds, hooks, measuredHex) {
  const model = process.env.GEMINI_MODEL || MODEL_VERSION;
  const callStart = Date.now();
  const measuredFamily = typeof measuredHex === "string" ? nearestFamily(measuredHex) : null;
  // PC-115: ground the model in the measured dominant color so
  // the name it picks starts from the color the photo actually
  // has. The parse-time repair is the guarantee; this is the nudge.
  const prompt = measuredFamily
    ? PROMPT + "\n\nMEASURED COLOR: pixel analysis of this photo says the garment's dominant color is " + measuredFamily.toUpperCase() + ". If the name or short_name names a color, it must be that color."
    : PROMPT;
  let response;
  try {
    const ai = getClient();
    response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: imageBuffer.toString("base64"),
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
        maxOutputTokens: 1200,
        thinkingConfig: { thinkingBudget: 1024 },
      },
    });
  } catch (err) {
    // Network, auth, quota, model errors — a downstream failure, not our bug.
    throw codedError("AI_UNAVAILABLE", "describeItem: generateContent failed: " + (err && err.message));
  }
  reportUsage(hooks, response, model, callStart);
  if (!response || !response.text || !response.text.trim()) {
    logAiFailure("describeItem", response);
    throw codedError("AI_BAD_RESPONSE", "describeItem: model returned no text");
  }
  const parsed = parseModelJson(response.text, measuredFamily);
  parsed.modelVersion = model;
  parsed.analyzedAt = new Date().toISOString();
  parsed.photoIds = Array.isArray(photoIds)
    ? photoIds.filter((p) => typeof p === "string").map((p) => p.slice(0, 120)).slice(0, 4)
    : [];
  return parsed;
}

// Log what the model actually did when a call comes back unusable —
// finishReason and token usage distinguish "thought too long" (truncated)
// from "refused" from "empty". Never throws; logging must not break the
// error path it diagnoses.
function logAiFailure(label, response) {
  try {
    const cand = response && response.candidates && response.candidates[0];
    const usage = response && response.usageMetadata;
    console.error(JSON.stringify({
      event: "ai_bad_response",
      label,
      finishReason: cand ? cand.finishReason : null,
      promptTokens: usage ? usage.promptTokenCount : null,
      outputTokens: usage ? usage.candidatesTokenCount : null,
      thoughtTokens: usage ? usage.thoughtsTokenCount : null,
      totalTokens: usage ? usage.totalTokenCount : null,
    }));
  } catch (e) { /* logging must never throw */ }
}

module.exports = { describeImage, parseModelJson, repairNameColor, getClient, logAiFailure, reportUsage, MODEL_VERSION, PROMPT, CATEGORIES, STYLE_TAGS };
