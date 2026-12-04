const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const source = fs.readFileSync(process.env.TRACKER_TEST_SOURCE || path.join(__dirname, "../app/m/vilt-tracker/Tracker.tsx"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
});
const fixtureModule = { exports: {} };
new Function("module", "exports", "require", outputText)(
  fixtureModule, fixtureModule.exports, (id) => id.endsWith(".module.css") ? {} : require(id),
);
const { Tracker } = fixtureModule.exports;
const render = (D, only, asOf = "2026-12-04") => renderToStaticMarkup(React.createElement(Tracker, {
  data: { D, meta: { asOf, windowLabel: "Dec – Jan", year: 2026 } }, only,
}));

test("empty feed leaves all three embedded trainer trackers renderable", () => {
  for (const name of ["Andrew", "Anthony", "Paul", undefined]) {
    assert.match(render([], name), /No upcoming sessions are listed/);
  }
});

test("normal schedule retains the month summary and the class link", () => {
  const html = render([["12/04/2026", "Friday", "9:30 AM", "10:30 AM", "Andrew", "Example Workshop", "fake-class"]], "Andrew");
  assert.match(html, /1 training days in December/);
  assert.match(html, /event-details\/fake-class/);
  assert.doesNotMatch(html, /No upcoming sessions are listed/);
});

test("a selected trainer with no matching rows still gets the existing filtered empty state", () => {
  const html = render([["12/04/2026", "Friday", "9:30 AM", "10:30 AM", "Andrew", "Example Workshop", "fake-class"]], "Anthony");
  assert.match(html, /No sessions match that filter/);
  assert.doesNotMatch(html, /event-details\/fake-class/);
});

test("an empty schedule also works without a usable as-of date", () => {
  assert.match(render([], "Paul", "invalid"), /No upcoming sessions are listed/);
});
