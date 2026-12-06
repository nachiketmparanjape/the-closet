/**
 * PC-58: Stage 3 — Garment Image Standardization
 *
 * "Make it whole and make it standardized."
 *
 * Pipeline:
 *   1. Clean-check (pixel heuristics, zero AI cost) → skip if already clean
 *   2. FLUX Kontext Dev via fal.ai → complete + standardize the garment
 *   3. Quality gates (color Delta-E, geometry) → reveal only on pass
 *   4. Retry up to 3x on gate failure
 *
 * Design: docs/sprints/sprint-26/PC-58-DESIGN.md
 */

const STANDARDIZATION_COST_PER_RUN = 0.03; // USD: FLUX $0.025 + SAM 3 cutout $0.005 (2026-11-01)
const MAX_ATTEMPTS = 3;
const DELTA_E_THRESHOLD = 15; // Color fidelity gate
const EXPENSE_WARNING_THRESHOLD = 10; // Refreshes before warning
const FLUX_MODEL = "fal-ai/flux-kontext/dev";

// OBS-3b: report one fal call through the caller's tracker hook
// (usage.js createAiTracker) — the same shape as reportUsage in
// describe.js. No-op when no hook was passed — instrumentation is
// always optional for callers and tests.
function reportUsage(hooks, startMs) {
  if (!hooks || typeof hooks.onUsage !== "function") return;
  hooks.onUsage({
    provider: "fal",
    model: FLUX_MODEL,
    latencyMs: Date.now() - startMs,
  });
}

const FLUX_PROMPT = 'Transform this garment photo into a professional e-commerce product photograph: complete whole garment with proper standardized shape, centered on a pure white background, front-facing, even studio lighting. Preserve the EXACT colors, patterns, prints, graphics, and construction details exactly as shown. Do not redesign the garment. Do not add text, logos, labels, or tags. CRITICAL: Copy any graphic print, logo, or pattern EXACTLY as shown in the input image, pixel-for-pixel. Do NOT redraw, reinterpret, "correct", or redesign the graphic — even if it appears upside down, sideways, faded, or unusual. If the graphic is upside down in the input, keep it upside down. Never invent a new graphic.';

/**
 * Build the FLUX prompt with garment attributes for better fidelity.
 * The item's known attributes (name, category, etc.) give the model
 * semantic context beyond just the image.
 *
 * NOTE (2026-10-31, founder feedback): Do NOT pass visual attributes
 * (colors, pattern) as text. The model is looking at the image — it can
 * judge colors/patterns more accurately than our text labels. A text label
 * like "black" can anchor the model and override subtle visual variations.
 * Only pass semantic attributes (what the thing IS) that the image alone
 * might not convey clearly.
 *
 * @param {object} item - The Firestore item (plain object from Admin SDK)
 * @param {string} feedback - Optional user feedback
 * @returns {string} - The full prompt
 */
