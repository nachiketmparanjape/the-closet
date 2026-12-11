// PC-113: the Nov 25 outfit's dialog showed a broken "Outfit photo"
// image — renderOutfitDetail rendered o.photoUrl with no onerror
// fallback at all, and the URL points at the sweatshirt's deleted
// crop (PC-107 data loss). The outfit photo now follows the same
// rule as item photos: retry once cache-busted, then a named
// placeholder, never a broken image.
// Run from hosting/: node --test tests/pc113-outfit-photo.test.js
const fs = require("fs");
const path = require("path");
const { test, describe } = require("node:test");
const assert = require("node:assert");

const html = fs.readFileSync(path.join(__dirname, "..", "public", "index.html"), "utf8");

function extractClientFn(name, args) {
  const m = html.match(
    new RegExp("function " + name + "\\(" + args + "\\) \\{[\\s\\S]*?\\n      \\}")
  );
  assert.ok(m, name + " not found in client HTML");
  const body = m[0]
    .replace(new RegExp("^function " + name + "\\(" + args + "\\) \\{"), "")
    .replace(/\n      \}$/, "");
  return new Function(args.split(",").map((a) => a.trim()).filter(Boolean), body);
}

const photoPlaceholderDataUri = extractClientFn("photoPlaceholderDataUri", "name");
const handleOutfitPhotoError = extractClientFn("handleOutfitPhotoError", "imgEl, outfit");

global.photoPlaceholderDataUri = photoPlaceholderDataUri;
// The real outfitDisplayName reads allItems for long names; the
// tests use shortNames, which return before that lookup.
global.outfitDisplayName = (o) => (o && (o.shortName || o.name)) || "Outfit";

function fakeImg(src) {
  return {
    src: src || "",
    dataset: {},
    style: {},
    onerror: null,
    onload: null,
    getAttribute: function (k) { return k === "src" ? this.src : null; },
  };
}

const DEAD_URL = "https://firebasestorage.googleapis.com/v0/b/closet-404e9.firebasestorage.app/o/users%2F67ghFBwpy3Qu7dF0sZFDH2BdRwm2%2Foutfit-photos%2F1795634499576-outfit-crop.jpg?alt=media&token=x";
const OUTFIT = {
  shortName: "Burgundy yellow + Brown corduroy",
  name: "Burgundy yellow sweatshirt + Brown corduroy five-pocket pants",
};

describe("handleOutfitPhotoError: retry, placeholder", function () {
  test("the Nov 25 outfit's case: dead outfit photo → cache-busted retry, then named placeholder", function () {
    const img = fakeImg(DEAD_URL);
    handleOutfitPhotoError(img, OUTFIT); // 1st: cache-busted retry
    assert.ok(img.src.startsWith(DEAD_URL), "first failure retries the same URL");
    assert.match(img.src, /cb=\d+/, "the retry is cache-busted");
    handleOutfitPhotoError(img, OUTFIT); // 2nd: placeholder
    assert.ok(img.src.startsWith("data:image/svg+xml,"), "second failure shows the placeholder, never a broken image");
    const svg = decodeURIComponent(img.src.replace("data:image/svg+xml,", ""));
    assert.match(svg, /Photo missing/);
    // The placeholder truncates names to 28 characters (PC-107 rule).
    assert.match(svg, /Burgundy yellow \+ Brown cord/);
  });

  test("a placeholder src is left alone on further errors", function () {
    const img = fakeImg(DEAD_URL);
    handleOutfitPhotoError(img, OUTFIT);
    handleOutfitPhotoError(img, OUTFIT);
    const placeholder = img.src;
    handleOutfitPhotoError(img, OUTFIT);
    assert.equal(img.src, placeholder);
  });

  test("no outfit still yields the 'This piece' placeholder", function () {
    const img = fakeImg(DEAD_URL);
    handleOutfitPhotoError(img, null);
    handleOutfitPhotoError(img, null);
    const svg = decodeURIComponent(img.src.replace("data:image/svg+xml,", ""));
    assert.match(svg, /This piece/);
  });
});

describe("source pins", function () {
  test("renderOutfitDetail wires the outfit photo's error and load handlers", function () {
    assert.ok(/oimg\.onerror = function \(\) \{ handleOutfitPhotoError\(oimg, o\); \};/.test(html), "the outfit photo must wire handleOutfitPhotoError");
    assert.ok(/oimg\.onload = function \(\) \{ handleDisplayPhotoLoad\(oimg\); \};/.test(html), "the outfit photo must wire handleDisplayPhotoLoad");
  });

  test("the handlers are set before the src, so an instant failure is caught", function () {
    const errAt = html.indexOf("oimg.onerror = function () { handleOutfitPhotoError(oimg, o); };");
    const srcAt = html.indexOf("oimg.src = o.photoUrl;");
    assert.ok(errAt !== -1 && srcAt !== -1 && errAt < srcAt, "onerror must be set before src");
  });
});
