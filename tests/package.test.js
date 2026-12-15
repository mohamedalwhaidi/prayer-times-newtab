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
  assert.equal(manifest.version, "1.1.0");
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

test("source links in app.js open safely in a new tab and allow https only", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.match(app, /u\.protocol === "https:"/);
  assert.match(app, /class="rem-link" href="\$\{esc\(href\)\}" target="_blank" rel="noopener noreferrer"/);
});

test("page loads local scripts only, in dependency order", () => {
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(scripts, ["locations.js", "core.js", "content.js", "app.js"]);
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
    "_locales/en/messages.json", "_locales/ar/messages.json", "icons/icon-128.png", "img/bg/1.jpg", "img/bg/6.jpg"];
  for (const f of needed) assert.ok(list.includes(f), `zip is missing ${f}`);
  assert.ok(!list.some((f) => f.startsWith("tests/") || f === "package.json"), "dev files stay out of the package");
  assert.match(zip, /prayer-times-newtab-1\.1\.0\.zip$/);
});