function buildFluxPrompt(item, feedback = '', colorAnchor = null) {
  const parts = [FLUX_PROMPT];
  
  const ai = item.ai || {};
  const name = item.name || item.shortName || ai.name || '';
  const category = item.category || ai.category || '';
  const subtype = ai.subtype || '';
  const fit = ai.fit || '';
  const description = ai.description || '';
  // PC-58 taxonomy attributes (2026-11-01): these shape the render
  const sleeveLength = ai.sleeve_length || '';
  const neckline = ai.neckline || '';
  const length = ai.length || '';
  const collar = ai.collar || '';
  const closure = ai.closure || '';
  const rise = ai.rise || '';
  const cuff = ai.cuff || '';
  
  // Garment identity (semantic — helps the model understand what it's looking at)
  const identity = [];
  if (name) identity.push(name);
  else if (subtype) identity.push(subtype);
  if (category && !identity.join(' ').toLowerCase().includes(category.toLowerCase())) {
    identity.push(`(${category})`);
  }
  if (identity.length) {
    parts.push(`The garment is: ${identity.join(' ')}.`);
  }
  
  // Sleeve length — CRITICAL: model defaults to long if unspecified.
  // Use emphatic phrasing (2026-11-01): "Sleeves: short-sleeve." is too weak,
  // the model ignores it. The CRITICAL/MUST/Do NOT pattern works.
  if (sleeveLength && sleeveLength.toLowerCase() !== 'unknown') {
    if (sleeveLength === 'short') {
      parts.push('CRITICAL: This garment has SHORT sleeves ending above the elbow. You MUST preserve the short sleeves. Do NOT generate long sleeves.');
    } else if (sleeveLength === 'long') {
      parts.push('This garment has LONG sleeves. Preserve the long sleeves.');
    } else if (sleeveLength === 'sleeveless') {
      parts.push('This garment is SLEEVELESS. Do NOT add sleeves.');
    }
  }
  
  // Fit (v1: pass through ai.fit; proper taxonomy in #132)
  // This matters: an oversized tee should render oversized, not as a regular tee.
  if (fit && fit.toLowerCase() !== 'unknown') {
    parts.push(`Fit: ${fit}.`);
  }
  
  // Neckline / collar
  if (neckline && neckline.toLowerCase() !== 'unknown') {
    parts.push(`Neckline: ${neckline}.`);
  }
  if (collar && collar.toLowerCase() !== 'unknown') {
    parts.push(`Collar: ${collar}.`);
  }
  
  // Length (hem for tops, inseam for bottoms)
  if (length && length.toLowerCase() !== 'unknown') {
    parts.push(`Length: ${length}.`);
  }
  
  // Bottoms specifics
  if (rise && rise.toLowerCase() !== 'unknown') {
    parts.push(`Rise: ${rise}.`);
  }
  if (cuff && cuff.toLowerCase() !== 'unknown') {
    parts.push(`Cuff: ${cuff}.`);
  }
  if (closure && closure.toLowerCase() !== 'unknown' && closure !== 'none') {
    parts.push(`Closure: ${closure}.`);
  }
  
  // Description (semantic details — fabric, construction, etc.)
  if (description) {
    parts.push(`Details: ${description.slice(0, 200)}.`);
  }
  
  // User feedback
  if (feedback) {
    parts.push(`Additional guidance: ${feedback}`);
  }

  // PC-100: color anchor. FLUX rendered the founder's dusty
  // burgundy (median rgb 112,60,68) as a cleaner red (107,21,33) —
  // ΔE=20.4, a real shift the gate rightly failed. "EXACT colors"
  // in the base prompt was not enough. The anchor states the
  // input's measured dominant color as numbers, in the emphatic
  // CRITICAL/MUST wording this model obeys for sleeves. The anchor
  // is the gate's own median, so a render that matches it passes
  // the gate by construction.
  if (colorAnchor && colorAnchor.length === 3) {
    const [r, g, b] = colorAnchor;
    parts.push(`CRITICAL: The garment's main color is RGB(${r}, ${g}, ${b}). Match this color EXACTLY — do not make it redder, brighter, or more saturated. The color in the input image is the truth; your output must measure the same.`);
  }

  return parts.join(' ');
}

/**
 * Check if an image is "already clean" — a studio product shot that doesn't
 * need standardization. Pure pixel heuristics, zero AI cost.
 * An image is "clean" if: (a) it has meaningful alpha transparency (a cutout),
 * or (b) its border pixels are >90% near-white (studio shot on white).
 *
 * @param {Buffer} imageBuffer - The image bytes
 * @returns {Promise<{isClean: boolean, reason: string}>}
 */
