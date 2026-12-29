// PC-119: the stylist repeated the same pants+shoes pairing in
// four consecutive QA picks. Cause: the #139 recent-history system
// (prompt brief + repeat repair) was scoped to Today generations
// only, and its repeat definition was top+bottom — chat asks on
// different days started clean and converged on one bottom+shoes
// core. The fix loads history for chat picks too, adds the
// bottom+shoes core to the repeat definition, brings saved
// outfits into the brief, and notes a pick that repeats a saved
// combination instead of passing it silently.
// Run from hosting/: node --test tests/pc119-stylist-variety.test.js
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const {
  assembleContext, assembleTodayHistory, withBaseKeys,
  todayRepeatProblem, coreOutfitKey, savedCombinationNote,
  loadTodayHistory, sanitizeItems, sanitizeMessages,
} = require("../functions/stylist.js");

const FL = { id: "fl", name: "Olive green plaid flannel shirt", category: "Tops" };
const AT = { id: "at", name: "Black long-sleeve polo", category: "Tops" };
const CO = { id: "co", name: "Brown corduroy five-pocket pants", category: "Bottoms" };
const AB = { id: "ab", name: "Tan chinos", category: "Bottoms" };
const WS = { id: "ws", name: "White sneakers", category: "Shoes" };
const OS = { id: "os", name: "Black knit sneakers", category: "Shoes" };
const ITEMS = sanitizeItems([FL, AT, CO, AB, WS, OS]);
const ESPRESSO = ["at", "co", "ws"]; // saved "Espresso Cord"

function history() {
  const h = assembleTodayHistory(
    [{ articleIds: ESPRESSO.slice() }],
    [],
    [{ name: "Espresso Cord", itemIds: ESPRESSO.slice() }]
  );
  return withBaseKeys(h, ITEMS);
}

describe("coreOutfitKey (PC-119)", () => {
  it("the core is bottom + shoes; the top does not change it", () => {
    assert.strictEqual(coreOutfitKey(["fl", "co", "ws"], ITEMS), coreOutfitKey(ESPRESSO, ITEMS));
    assert.notStrictEqual(coreOutfitKey(["fl", "co", "os"], ITEMS), coreOutfitKey(ESPRESSO, ITEMS));
    assert.notStrictEqual(coreOutfitKey(["fl", "ab", "ws"], ITEMS), coreOutfitKey(ESPRESSO, ITEMS));
  });

  it("a bottom without shoes is not a pairing", () => {
    assert.strictEqual(coreOutfitKey(["fl", "co"], ITEMS), "");
    assert.strictEqual(coreOutfitKey(["ws"], ITEMS), "");
  });
});

describe("todayRepeatProblem core repeat (PC-119)", () => {
  it("same pants+shoes under a different top is a repeat", () => {
    const p = todayRepeatProblem(["fl", "co", "ws"], history(), ITEMS);
    assert.ok(p, "the Round 17 pick passed as fresh");
    assert.match(p, /bottom \+ shoes/);
  });

  it("rotating the shoes or the bottom clears it", () => {
    assert.strictEqual(todayRepeatProblem(["fl", "co", "os"], history(), ITEMS), null);
    assert.strictEqual(todayRepeatProblem(["fl", "ab", "ws"], history(), ITEMS), null);
  });

  it("a saved-only core match does not trigger the repair (it gets a note)", () => {
    const h = withBaseKeys(assembleTodayHistory([], [], [
      { name: "Espresso Cord", itemIds: ESPRESSO.slice() },
    ]), ITEMS);
    assert.strictEqual(todayRepeatProblem(["fl", "co", "ws"], h, ITEMS), null);
  });
});

