// PC-112: Today showed no weather label whenever the browser had
// no location — renderToday created the chip hidden and only unhid
// it when getWeatherSummary() resolved a summary. The chip now
// becomes a tappable "Set location" door instead of vanishing, and
// shows the weather once the location settles.
// Run from hosting/: node --test tests/pc112-today-weather.test.js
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

const refreshTodayWeatherChip = extractClientFn("refreshTodayWeatherChip", "wchip, token");
// The helper calls itself by bare name from the chip's onclick
// handler, so it must live on global like any other bare-name callee.
global.refreshTodayWeatherChip = refreshTodayWeatherChip;

function fakeChip() {
  const classes = new Set();
  return {
    textContent: "",
    hidden: true,
    onclick: null,
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
  };
}

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe("refreshTodayWeatherChip", function () {
  test("weather available: the chip shows the summary, visible, not an action", async function () {
    global.getWeatherSummary = () => Promise.resolve("52°F, clear");
    global.todayState = { renderToken: 7 };
    const chip = fakeChip();
    await refreshTodayWeatherChip(chip, 7);
    assert.equal(chip.textContent, "52°F, clear");
    assert.equal(chip.hidden, false);
    assert.equal(chip.classList.contains("today-weather-action"), false);
    assert.equal(chip.onclick, null);
  });

  test("no weather: the chip shows 'Set location', visible, and tappable — never hidden", async function () {
    global.getWeatherSummary = () => Promise.resolve(null);
    global.todayState = { renderToken: 7 };
    const chip = fakeChip();
    await refreshTodayWeatherChip(chip, 7);
    assert.equal(chip.textContent, "Set location");
    assert.equal(chip.hidden, false);
    assert.equal(chip.classList.contains("today-weather-action"), true);
    assert.equal(typeof chip.onclick, "function");
  });

  test("tapping Set location re-checks once the location settles and shows the weather", async function () {
    let calls = 0;
    global.getWeatherSummary = () => Promise.resolve(calls++ === 0 ? null : "52°F, clear");
    let locationAsked = 0;
    global.setLocationFromSheet = () => { locationAsked++; return Promise.resolve(); };
    global.todayState = { renderToken: 7 };
    const chip = fakeChip();
    await refreshTodayWeatherChip(chip, 7);
    assert.equal(chip.textContent, "Set location");
    chip.onclick();
    assert.equal(locationAsked, 1);
    await flush();
    await flush();
    assert.equal(chip.textContent, "52°F, clear");
    assert.equal(chip.classList.contains("today-weather-action"), false);
  });

  test("a stale render token leaves the chip untouched", async function () {
    global.getWeatherSummary = () => Promise.resolve("52°F, clear");
    global.todayState = { renderToken: 7 };
    const chip = fakeChip();
    await refreshTodayWeatherChip(chip, 6);
    assert.equal(chip.textContent, "");
    assert.equal(chip.hidden, true);
  });

  test("a weather fetch failure shows the door too, not a hidden chip", async function () {
    global.getWeatherSummary = () => Promise.resolve("");
    global.todayState = { renderToken: 7 };
    const chip = fakeChip();
    await refreshTodayWeatherChip(chip, 7);
    assert.equal(chip.textContent, "Set location");
    assert.equal(chip.hidden, false);
  });
});

describe("source pins", function () {
  test("renderToday hands the chip to the helper instead of inlining the weather check", function () {
    assert.ok(/refreshTodayWeatherChip\(wchip, token\);/.test(html), "renderToday must call refreshTodayWeatherChip(wchip, token)");
    assert.doesNotMatch(html, /getWeatherSummary\(\)\.then\(function \(s\) \{\n\s+if \(s && token === todayState\.renderToken\)/);
  });

  test("setLocationFromSheet returns its promise so the chip can re-check after the location settles", function () {
    assert.ok(/return requestPositionNow\(\)\.then\(function \(c\) \{/.test(html), "setLocationFromSheet must return requestPositionNow().then(...)");
  });

  test("the action chip looks tappable", function () {
    assert.ok(/\.today-weather\.today-weather-action \{ cursor: pointer;/.test(html), "the .today-weather-action rule must set cursor: pointer");
  });
});
