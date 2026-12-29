// PC-118: the Today worn banner stayed stale after logging worn
// from the stylist sheet — the chat wear-log path never called
// maybeRenderToday(), so Today kept its pre-log render until the
// user navigated away and back. The refresh now lives inside
// logWearForOutfit's success paths, covering both the outfit-card
// "Wore it today" and the worn-proposal "Log as worn" callbacks.
// Run from hosting/: node --test tests/pc118-today-banner.test.js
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

const logWearForOutfit = extractClientFn("logWearForOutfit", "msg, done");

let todayRenders = 0;
global.maybeRenderToday = function () { todayRenders++; };
global.currentUser = { uid: "u1" };
global.localTodayStr = function () { return "2026-12-29"; };
global.itemById = function (id) { return { id: id, name: "Piece " + id }; };
global.recordVibeSignal = function () {};
global.vibeDeltasForItems = function () { return {}; };
global.showToast = function () {};
global.friendlyError = function () { return "error"; };
global.firebase = {
  firestore: {
    Timestamp: { fromDate: function (d) { return d; } },
    FieldValue: { serverTimestamp: function () { return "ts"; } },
  },
};

function stubDb(opts) {
  const query = {
    where: function () { return query; },
    get: function () {
      return Promise.resolve({ empty: !opts.alreadyLogged });
    },
  };
  global.db = {
    collection: function () {
      return {
        doc: function () {
          return {
            collection: function () {
              return {
                where: query.where,
                doc: function () {
                  return {
                    set: function () {
                      return opts.writeFails
                        ? Promise.reject(new Error("write failed"))
                        : Promise.resolve();
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
  };
}

function logWear(msg) {
  return new Promise(function (resolve) {
    logWearForOutfit(msg, resolve);
  });
}

describe("PC-118: chat wear log refreshes Today", function () {
  test("a fresh wear write refreshes Today once", async function () {
    todayRenders = 0;
    stubDb({ alreadyLogged: false });
    const ok = await logWear({ outfit: { itemIds: ["a", "b"], savedId: "o1" } });
    assert.equal(ok, true);
    assert.equal(todayRenders, 1, "Today must re-render after the wear lands");
  });

  test("the already-logged guard path also refreshes Today", async function () {
    todayRenders = 0;
    stubDb({ alreadyLogged: true });
    const ok = await logWear({ outfit: { itemIds: ["a"], savedId: "o1" } });
    assert.equal(ok, true);
    assert.equal(todayRenders, 1);
  });

  test("a failed write does not refresh Today", async function () {
    todayRenders = 0;
    stubDb({ alreadyLogged: false, writeFails: true });
    const ok = await logWear({ outfit: { itemIds: ["a"], savedId: "o1" } });
    assert.equal(ok, false);
    assert.equal(todayRenders, 0);
  });
});
