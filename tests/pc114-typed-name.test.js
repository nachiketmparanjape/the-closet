// PC-114: the name typed at upload lost to the AI label on the
// card and in the detail heading, because the single-add save
// wrote shortName from the AI suggestion whenever one existed —
// and the later describeItem heal overwrote the stored typed name
// entirely. The typed name now wins for the card label, and the
// heal must not touch a user-set name.
// Run from hosting/: node --test tests/pc114-typed-name.test.js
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

const healNameFields = extractClientFn("healNameFields", "item, ai");
// The guard is the thing under test, not the cap — a stub cap is
// enough here (the real cap is covered by its own tests).
global.capShortName = (t) => String(t || "").split(/\s+/).slice(0, 5).join(" ");

describe("healNameFields", function () {
  const ai = { name: "Navy crew-neck t-shirt", shortName: "Navy crewneck tee" };

  test("a user-set name is never overwritten by the heal", function () {
    assert.equal(healNameFields({ nameSource: "user", name: "QA Navy Test Tee R12" }, ai), null);
  });

  test("an AI-named item heals from the AI as before", function () {
    assert.deepEqual(healNameFields({ nameSource: "ai", name: "Navy crew-neck t-shirt" }, ai), {
      name: "Navy crew-neck t-shirt",
      shortName: "Navy crewneck tee",
    });
  });

  test("a legacy item with no nameSource heals as before (safe default)", function () {
    assert.deepEqual(healNameFields({ name: "Untitled item" }, ai), {
      name: "Navy crew-neck t-shirt",
      shortName: "Navy crewneck tee",
    });
  });

  test("a missing AI short_name derives from the AI name", function () {
    assert.deepEqual(healNameFields({ nameSource: "ai" }, { name: "Navy crew-neck t-shirt", shortName: "" }), {
      name: "Navy crew-neck t-shirt",
      shortName: "Navy crew-neck t-shirt",
    });
  });
});

describe("source pins", function () {
  test("the single-add save prefers the typed name for the card label", function () {
    assert.ok(/shortName: \(nameTouched && typedName\) \? capShortName\(typedName\) : \(\(aiSuggestion && aiSuggestion\.shortName\) \|\| capShortName\(typedName\)\)/.test(html), "the save must prefer the typed name for shortName");
    assert.ok(/nameSource: \(nameTouched && typedName\) \? "user" : "ai"/.test(html), "the save must record nameSource");
  });

  test("typing the name is tracked on the name field, like the category pick", function () {
    assert.ok(/document\.getElementById\("nameInput"\)\.addEventListener\("input", function \(\) \{\n\s+nameTouched = true;/.test(html), "a nameInput input listener must set nameTouched");
    assert.ok(/nameTouched = false;/.test(html), "nameTouched must reset on a new upload");
  });

  test("the heal writes the AI name only through the guard", function () {
    assert.ok(/var nameFields = healNameFields\(it, ai\);/.test(html), "the heal must call healNameFields");
    assert.ok(/if \(nameFields\) \{ healUpdate\.name = nameFields\.name; healUpdate\.shortName = nameFields\.shortName; \}/.test(html), "the heal must apply the guarded fields only when present");
  });

  test("an edited name is marked user-set, and a bulk add is marked AI", function () {
    assert.ok(/nameSource: "user",/.test(html), "the edit-dialog save must mark nameSource user");
    assert.ok(/nameSource: "ai",/.test(html), "the bulk save must mark nameSource ai");
  });
});
