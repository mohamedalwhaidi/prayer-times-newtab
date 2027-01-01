"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const PT = require("../core.js");
const C = require("../content.js");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const CODES = ["fr", "tr", "id", "ur"];
const langs = Object.fromEntries(CODES.map((l) => [l, require(`../lang/${l}.js`)]));
const app = read("app.js");
const html = read("newtab.html");
// app.js needs a DOM, so evaluate only its ELEMENTS and T literals.
const ELEMENTS = JSON.parse(app.match(/const ELEMENTS = (\[.*?\]);/)[1]);
const T = new Function("PT", `return ${app.match(/const T = (\{[\s\S]*?\n\});/)[1]};`)(PT);

test("every language file registers under its code", () => {
  const page = { self: {} };
  vm.createContext(page);
  for (const l of CODES) vm.runInContext(read(`lang/${l}.js`), page);
  assert.deepEqual(Object.keys(page.self.PTLang), CODES);
  for (const l of CODES) assert.equal(JSON.stringify(page.self.PTLang[l]), JSON.stringify(langs[l]), l);
});

test("interface strings are complete and non-empty", () => {
  const used = [
    ...[...app.matchAll(/T\[L\]\.(\w+)/g)].map((m) => m[1]),
    ...[...html.matchAll(/data-i18n(?:-ph|-title)?="([^"]+)"/g)].map((m) => m[1]),
    ...ELEMENTS.map((k) => `el_${k}`),
  ].filter((k) => k !== "names");
  const expected = Object.keys(T.en).filter((k) => k !== "names").sort();
  assert.deepEqual(Object.keys(T.ar).filter((k) => k !== "names").sort(), expected);
  for (const k of used) assert.ok(expected.includes(k), `T.en is missing ${k}`);
  for (const l of CODES) {
    assert.deepEqual(Object.keys(langs[l].t).sort(), expected, l);
    for (const [k, v] of Object.entries(langs[l].t)) assert.ok(typeof v === "string" && v.trim(), `${l}.${k} is empty`);
  }
  for (const t of [T.ar, T.en, ...CODES.map((l) => langs[l].t)]) assert.ok(t.focusBtn.includes("{name}"), t.focusBtn);
});

test("months, adhkar meanings and special days cover everything", () => {
  for (const l of CODES) {
    const d = langs[l];
    assert.equal(d.hijri.length, 12, l);
    assert.ok(d.hijri.every((m) => m.trim()), l);
    assert.deepEqual(Object.keys(d.adhkar).sort(), C.ADHKAR.map((x) => x.id).sort(), l);
    assert.ok(Object.values(d.adhkar).every((v) => v.trim()), l);
    assert.deepEqual(Object.keys(d.special).sort(), Object.keys(C.SPECIAL).sort(), l);
    for (const [k, v] of Object.entries(d.special)) assert.ok(v.title.trim() && v.text.trim(), `${l}.${k}`);
  }
});

test("Urdu uses Urdu letters, not their Arabic look-alikes", () => {
  const all = JSON.stringify([langs.ur, PT.NAMES.ur, PT.NOTIFY.ur]);
  assert.doesNotMatch(all, /[\u0629\u0643\u0647\u0649\u064A]/);
});

test("prayer names and notification titles exist in all six languages", () => {
  assert.deepEqual(PT.LANGS, ["ar", "en", ...CODES]);
  for (const l of PT.LANGS) {
    assert.deepEqual(Object.keys(PT.NAMES[l]), PT.PRAYERS, l);
    assert.ok(PT.NOTIFY[l].includes("{name}"), l);
  }
});
