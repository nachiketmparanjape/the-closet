// PC-116: duplicate detection flagged nearly every upload because
// both detectors were color-blind — the pHash is grayscale, and
// the embedding cosine ignores color. A proposal now requires the
// primary color families to agree too. Unknown on either side does
// not block the proposal.
// Run from hosting/: node --test tests/pc116-duplicate-color.test.js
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

const primaryColorFamily = extractClientFn("primaryColorFamily", "colors");
const phashDistance = extractClientFn("phashDistance", "a, b");
const cosineSimilarity = extractClientFn("cosineSimilarity", "a, b");
const existingPHashes = extractClientFn("existingPHashes", "");
const findPhotoDupe = extractClientFn("findPhotoDupe", "files");
const findQueuedDupes = extractClientFn("findQueuedDupes", "");
const findEmbeddingDupe = extractClientFn("findEmbeddingDupe", "embedding, excludeItemId, itemColors");

global.primaryColorFamily = primaryColorFamily;
global.phashDistance = phashDistance;
global.cosineSimilarity = cosineSimilarity;
global.existingPHashes = existingPHashes;
global.PHASH_THRESHOLD = 5;
// PC-116(b): the finders log a color-suppressed match.
const reportErrorCalls = [];
global.reportError = function (where, err) { reportErrorCalls.push({ where: where, err: err }); };

const NAVY = [{ name: "navy", family: "navy", primary: true }];
const BROWN = [{ name: "brown", family: "brown", primary: true }];
const RED = [{ name: "red", family: "red", primary: true }];

function item(id, name, colors, phash, embedding) {
  return {
    id: id,
    name: name,
    colors: colors,
    photos: [{ phash: phash, renderEmbedding: embedding }],
  };
}

describe("primaryColorFamily", function () {
  test("the primary entry wins; the first entry is the fallback; empty is null", function () {
    assert.equal(primaryColorFamily([{ name: "blue", family: "blue" }, { name: "navy", family: "navy", primary: true }]), "navy");
    assert.equal(primaryColorFamily(BROWN), "brown");
    assert.equal(primaryColorFamily([]), null);
    assert.equal(primaryColorFamily(null), null);
  });
});

describe("findPhotoDupe: same shape, color decides", function () {
  const SAME_HASH = "0000000000000000";
  const OTHER_HASH = "ffffffffffffffff";

  test("the Round 12 bulk case: a navy file is NOT a duplicate of a brown tee with the same shape", function () {
    global.allItems = [item("brown-tee", "Brown crew-neck t-shirt", BROWN, SAME_HASH, null)];
    assert.equal(findPhotoDupe([{ _phash: SAME_HASH, _colorFamily: "navy" }]), null);
  });

  test("the same photo of the same piece still warns", function () {
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, SAME_HASH, null)];
    const dupe = findPhotoDupe([{ _phash: SAME_HASH, _colorFamily: "navy" }]);
    assert.ok(dupe);
    assert.equal(dupe.itemId, "navy-tee");
  });

  test("a different photo still does not warn", function () {
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, SAME_HASH, null)];
    assert.equal(findPhotoDupe([{ _phash: OTHER_HASH, _colorFamily: "navy" }]), null);
  });

  test("an unknown color on either side does not block the warning", function () {
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, SAME_HASH, null)];
    assert.ok(findPhotoDupe([{ _phash: SAME_HASH }]));
    global.allItems = [item("mystery", "Mystery piece", [], SAME_HASH, null)];
    assert.ok(findPhotoDupe([{ _phash: SAME_HASH, _colorFamily: "navy" }]));
  });

  test("a color mismatch does not hide a real duplicate of another item", function () {
    global.allItems = [
      item("brown-tee", "Brown crew-neck t-shirt", BROWN, SAME_HASH, null),
      item("navy-tee", "Navy crew-neck t-shirt", NAVY, SAME_HASH, null),
    ];
    const dupe = findPhotoDupe([{ _phash: SAME_HASH, _colorFamily: "navy" }]);
    assert.ok(dupe);
    assert.equal(dupe.itemId, "navy-tee");
  });
});