async function isAlreadyClean(imageBuffer) {
  try {
    const sharp = require("sharp");
    const { data, info } = await sharp(imageBuffer)
      .resize(64, 64, { fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let transparent = 0;
    let borderWhite = 0;
    let borderTotal = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const i = (y * info.width + x) * 4;
        const a = data[i + 3];
        if (a < 128) transparent++;
        // Border pixels: outer 2 rows/cols.
        const isBorder = x < 2 || x >= info.width - 2 || y < 2 || y >= info.height - 2;
        if (isBorder) {
          borderTotal++;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (a >= 128 && r > 240 && g > 240 && b > 240) borderWhite++;
        }
      }
    }
    const total = info.width * info.height;
    if (transparent / total > 0.05) {
      return { isClean: true, reason: "has-transparency" };
    }
    if (borderTotal > 0 && borderWhite / borderTotal > 0.90) {
      return { isClean: true, reason: "white-background" };
    }
    return { isClean: false, reason: "not-clean" };
  } catch (e) {
    // Conservative: if we can't analyze, process it (don't skip).
    return { isClean: false, reason: "check-error:" + (e.message || "unknown") };
  }
}

/**
 * Fetch with a hard timeout. A bare fetch() has no timeout in Node —
 * a hung request stalls the caller forever, and the pipeline's
 * deadline is only checked between attempts, never inside a call.
 *
 * PC-105 (2026-11-26): every fal API call in the FLUX poll goes
 * through here (30s default). An aborted fetch throws a plain
 * Error naming the timeout, so the pipeline's error handling sees
 * a timeout, not a raw AbortError.
 */
