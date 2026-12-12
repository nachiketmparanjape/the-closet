// PC-115: the model's name could contradict the measured color —
// "Dark brown crew-neck tee" for a navy photo, while its own
// description said "solid dark navy blue". parseModelJson repairs
// a mismatched leading color word against the measured family
// (ground truth from pixel analysis), in both the name and the
// card label. No model call runs here — only the pure parse.
// Run from hosting/: node --test functions/describe.test.js
const fs = require("fs");
const path = require("path");
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const { parseModelJson, repairNameColor } = require("./describe");

function modelReply(overrides) {
  return JSON.stringify({
    name: "Dark brown crew-neck tee",
    short_name: "Dark brown crewneck tee",
    description: "A solid dark navy blue short-sleeve tee with a crew neckline.",
    category: "Tops",
    colors: ["navy"],
    pattern: "solid",
    fit: "regular",
    fabric_guess: "cotton",
    formality: "casual",
    warmth: "light",
    brand: null,
    subtype: "crewneck tee",
    style_tags: [],
    ...overrides,
  });
}

describe("parseModelJson with a measured color (PC-115)", function () {
  test("the Round 12 case: 'Dark brown' for a navy photo is repaired to 'Navy' in name and card label", function () {
    const out = parseModelJson(modelReply({}), "navy");
    assert.equal(out.name, "Navy crew-neck tee");
    assert.equal(out.shortName, "Navy crewneck tee");
    // The description is the model's own sentence — it already
    // agreed with the measured color, and it is left alone.
    assert.equal(out.description, "A solid dark navy blue short-sleeve tee with a crew neckline.");
  });

  test("a matching color word is left alone, including with a shade modifier", function () {
    assert.equal(parseModelJson(modelReply({ name: "Navy striped crew-neck tee", short_name: "Navy striped tee" }), "navy").name, "Navy striped crew-neck tee");
    assert.equal(parseModelJson(modelReply({ name: "Dark navy crew-neck tee", short_name: "Dark navy tee" }), "navy").name, "Dark navy crew-neck tee");
  });

  test("the bulk case: a red tee named 'Brown' is repaired to 'Red'", function () {
    const out = parseModelJson(modelReply({ name: "Brown crew-neck t-shirt", short_name: "Brown crew-neck tee" }), "red");
    assert.equal(out.name, "Red crew-neck t-shirt");
    assert.equal(out.shortName, "Red crew-neck tee");
  });

  test("a name with no color word is left alone", function () {
    assert.equal(parseModelJson(modelReply({ name: "Crew-neck tee", short_name: "Crew-neck tee" }), "navy").name, "Crew-neck tee");
  });

  test("'Unidentified item' is never rewritten", function () {
    assert.equal(parseModelJson(modelReply({ name: "Unidentified item", short_name: "Unidentified item" }), "navy").name, "Unidentified item");
  });

  test("without a measured color nothing is repaired", function () {
    assert.equal(parseModelJson(modelReply({})).name, "Dark brown crew-neck tee");
    assert.equal(parseModelJson(modelReply({}), null).name, "Dark brown crew-neck tee");
  });

  test("a missing short_name is derived from the repaired name", function () {
    const out = parseModelJson(modelReply({ short_name: "" }), "navy");
    assert.equal(out.shortName, "Navy crew-neck tee");
  });
});

describe("repairNameColor", function () {
  test("a white name for a cream garment becomes cream", function () {
    assert.equal(repairNameColor("White bear graphic tee", "cream"), "Cream bear graphic tee");
  });

  test("an uncapitalized name keeps its casing", function () {
    assert.equal(repairNameColor("dark brown crew-neck tee", "navy"), "navy crew-neck tee");
  });
});

describe("source pins", function () {
  test("describeImage grounds the prompt in the measured color", function () {
    const src = fs.readFileSync(path.join(__dirname, "describe.js"), "utf8");
    assert.match(src, /MEASURED COLOR: pixel analysis of this photo says the garment's dominant color is/);
    assert.match(src, /const measuredFamily = typeof measuredHex === "string" \? nearestFamily\(measuredHex\) : null;/);
  });

  test("the describeItem callable validates dominantHex as a hex color before passing it on", function () {
    const src = fs.readFileSync(path.join(__dirname, "index.js"), "utf8");
    assert.match(src, /dominantHex/);
    assert.match(src, /\/\^#\[0-9a-f\]\{6\}\$\/i\.test\(data\.dominantHex\)/);
    assert.match(src, /describeImage\(buffer, mimeType, photoIds, aiTracker\.hooks, dominantHex\)/);
  });
});
