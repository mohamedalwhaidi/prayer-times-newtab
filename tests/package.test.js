"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const html = fs.readFileSync(path.join(root, "newtab.html"), "utf8");

test("manifest: minor version bump, service worker, opt-in notifications", () => {
  assert.equal(manifest.version, "1.3.0");
  assert.equal(manifest.background.service_worker, "background.js");
  assert.ok(manifest.permissions.includes("alarms"));
  assert.ok(!manifest.permissions.includes("notifications"), "notifications must stay optional");
  assert.deepEqual(manifest.optional_permissions, ["notifications"]);
  assert.ok(!manifest.permissions.includes("geolocation"), "no GPS");
  assert.deepEqual(manifest.host_permissions, [
    "https://api.aladhan.com/*",
    "https://geocoding-api.open-meteo.com/*",
  ], "source links must not add host permissions");
});

test("search box uses the browser's default search engine (Chrome Web Store single purpose)", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.ok(manifest.permissions.includes("search"));
  assert.ok(!manifest.chrome_settings_overrides, "must not change the default search provider");
  assert.doesNotMatch(html, /<form[^>]*\baction=/, "no hardcoded search engine in the form");
  assert.doesNotMatch(html + app, /google\.[a-z.]+\/search|bing\.com|duckduckgo\.com/i);
  assert.match(app, /chrome\.search\.query\(\{ text, disposition: "CURRENT_TAB" \}\)/);
});

test("source links in app.js open safely in a new tab and allow https only", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /u\.protocol === "https:"/);
  assert.match(app, /class="rem-link" href="\$\{esc\(href\)\}" target="_blank" rel="noopener noreferrer"/);
});

test("page loads local scripts only, in dependency order", () => {
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(scripts, ["locations.js", "core.js",
    "data/ar.js", "data/en.js", "data/fr.js", "data/tr.js", "data/id.js", "data/ur.js",
    "lang/fr.js", "lang/tr.js", "lang/id.js", "lang/ur.js", "content.js", "app.js"]);
  assert.ok(!/https?:\/\/[^"]*\.js/.test(html));
  const bg = fs.readFileSync(path.join(root, "background.js"), "utf8");
  assert.match(bg, /importScripts\("locations.js", "core.js"\)/);
});

test("every id used by app.js exists in newtab.html", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const dynamic = new Set(["taskInput", "taskDone", "taskAdd", "taskEdit", "taskDel", "editSites"]);
  const ids = new Set([...app.matchAll(/\$\("([A-Za-z0-9]+)"\)/g)].map((m) => m[1]));
  for (const id of ids) if (!dynamic.has(id)) assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
});

test("build.sh packages every runtime file", () => {
  const out = execFileSync("sh", [path.join(root, "build.sh")], { cwd: root, encoding: "utf8" });
  const zip = path.join(root, out.trim().split("\n").pop());
  const list = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" }).split("\n");
  const needed = ["manifest.json", "newtab.html", "style.css", "app.js", "core.js", "content.js", "background.js", "locations.js",
    "_locales/en/messages.json", "_locales/ar/messages.json", "icons/icon-128.png",
    ...["ar", "en", "fr", "tr", "id", "ur"].map((l) => `data/${l}.js`),
    ...["fr", "tr", "id", "ur"].map((l) => `lang/${l}.js`),
    ...Array.from({ length: 15 }, (_, i) => `img/bg/${i + 1}.jpg`)];
  for (const f of needed) assert.ok(list.includes(f), `zip is missing ${f}`);
  assert.ok(!list.some((f) => f.startsWith("tests/") || f === "package.json"), "dev files stay out of the package");
  assert.match(zip, /prayer-times-newtab-1\.3\.0\.zip$/);

  const localeRoot = path.join(root, "_locales");
  const locales = fs.readdirSync(localeRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  assert.ok(locales.includes("en") && locales.includes("ar"));
  for (const locale of locales) {
    const raw = fs.readFileSync(path.join(localeRoot, locale, "messages.json"), "utf8");
    const messages = JSON.parse(raw);
    assert.equal(typeof messages.appName.message, "string", `${locale} appName`);
    assert.ok(messages.appName.message.length > 0 && messages.appName.message.length <= 75, `${locale} appName length`);
    assert.equal(typeof messages.shortName.message, "string", `${locale} shortName`);
    assert.ok(messages.shortName.message.length > 0, `${locale} shortName`);
    assert.equal(typeof messages.appDesc.message, "string", `${locale} appDesc`);
    assert.ok(messages.appDesc.message.length > 0 && messages.appDesc.message.length <= 132, `${locale} appDesc length ${messages.appDesc.message.length}`);
    assert.ok(list.includes(`_locales/${locale}/messages.json`), `zip is missing _locales/${locale}/messages.json`);
  }
});

test("docs site exposes SEO and GEO files", () => {
  for (const file of ["docs/index.html", "docs/robots.txt", "docs/sitemap.xml", "docs/llms.txt"]) {
    assert.ok(fs.existsSync(path.join(root, file)), `missing ${file}`);
  }
  const index = fs.readFileSync(path.join(root, "docs/index.html"), "utf8");
  const match = index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, "index.html is missing JSON-LD");
  const data = JSON.parse(match[1]);
  const types = data["@graph"].map((node) => node["@type"]);
  assert.ok(types.includes("SoftwareApplication"));
  assert.ok(types.includes("FAQPage"));
});