describe("findQueuedDupes: the bulk guard", function () {
  const SAME_HASH = "0000000000000000";

  test("both bulk files of different colors are not flagged against one navy item", function () {
    global.allItems = [item("navy-tee", "QA Navy Test Tee R12", NAVY, SAME_HASH, null)];
    global.bulkJobs = [
      { status: "queued", file: { _phash: SAME_HASH, _colorFamily: "red" } },
      { status: "queued", file: { _phash: SAME_HASH, _colorFamily: "brown" } },
    ];
    assert.deepEqual(findQueuedDupes(), []);
  });

  test("a bulk file of the same color is still flagged", function () {
    global.allItems = [item("navy-tee", "QA Navy Test Tee R12", NAVY, SAME_HASH, null)];
    global.bulkJobs = [{ status: "queued", file: { _phash: SAME_HASH, _colorFamily: "navy" } }];
    const dupes = findQueuedDupes();
    assert.equal(dupes.length, 1);
    assert.equal(dupes[0].itemName, "QA Navy Test Tee R12");
  });
});

describe("findEmbeddingDupe: same shape, color decides", function () {
  const NAVY_EMB = [1, 0, 0];
  const CLOSE_EMB = [0.9, 0.44, 0]; // cosine ~0.9 with NAVY_EMB
  const FAR_EMB = [0, 1, 0]; // cosine 0

  test("the Round 12 single-add case: a navy embedding is NOT a duplicate of the brown tee", function () {
    global.allItems = [item("brown-tee", "Brown crew-neck t-shirt", BROWN, null, CLOSE_EMB)];
    assert.equal(findEmbeddingDupe(NAVY_EMB, "new-item", NAVY), null);
  });

  test("a close embedding in the same color still proposes", function () {
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, null, CLOSE_EMB)];
    const dupe = findEmbeddingDupe(NAVY_EMB, "new-item", NAVY);
    assert.ok(dupe);
    assert.equal(dupe.itemId, "navy-tee");
  });

  test("a far embedding never proposes, whatever the color", function () {
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, null, FAR_EMB)];
    assert.equal(findEmbeddingDupe(NAVY_EMB, "new-item", NAVY), null);
  });

  test("without colors the proposal falls back to the snapshot, and unknown does not block", function () {
    global.allItems = [
      item("new-item", "New navy tee", NAVY, null, null),
      item("navy-tee", "Navy crew-neck t-shirt", NAVY, null, CLOSE_EMB),
    ];
    assert.ok(findEmbeddingDupe(NAVY_EMB, "new-item"));
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, null, CLOSE_EMB)];
    assert.ok(findEmbeddingDupe(NAVY_EMB, "new-item", null));
  });

  test("the item itself is never its own duplicate", function () {
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, null, NAVY_EMB)];
    assert.equal(findEmbeddingDupe(NAVY_EMB, "navy-tee", NAVY), null);
  });
});

