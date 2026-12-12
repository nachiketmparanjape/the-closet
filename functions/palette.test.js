// PC-117: dark-color detection collapsed navy and red to black.
// The OKLCH distance lets lightness dominate, and the hue term is
// weighted by the *minimum* chroma — black's chroma is near zero,
// so the hue that distinguishes navy from black was weighted away
// and black won on lightness alone. For a dark chromatic target,
// nearestFamily now takes the darkest chromatic palette entry
// within 45 degrees of the target's hue. True black still maps to
// black, and every palette hex still maps to itself.
// Run from hosting/: node --test functions/palette.test.js
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const { nearestFamily, PALETTE } = require("./palette");

describe("nearestFamily dark colors (PC-117)", function () {
  test("the Round 13 cases: dark navy detects as navy, dark red as burgundy", function () {
    assert.equal(nearestFamily("#112233"), "navy");
    assert.equal(nearestFamily("#221111"), "burgundy");
  });

  test("true black and charcoal still map to themselves", function () {
    assert.equal(nearestFamily("#000000"), "black");
    assert.equal(nearestFamily("#1c1c1e"), "black");
    assert.equal(nearestFamily("#3a3f45"), "charcoal");
    assert.equal(nearestFamily("#8e9399"), "grey");
    assert.equal(nearestFamily("#f4f4f2"), "white");
  });

  test("other dark colors map to their hue family, never to black or navy-by-default", function () {
    assert.equal(nearestFamily("#2f3a1a"), "forest green"); // dark olive-green
    assert.equal(nearestFamily("#3a1a2a"), "burgundy"); // dark plum-red
    assert.equal(nearestFamily("#2a1a0a"), "brown"); // dark brown
    assert.equal(nearestFamily("#5d2f4a"), "plum");
  });

  test("mid-tone colors are untouched by the dark rule", function () {
    assert.equal(nearestFamily("#c0392b"), "red");
    assert.equal(nearestFamily("#2f5da3"), "blue");
    assert.equal(nearestFamily("#6b6b3a"), "olive");
    assert.equal(nearestFamily("#d1a43c"), "mustard");
    assert.equal(nearestFamily("#6e1e2b"), "burgundy");
  });

  test("every palette hex maps to itself", function () {
    for (const p of PALETTE) {
      assert.equal(nearestFamily(p.hex), p.name, p.name + " " + p.hex);
    }
  });

  test("garbage in, null out", function () {
    assert.equal(nearestFamily(""), null);
    assert.equal(nearestFamily("not-a-color"), null);
    assert.equal(nearestFamily(null), null);
  });
});