async function fetchWithTimeout(url, options = {}, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (e) {
    if (e && e.name === "AbortError") {
      throw new Error(`FLUX request timed out after ${timeoutMs}ms: ${url}`);
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Run FLUX Kontext Dev on a garment image via fal.ai.
 *
 * PC-105 (2026-11-26): the poll used to run 40 x 5s with no
 * deadline and no per-fetch timeout — one slow fal day could eat
 * the whole function budget from inside a single attempt, and the
 * pipeline's 240s deadline (checked only between attempts and
 * inside the SAM poll) never saw it. The poll now takes
 * opts.deadlineAt (epoch ms — the pipeline's budget) and stops
 * with a standardization_timeout instead of running past it, and
 * every fal call carries a per-fetch timeout. opts.pollIntervalMs
 * exists for tests (default 5000 — production behavior unchanged).
 *
 * @param {string} imageUrl - Public URL of the input image
 * @param {string} falApiKey - fal.ai API key
 * @param {object} item - The Firestore item (for prompt attributes)
 * @param {string} feedback - Optional user feedback to append to prompt
 * @param {array|null} colorAnchor - PC-100 dominant-color anchor
 * @param {object} opts - { deadlineAt, fetchTimeoutMs, pollIntervalMs, hooks }
 * @returns {Promise<string>} - URL of the standardized image
 */
async function runFluxStandardization(imageUrl, falApiKey, item = {}, feedback = '', colorAnchor = null, opts = {}) {
  const prompt = buildFluxPrompt(item, feedback, colorAnchor);
  const fetchTimeoutMs = opts.fetchTimeoutMs || 30000;
  const pollIntervalMs = opts.pollIntervalMs || 5000;
  const deadlineAt = opts.deadlineAt || null;
  const callStart = Date.now();

  const submitRes = await fetchWithTimeout('https://queue.fal.run/fal-ai/flux-kontext/dev', {
    method: 'POST',
    headers: {
      'Authorization': `Key ${falApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      image_url: imageUrl,
      guidance_scale: 2.5,
      num_inference_steps: 30,
    }),
  }, fetchTimeoutMs);

  const sub = await submitRes.json();
  if (!sub.request_id) {
    throw new Error(`FLUX submit failed: ${JSON.stringify(sub).slice(0, 200)}`);
  }

  // Poll for completion
  for (let i = 0; i < 40; i++) {
    // PC-105: stop polling past the pipeline budget — a slow fal day
    // must end in a timeout error inside the budget, never a
    // function-level kill mid-poll.
    if (deadlineAt && Date.now() > deadlineAt) {
      throw new Error('standardization_timeout: FLUX poll exceeded the pipeline budget');
    }
    await new Promise(r => setTimeout(r, pollIntervalMs));
    const statusRes = await fetchWithTimeout(sub.status_url, {
      headers: { 'Authorization': `Key ${falApiKey}` },
    }, fetchTimeoutMs);
    const status = await statusRes.json();

    if (status.status === 'COMPLETED') {
      const resultRes = await fetchWithTimeout(status.response_url, {
        headers: { 'Authorization': `Key ${falApiKey}` },
      }, fetchTimeoutMs);
      const result = await resultRes.json();
      if (result.images && result.images[0]) {
        reportUsage(opts.hooks, callStart);
        return result.images[0].url;
      }
      throw new Error('FLUX completed but no image in response');
    }
    if (status.status === 'FAILED') {
      throw new Error(`FLUX failed: ${JSON.stringify(status).slice(0, 300)}`);
    }
  }
  throw new Error(`FLUX timed out after ${(40 * pollIntervalMs / 1000).toFixed(0)}s of polling`);
}

/**
 * Quality gate: Color fidelity via Delta-E in LAB space.
 * Compares dominant colors of input vs output garment regions.
 * Uses sharp to extract median RGB of non-background pixels, converts to
 * CIE LAB, and computes CIE76 Delta-E. Pass if Delta-E < DELTA_E_THRESHOLD.
 *
 * @param {Buffer} inputBuffer - Original garment image
 * @param {Buffer} outputBuffer - Standardized output image
 * @returns {Promise<{pass: boolean, deltaE: number, reason: string}>}
 */
/**
 * The garment's dominant color: the per-channel median of the
 * non-background pixels (not near-white, not transparent), downscaled
 * to 64x64. Returns [r, g, b], or null when the image has no garment
 * pixels. This is the same measure the color gate compares — so an
 * anchor built from it is a color FLUX can actually be judged
 * against (PC-100).
 */
async function dominantColor(buffer) {
  const sharp = require("sharp");
  const { data } = await sharp(buffer)
    .resize(64, 64, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const pixels = [];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 128) continue; // transparent = background
    if (r > 240 && g > 240 && b > 240) continue; // near-white = background
    pixels.push([r, g, b]);
  }
  if (!pixels.length) return null;
  const med = (arr) => {
    const s = arr.slice().sort((x, y) => x - y);
    return s[Math.floor(s.length / 2)];
  };
  return [
    med(pixels.map((p) => p[0])),
    med(pixels.map((p) => p[1])),
    med(pixels.map((p) => p[2])),
  ];
}

async function gateColorFidelity(inputBuffer, outputBuffer) {
  try {
    const rgbToLab = (r, g, b) => {
      // sRGB -> XYZ -> LAB (D65).
      let [R, G, B] = [r / 255, g / 255, b / 255].map((c) =>
        c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92
      );
      const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
      const Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 1.0;
      const Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
      const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
      const fx = f(X), fy = f(Y), fz = f(Z);
      return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
    };
    const inRgb = await dominantColor(inputBuffer);
    const outRgb = await dominantColor(outputBuffer);
    if (!inRgb || !outRgb) {
      return { pass: false, deltaE: Infinity, reason: "no-garment-pixels" };
    }
    const [L1, a1, b1] = rgbToLab(...inRgb);
    const [L2, a2, b2] = rgbToLab(...outRgb);
    const deltaE = Math.sqrt((L1 - L2) ** 2 + (a1 - a2) ** 2 + (b1 - b2) ** 2);
    return {
      pass: deltaE < DELTA_E_THRESHOLD,
      deltaE,
      reason: deltaE < DELTA_E_THRESHOLD ? "color-ok" : `color-shift(ΔE=${deltaE.toFixed(1)})`,
    };
  } catch (e) {
    // PC-111: a gate that cannot measure must not pass the render.
    // Failing open let an unjudged render reach review (Round 7:
    // a navy render shown for a red tee). Fail closed — the
    // pipeline retries, and a persistent gate error fails the run
    // with its reason, visibly, instead of presenting the render.
    return { pass: false, deltaE: Infinity, reason: "gate-error:" + (e.message || "unknown") };
  }
}

/**
 * Quality gate: Geometry completeness.
 * Verifies the output contains a complete garment: non-trivial
 * garment area, reasonable aspect ratio, and the garment isn't a
 * thin sliver.
 *
 * PC-95 (2026-11-26): the old check counted alpha >= 128 as
 * "garment", but the pipeline runs this gate on the raw FLUX
 * output — before the SAM cutout — and a FLUX render has no alpha
 * channel, so ensureAlpha() made every pixel opaque: coverage was
 * 100%, always, and every render failed "no-background-detected".
 * No item passed the real gates after they went live (Sprint 27).
 * The gate now counts garment pixels as opaque AND not near-white:
 * near-white is the studio background, transparent is the cutout
 * background. One measure covers both the opaque FLUX output and a
 * transparent cutout.
 *
 * @param {Buffer} outputBuffer - Standardized output image
 * @returns {Promise<{pass: boolean, reason: string}>}
 */
async function gateGeometry(outputBuffer) {
  try {
    const sharp = require("sharp");
    const { data, info } = await sharp(outputBuffer)
      .resize(128, 128, { fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let garment = 0;
    let minX = info.width, maxX = 0, minY = info.height, maxY = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const i = (y * info.width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 128) continue; // transparent = cutout background
        if (r > 240 && g > 240 && b > 240) continue; // near-white = studio background
        garment++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    const total = info.width * info.height;
    const coverage = garment / total;
    // Garment should cover 10-95% of the frame (not empty, not full-bleed).
    if (coverage < 0.10) return { pass: false, reason: "garment-too-small" };
    if (coverage > 0.95) return { pass: false, reason: "no-background-detected" };
    // Bounding box should be reasonably proportioned (not a sliver).
    const bw = maxX - minX + 1, bh = maxY - minY + 1;
    const aspect = bw / bh;
    if (aspect < 0.15 || aspect > 6) return { pass: false, reason: "garment-shape-degenerate" };
    return { pass: true, reason: "geometry-ok" };
  } catch (e) {
    // PC-111: fail closed — see gateColorFidelity.
    return { pass: false, reason: "gate-error:" + (e.message || "unknown") };
  }
}

/**
 * Run all quality gates on a standardization output.
 *
 * @param {Buffer} inputBuffer - Original image
 * @param {Buffer} outputBuffer - Standardized image
 * @returns {Promise<{pass: boolean, results: object}>}
 */
async function runQualityGates(inputBuffer, outputBuffer) {
  const color = await gateColorFidelity(inputBuffer, outputBuffer);
  const geometry = await gateGeometry(outputBuffer);

  const pass = color.pass && geometry.pass;
  // PC-111: a gate-error reason surfaces verbatim, so the failure
  // note names the broken gate instead of a meaningless ΔE.
  const colorPart = !color.pass
    ? (color.reason && color.reason.startsWith("gate-error") ? color.reason : `color(ΔE=${color.deltaE.toFixed(1)})`)
    : null;
  const geometryPart = !geometry.pass
    ? (geometry.reason && geometry.reason.startsWith("gate-error") ? geometry.reason : "geometry")
    : null;
  return {
    pass,
    results: { color, geometry },
    reason: pass ? 'all-gates-passed' : [colorPart, geometryPart].filter(Boolean).join(', '),
  };
}

module.exports = {
  STANDARDIZATION_COST_PER_RUN,
  MAX_ATTEMPTS,
  DELTA_E_THRESHOLD,
  EXPENSE_WARNING_THRESHOLD,
  FLUX_MODEL,
  FLUX_PROMPT,
  buildFluxPrompt,
  isAlreadyClean,
  runFluxStandardization,
  runQualityGates,
  gateColorFidelity,
  gateGeometry,
  dominantColor,
};