describe("source pins", function () {
  test("the file's color family is stashed wherever its pHash is", function () {
    assert.ok(/file\._colorFamily = \(hex && window\.Palette\) \? window\.Palette\.nearestFamily\(hex\) : null;/.test(html), "stashPHashes and the add-photos flow must stash _colorFamily");
    assert.ok(/_colorFamily: \(analysis\.color && window\.Palette\) \? window\.Palette\.nearestFamily\(analysis\.color\) : null/.test(html), "the chat-attach flow must pass _colorFamily");
  });

  test("requestPhotoRender carries the saved colors to the embedding check", function () {
    assert.ok(/function requestPhotoRender\(itemId, storagePath, colors\) \{/.test(html), "requestPhotoRender must accept colors");
    assert.ok(/findEmbeddingDupe\(d\.renderEmbedding, itemId, colors\)/.test(html), "the embedding check must receive the colors");
    assert.ok(/requestPhotoRender\(docRef\.id, photos\[0\]\.storagePath, doc\.colors\)/.test(html), "the single-add call must pass doc.colors");
    assert.ok(/requestPhotoRender\(docRef\.id, storagePath, doc\.colors\)/.test(html), "the bulk call must pass doc.colors");
  });
});

// PC-116(b): Round 14 — the same photo twice created a silent
// duplicate. The single-add submit and the bulk guard relied on
// the fire-and-forget selection-time stash; the add-photos flow
// always hashed first. All three hash first now, failures are
// reported instead of swallowed, and a color-suppressed match
// is logged so a missing warning is diagnosable from data.
describe("PC-116(b): hash first, then check", function () {
  const SAME_HASH = "0000000000000000";
  const ensurePhotoHashes = extractClientFn("ensurePhotoHashes", "files");

  test("a file without a hash gets hashed and familied at the decision point", async function () {
    global.loadImageFile = function () { return Promise.resolve({}); };
    global.computePHash = function () { return SAME_HASH; };
    global.dominantColor = function () { return "#112233"; };
    global.window = { Palette: { nearestFamily: function () { return "navy"; } } };
    const file = { type: "image/webp" };
    await ensurePhotoHashes([file]);
    assert.equal(file._phash, SAME_HASH);
    assert.equal(file._colorFamily, "navy");
  });

  test("a file that already has a hash is left alone", async function () {
    let loads = 0;
    global.loadImageFile = function () { loads++; return Promise.resolve({}); };
    const file = { type: "image/webp", _phash: SAME_HASH, _colorFamily: "navy" };
    await ensurePhotoHashes([file]);
    assert.equal(loads, 0);
    assert.equal(file._phash, SAME_HASH);
  });

  test("a load failure is reported, not swallowed, and does not reject", async function () {
    reportErrorCalls.length = 0;
    global.loadImageFile = function () { return Promise.reject(new Error("unreadable")); };
    const file = { type: "image/webp" };
    await ensurePhotoHashes([file]);
    assert.equal(file._phash, undefined);
    assert.equal(reportErrorCalls.length, 1);
    assert.equal(reportErrorCalls[0].where, "dupeHash");
  });

  test("a color-suppressed match is logged with both families and the distance", function () {
    reportErrorCalls.length = 0;
    global.allItems = [item("burgundy-tee", "Burgundy crew-neck t-shirt", [{ name: "burgundy", family: "burgundy", primary: true }], SAME_HASH, null)];
    assert.equal(findPhotoDupe([{ _phash: SAME_HASH, _colorFamily: "navy" }]), null);
    assert.equal(reportErrorCalls.length, 1);
    assert.equal(reportErrorCalls[0].where, "dupeSuppressed");
    assert.ok(/file=navy/.test(reportErrorCalls[0].err.message));
    assert.ok(/existing=burgundy/.test(reportErrorCalls[0].err.message));
    assert.ok(/distance=0/.test(reportErrorCalls[0].err.message));
  });

  test("a warning that fires logs no suppression", function () {
    reportErrorCalls.length = 0;
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, SAME_HASH, null)];
    assert.ok(findPhotoDupe([{ _phash: SAME_HASH, _colorFamily: "navy" }]));
    assert.equal(reportErrorCalls.length, 0);
  });

  test("the bulk guard logs its suppressions too", function () {
    reportErrorCalls.length = 0;
    global.allItems = [item("navy-tee", "Navy crew-neck t-shirt", NAVY, SAME_HASH, null)];
    global.bulkJobs = [{ status: "queued", file: { _phash: SAME_HASH, _colorFamily: "red" } }];
    assert.deepEqual(findQueuedDupes(), []);
    assert.equal(reportErrorCalls.length, 1);
    assert.equal(reportErrorCalls[0].where, "dupeSuppressed");
  });

  test("all three upload paths hash first, then check", function () {
    assert.ok(/ensurePhotoHashes\(files\)\.then\(function \(\) \{\s*\n\s*var dupe = findPhotoDupe\(files\);/.test(html), "single-add submit must hash first");
    assert.ok(/ensurePhotoHashes\(queued\.map\(function \(j\) \{ return j\.file; \}\)\)\.then/.test(html), "the bulk guard must hash first");
    const addPhotos = html.match(/ensurePhotoHashes\(files\)\.then/g) || [];
    assert.equal(addPhotos.length, 2, "single-add and add-photos both hash first");
  });

  test("the async submit cannot double-upload on a double-tap", function () {
    assert.ok(/var uploadSubmitting = false;/.test(html), "the submit guard flag must exist");
    assert.ok(/if \(uploadSubmitting\) return;/.test(html), "a second submit during hashing must be ignored");
    assert.ok(/onCancel: function \(\) \{ uploadSubmitting = false; \}/.test(html), "cancelling the dupe dialog must release the guard");
  });
});
