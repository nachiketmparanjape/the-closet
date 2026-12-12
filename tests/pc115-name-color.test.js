// PC-115: the measured dominant color (pixel analysis) is now
// passed into every describeItem call, so the model's name starts
// from the color the photo actually has — and the server repairs
// any remaining mismatch (covered by functions/describe.test.js).
// This file pins the client-side pass-through at all three call
// sites: single add, bulk add, and the heal.
// Run from hosting/: node --test tests/pc115-name-color.test.js
const fs = require("fs");
const path = require("path");
const { test, describe } = require("node:test");
const assert = require("node:assert");

const html = fs.readFileSync(path.join(__dirname, "..", "public", "index.html"), "utf8");

describe("source pins", function () {
  test("the single-add describe call is grounded in the measured dominant color", function () {
    assert.ok(/if \(hex\) params\.dominantHex = hex;/.test(html), "requestAIDescription must pass the measured hex when it has one");
    assert.ok(/MEASURED COLOR|dominantColor\(im\)/.test(html), "the single-add flow must measure the color from the downscaled image");
  });

  test("the bulk describe call passes the color measured just above it", function () {
    assert.ok(/dominantHex: color \|\| undefined/.test(html), "the bulk describe call must pass dominantHex");
  });

  test("the heal describe call passes the stored color", function () {
    assert.ok(/dominantHex: \(it\.colors && it\.colors\[0\] && it\.colors\[0\]\.hex\) \|\| undefined/.test(html), "the heal describe call must pass the stored dominant hex");
  });
});
