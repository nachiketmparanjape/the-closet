// PC-77–81: the unslop bundle from the 2026-11-08 audit round 2.
// Visual fixes; these pins hold the CSS/markup contract so a later
// edit cannot silently undo them. Phone-width truth is the
// founder's phone check.
// Run from hosting/: node --test tests/pc77-81-unslop.test.js
const fs = require("fs");
const path = require("path");
const { test, describe } = require("node:test");
const assert = require("node:assert");

const html = fs.readFileSync(path.join(__dirname, "..", "public", "index.html"), "utf8");

describe("PC-77: first paint matches the settled layout", function () {
  test("the head script mirrors home + hero state before paint", function () {
    assert.ok(/closetTodayHome/.test(html.slice(0, 2000)), "head script does not read the Today-home mirror");
    assert.ok(/boot-today/.test(html.slice(0, 2000)), "head script does not set boot-today");
    assert.ok(/closetHeroCompact/.test(html.slice(0, 2000)), "head script does not read the hero-compact mirror");
  });

  test("boot CSS hides the catalog hero for Today-home users", function () {
    assert.ok(/\.boot-today \.hero[^{]*\{[^}]*display: none/.test(html), "hero not hidden at boot");
    assert.ok(/\.boot-today #todayView \{ display: block; \}/.test(html), "Today not shown at boot");
  });

  test("switchView clears the boot class; the hero toggle writes its mirror", function () {
    assert.ok(/classList\.remove\("boot-today"\)/.test(html), "boot-today never cleared");
    assert.ok(/localStorage\.setItem\("closetHeroCompact"/.test(html), "hero-compact mirror never written");
  });
});

describe("PC-78: empty-state panel carries its illustration", function () {
  test("the hanger is large and strongly stroked", function () {
    const m = html.match(/\.hanger \{([^}]*)\}/);
    assert.ok(m, ".hanger rule missing");
    assert.ok(/min\(300px/.test(m[1]), "hanger still small in a 360px panel: " + m[1]);
    const s = html.match(/\.hanger path, \.hanger line \{([^}]*)\}/);
    assert.ok(s && /stroke-width: 2\.2/.test(s[1]), "hanger stroke still hairline");
  });
});

describe("PC-79: one title voice", function () {
  test("sheet titles use the serif, like modal titles", function () {
    const m = html.match(/\.sheet-title \{([^}]*)\}/);
    assert.ok(m, ".sheet-title rule missing");
    assert.ok(/Closet Serif/.test(m[1]), "sheet title is not serif: " + m[1]);
    assert.ok(!/text-transform: uppercase/.test(m[1]), "sheet title still small-caps");
  });
});

describe("PC-80: sample pick card reads in dark mode, labels on one line", function () {
  test("pick captions stay on one line", function () {
    const m = html.match(/\.today-pick-photos figcaption \{([^}]*)\}/);
    assert.ok(m, "figcaption rule missing");
    assert.ok(/white-space: nowrap/.test(m[1]), "captions can still wrap raggedly");
    assert.ok(/text-overflow: ellipsis/.test(m[1]), "long captions have no ellipsis");
  });

  test("sample photos lift in dark mode", function () {
    assert.ok(/today-sample-photos/.test(html), "sample photos carry no scoping class");
    assert.ok(/:root\[data-theme="dark"\] \.today-sample-photos img \{[^}]*brightness/.test(html),
      "no dark-mode lift for sample photos");
  });
});

describe("PC-81: small icons align with their text", function () {
  test("ic-sm sits on the text baseline", function () {
    const m = html.match(/svg\.ic-sm \{([^}]*)\}/);
    assert.ok(m, "svg.ic-sm rule missing");
    assert.ok(/vertical-align: -3px/.test(m[1]), "ic-sm still sits high: " + m[1]);
  });
});