describe("saved outfits in history (PC-119)", () => {
  it("assembly keeps saved names and dedupes by combination", () => {
    const h = assembleTodayHistory([], [], [
      { name: "Espresso Cord", itemIds: ESPRESSO.slice() },
      { name: "Espresso Cord v2", itemIds: ["ws", "co", "at"] },
      { name: "Solo", itemIds: ["co"] },
    ]);
    assert.strictEqual(h.saved.length, 1);
    assert.strictEqual(h.saved[0].name, "Espresso Cord");
    assert.strictEqual(h.saved[0].kind, "saved");
  });

  it("the note names the saved combination a pick repeats", () => {
    assert.strictEqual(savedCombinationNote(ESPRESSO.slice(), history()), "Espresso Cord");
    assert.strictEqual(savedCombinationNote(["fl", "co", "ws"], history()), null);
    assert.strictEqual(savedCombinationNote(ESPRESSO.slice(), null), null);
  });

  it("the brief names saved outfits and states the rotation rule", () => {
    const out = assembleContext({
      items: ITEMS, messages: sanitizeMessages([{ role: "user", text: "dress me" }]),
      styleProfile: [], previousPick: null, references: { articles: [], outfits: [] },
      weatherContext: null, vibe: null, vibeProfile: null, tripContext: null,
      pins: [], today: "2026-12-29", todayPick: null, todayHistory: history(),
    });
    const sys = out.config.systemInstruction;
    assert.ok(sys.includes("RECENT HISTORY"), "brief section missing");
    assert.ok(sys.includes('Saved outfit "Espresso Cord"'), "saved line missing");
    assert.match(sys, /bottom \+ shoes/);
  });
});

describe("loadTodayHistory saved outfits (PC-119)", () => {
  it("reads recent saved outfits alongside wears and picks", async () => {
    const outfitDocs = [
      { data: () => ({ name: "Espresso Cord", itemIds: ESPRESSO.slice() }) },
      { data: () => ({ shortName: "Fogline", itemIds: ["fl", "ab", "os"] }) },
    ];
    const db = {
      collection: () => ({
        doc: () => ({
          collection: (name2) => {
            if (name2 === "wear_events") {
              return { where: () => ({ where: () => ({ limit: () => ({ get: async () => ({ docs: [] }) }) }) }) };
            }
            if (name2 === "outfits") {
              return { orderBy: () => ({ limit: () => ({ get: async () => ({ docs: outfitDocs }) }) }) };
            }
            return { doc: () => ({ get: async () => ({ exists: false, data: () => ({}) }) }) };
          },
        }),
      }),
    };
    const h = await loadTodayHistory(db, "u1", "2026-12-29",
      { start: new Date("2026-12-23T08:00:00.000Z"), end: new Date("2026-12-30T08:00:00.000Z") });
    assert.strictEqual(h.saved.length, 2);
    assert.strictEqual(h.saved[0].name, "Espresso Cord");
    assert.strictEqual(h.saved[1].name, "Fogline", "shortName is the fallback name");
  });
});

describe("history reaches chat picks (PC-119)", () => {
  it("the callable loads history beyond Today generations, minus trip/demo turns", () => {
    const idx = fs.readFileSync(path.join(__dirname, "..", "functions", "index.js"), "utf8");
    const start = idx.indexOf("let todayHistory = null;");
    assert.ok(start > -1, "history load missing");
    const block = idx.slice(start, start + 900);
    assert.ok(!/if \(data\.todayGeneration === true && today\)/.test(block),
      "history is still scoped to Today generations only");
    assert.match(block, /tripContext/, "trip turns must keep their own context rules");
    assert.match(block, /demoWardrobe/, "demo turns have no real history");
  });

  it("the chat payload sends its local window", () => {
    const html = fs.readFileSync(path.join(__dirname, "..", "public", "index.html"), "utf8");
    const anchor = html.indexOf("PC-119: the local history window rides chat calls too");
    assert.ok(anchor > -1, "chat payload window comment missing");
    const around = html.slice(anchor, anchor + 300);
    assert.ok(around.includes("todayWindow: todayHistoryWindow()"),
      "chat calls do not send the local history window");
  });
});
