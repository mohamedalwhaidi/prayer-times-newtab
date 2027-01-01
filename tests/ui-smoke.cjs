/* Optional browser smoke test: loads the unpacked extension in Chromium via Playwright.
   Usage: PLAYWRIGHT=/path/to/node_modules/playwright [CHROME=/path/to/chrome] node tests/ui-smoke.cjs [outDir]
   Network is mocked; nothing leaves the machine. */
"use strict";
const path = require("node:path");
const assert = require("node:assert/strict");
const { calendarJson, monthFromUrl } = require("./helpers.js");

let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT || "playwright")); }
catch { console.log("SKIP: playwright not found (set PLAYWRIGHT=/path/to/node_modules/playwright)"); process.exit(0); }

const dir = path.join(__dirname, "..");
const out = process.argv[2] || path.join(require("node:os").tmpdir(), "pt-smoke");
require("node:fs").mkdirSync(out, { recursive: true });
// 15 Dec 2026, Cairo (UTC+2). Asr is 15:00 local in the mock calendar.
const T0 = Date.UTC(2026, 11, 15, 13 - 2, 0);
const MIN = 60000;

(async () => {
  const ctx = await chromium.launchPersistentContext("", {
    executablePath: process.env.CHROME || undefined, headless: true, timezoneId: "Africa/Cairo", locale: "ar",
    args: [`--disable-extensions-except=${dir}`, `--load-extension=${dir}`],
  });
  const errors = [], unexpectedReqs = [];
  let api = 0, offline = false, hijriOverride = null;
  ctx.on("page", (p) => {
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (req) => {
      const u = req.url();
      if (/^https?:\/\//.test(u) && !/^https:\/\/(api\.aladhan\.com|geocoding-api\.open-meteo\.com|commons\.wikimedia\.org)\//.test(u)) unexpectedReqs.push(u);
    });
  });
  await ctx.route("https://api.aladhan.com/**", (r) => {
    api++;
    if (offline) return r.abort();
    const json = calendarJson(...monthFromUrl(r.request().url()), () => ({}));
    if (hijriOverride) for (const d of json.data) d.date.hijri = hijriOverride;
    return r.fulfill({ json });
  });
  await ctx.route("https://geocoding-api.open-meteo.com/**", (r) => r.fulfill({ json: { results: [] } }));
  await ctx.route("https://commons.wikimedia.org/**", (r) => r.fulfill({ json: { query: { pages: {} } } }));
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker", { timeout: 10000 });
  const newtab = worker.url().split("/").slice(0, 3).join("/") + "/newtab.html";
  const open = async (t, size) => {
    const p = await ctx.newPage();
    await p.clock.install({ time: t });
    if (size) await p.setViewportSize(size);
    await p.goto(newtab);
    await p.waitForFunction(() => document.querySelectorAll("#times li").length === 6, null, { timeout: 8000 });
    return p;
  };
  const text = (p, sel) => p.$eval(sel, (e) => e.textContent.trim());
  const visible = (p, sel) => p.$eval(sel, (e) => !!(e.offsetWidth || e.offsetHeight));

  // 1) First use, Arabic: location confirmation pill, then confirm.
  let p = await open(T0, { width: 1280, height: 800 });
  const bgIs = (re) => p.waitForFunction((src) => [...document.querySelectorAll(".bg.on")].some((e) => new RegExp(src).test(e.style.backgroundImage)), re, { timeout: 5000 });
  await bgIs("img/bg/[456]\\.jpg"); // default "online" falls back cleanly to midday local image when mocked empty
  await worker.evaluate(() => chrome.storage.sync.set({ bg: "time" }));
  await p.waitForFunction(() => document.body.dataset.phase === "day", null, { timeout: 3000 });
  assert.equal(await p.evaluate(() => document.documentElement.dir), "rtl");
  assert.equal(await visible(p, "#confirm"), true);
  assert.match(await text(p, "#confirmText"), /مصر؟$/);
  assert.equal(await text(p, "#confirmChange"), "تغيير");
  await p.screenshot({ path: `${out}/ar-1280-first-use.png` });
  await p.click("#confirmYes");
  assert.equal(await visible(p, "#confirm"), false);
  assert.equal(await visible(p, "#placeBtn"), true);
  assert.equal((await worker.evaluate(() => chrome.storage.sync.get("locConfirmed"))).locConfirmed, true);

  // 2) Countdown at 13:00 targets Asr; focus button names it.
  assert.equal(await text(p, "#nextLabel"), "الصلاة القادمة");
  assert.equal(await text(p, "#nextName"), "العصر");
  assert.match(await text(p, "#nextCount"), /^(02:00:00|01:59:[0-5]\d)$/);
  assert.equal(await text(p, "#focusBtn"), "ركّز حتى العصر");

  // 3) Today's task: Enter saves, Escape cancels, checkbox completes.
  await p.click("#taskAdd");
  await p.keyboard.type("مراجعة الورد");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".task-text");
  assert.equal(await text(p, ".task-text"), "مراجعة الورد");
  await p.click("#taskEdit");
  await p.keyboard.type(" X");
  await p.keyboard.press("Escape");
  await p.waitForSelector(".task-text");
  assert.equal(await text(p, ".task-text"), "مراجعة الورد");
  assert.equal(await p.$eval("#panel", (e) => e.classList.contains("open")), false, "Escape in the task field doesn't touch the drawer");
  await p.click("#taskDone");
  await p.waitForFunction(() => document.querySelector(".task-item.done"), null, { timeout: 3000 });
  assert.equal((await worker.evaluate(() => chrome.storage.local.get("task"))).task.done, true);

  // 4) Pins: pencil opens drawer at pins, add one, it shows first.
  await p.click("#editSites");
  await p.waitForSelector("#panel.open");
  await p.fill("#pinUrl", "javascript:alert(1)");
  await p.click("#pinSubmit");
  assert.match(await text(p, "#pinMsg"), /رابط/);
  await p.fill("#pinTitle", "القرآن");
  await p.fill("#pinUrl", "quran.com");
  await p.click("#pinSubmit");
  await p.fill("#pinUrl", "example.org");
  await p.click("#pinSubmit");
  await p.waitForSelector('#pinList li[data-i="1"]');
  await p.click('#pinList li[data-i="1"] button[data-a="up"]');
  await p.waitForFunction(() => document.querySelector("#sites a")?.getAttribute("href") === "https://example.org/", null, { timeout: 3000 });
  const hrefs = await p.$$eval("#sites a", (a) => a.map((x) => x.getAttribute("href")));
  assert.deepEqual(hrefs.slice(0, 2), ["https://example.org/", "https://quran.com/"], "pins first, reordered");
  assert.equal(new Set(hrefs).size, hrefs.length, "no duplicate shortcuts");

  // 5) Visibility toggles.
  await p.click('label:has(input[data-show="clock"])');
  await p.waitForFunction(() => document.getElementById("clock").hidden, null, { timeout: 3000 });
  await p.click('label:has(input[data-show="clock"])');
  await p.waitForFunction(() => !document.getElementById("clock").hidden, null, { timeout: 3000 });
  await p.keyboard.press("Escape");

  // 6) Focus: starts, syncs to a second tab, ends from that tab.
  await p.click("#focusBtn");
  await p.waitForFunction(() => document.body.classList.contains("focusing"), null, { timeout: 3000 });
  assert.equal(await text(p, "#nextLabel"), "تركيز حتى");
  assert.equal(await text(p, "#focusBtn"), "إنهاء التركيز");
  assert.equal(await visible(p, "#sites"), false);
  assert.equal(await visible(p, "#reminder"), false);
  assert.equal(await visible(p, ".task-item"), true);
  await bgIs("img/bg/5\\.jpg"); // calm focus background
  const p2 = await open(T0 + 5000, { width: 1280, height: 800 });
  assert.equal(await p2.evaluate(() => document.body.classList.contains("focusing")), true);
  await p2.click("#focusBtn");
  await p.waitForFunction(() => !document.body.classList.contains("focusing"), null, { timeout: 3000 });
  await p2.close();

  // 7) Live phases.
  await p.clock.setFixedTime(T0 + 2 * 60 * MIN - 9 * MIN);
  await p.waitForFunction(() => document.getElementById("nextLabel").textContent === "اقترب وقت", null, { timeout: 3000 });
  assert.match(await text(p, "#nextCount"), /^0[89]:\d\d$/);
  assert.equal(await p.$eval('#times li[data-k="Asr"]', (e) => e.classList.contains("soon")), true);
  await p.clock.setFixedTime(T0 + 2 * 60 * MIN + 30000);
  await p.waitForFunction(() => document.getElementById("nextLabel").textContent === "حان الآن وقت", null, { timeout: 3000 });
  await bgIs("img/bg/10\\.jpg"); // adhan moment
  await p.clock.setFixedTime(T0 + 2 * 60 * MIN + 10 * MIN);
  await p.waitForFunction(() => document.getElementById("nextLabel").textContent === "مضى على أذان", null, { timeout: 3000 });
  assert.match(await text(p, "#nextCount"), /^10:0\d$/);
  // Evening adhkar shown after Asr, with clickable HTTPS source links and expandable meaning.
  assert.match(await text(p, ".rem-kind"), /أذكار المساء/);
  const checkLinks = async (page, sel, hostRe) => {
    const links = await page.$$eval(sel, (els) => els.map((a) => ({
      href: a.getAttribute("href"), target: a.getAttribute("target"), rel: a.getAttribute("rel"), text: a.textContent.trim(),
    })));
    assert.ok(links.length >= 1, `expected links for ${sel}`);
    for (const l of links) {
      assert.match(l.href, hostRe);
      assert.equal(l.target, "_blank");
      assert.equal(l.rel, "noopener noreferrer");
      assert.ok(l.text.length > 0);
    }
    const focused = await page.$eval(sel, (a) => { a.focus(); return document.activeElement === a; });
    assert.equal(focused, true, `link ${sel} must be keyboard focusable`);
  };
  await checkLinks(p, ".rem-special cite a.rem-link", /^https:\/\/sunnah\.com\//);
  await checkLinks(p, ".rem-src a.rem-link", /^https:\/\/sunnah\.com\//);
  await p.click(".rem-more summary");
  await p.click('.rem-tools button[data-a="kind"][data-k="verse"]');
  assert.equal(await text(p, ".rem-kind"), "آية اليوم");
  await checkLinks(p, ".rem-src a.rem-link", /^https:\/\/quran\.com\/\d+\/\d+(-\d+)?$/);
  assert.equal(await text(p, ".rem-more summary"), "التفسير");
  await p.click(".rem-more summary");
  await checkLinks(p, ".rem-credit a.rem-link", /^https:\/\/quranenc\.com\/ar\/browse\/\w+\/\d+$/);
  await p.click('.rem-tools button[data-a="kind"][data-k="hadith"]');
  assert.equal(await text(p, ".rem-kind"), "حديث اليوم");
  assert.ok((await text(p, ".rem-hadith")).length > 0);
  await checkLinks(p, ".rem-src a.rem-link", /^https:\/\/hadeethenc\.com\/ar\/browse\/hadith\/\d+$/);
  assert.equal(await p.$$eval(".rem-more", (els) => els.length), 0, "no details block on a hadith");
  // After Isha: tomorrow's Fajr.
  await p.clock.setFixedTime(Date.UTC(2026, 11, 15, 21 - 2, 0));
  await p.waitForFunction(() => document.getElementById("nextName").textContent === "الفجر", null, { timeout: 3000 });
  assert.equal(await text(p, '#times li[data-k="Fajr"] .tag'), "غداً");
  await p.screenshot({ path: `${out}/ar-1280-night.png` });
  await p.close();

  // 8) English, short viewport; Arabic phone width: no horizontal scroll, 3 columns.
  await worker.evaluate(() => chrome.storage.sync.set({ lang: "en" }));
  p = await open(T0, { width: 1280, height: 720 });
  assert.equal(await p.evaluate(() => document.documentElement.dir), "ltr");
  assert.equal(await text(p, "#focusBtn"), "Focus until Asr");
  await checkLinks(p, ".rem-special cite a.rem-link", /^https:\/\/sunnah\.com\//);
  await checkLinks(p, ".rem-src a.rem-link", /^https:\/\/quran\.com\/\d+\/\d+(-\d+)?$/);
  assert.equal(await text(p, ".rem-more summary"), "Translation");
  await p.click(".rem-more summary");
  await checkLinks(p, ".rem-credit a.rem-link", /^https:\/\/quranenc\.com\/en\/browse\/\w+\/\d+$/);
  await p.click('.rem-tools button[data-a="kind"][data-k="hadith"]');
  await checkLinks(p, ".rem-src a.rem-link", /^https:\/\/hadeethenc\.com\/en\/browse\/hadith\/\d+$/);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.screenshot({ path: `${out}/en-1280x720.png`, fullPage: true });
  await p.close();
  await worker.evaluate(() => chrome.storage.sync.set({ lang: "ar" }));
  p = await open(T0, { width: 390, height: 740 });
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no horizontal scroll on phones");
  assert.equal(await p.$eval("#times", (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length), 3);
  const headFits = () => p.$eval("#reminder", (card) => {
    const box = card.getBoundingClientRect();
    return [...card.querySelectorAll(".chip")].every((c) => { const r = c.getBoundingClientRect(); return r.left >= box.left && r.right <= box.right; });
  });
  assert.ok(await headFits(), "chips stay inside the card");
  await p.click('.rem-tools button[data-a="kind"][data-k="hadith"]');
  assert.ok(await headFits() && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "hadith fits on phones");
  await p.screenshot({ path: `${out}/ar-390.png`, fullPage: true });
  await p.close();

  // 9) Offline with a stale cache from another month: approximate times, bounded retries (no loop).
  await worker.evaluate(() => chrome.storage.local.clear());
  offline = false;
  p = await open(Date.UTC(2026, 10, 20, 10), { width: 1280, height: 800 }); // caches Nov + Dec
  await p.close();
  offline = true; api = 0;
  p = await open(Date.UTC(2027, 0, 3, 10), { width: 1280, height: 800 });
  assert.match(await text(p, "#status"), /بدون اتصال/);
  await p.clock.runFor(10000);
  await p.waitForTimeout(500);
  assert.ok(api <= 2, `offline retries are backed off (got ${api} requests)`);
  await p.close();

  // 10) Unsourced Eid greeting stays plain (no <cite> or <a> links inside .rem-special).
  await worker.evaluate(() => chrome.storage.local.clear());
  offline = false;
  hijriOverride = { day: "1", month: { number: 10, ar: "شوال", en: "Shawwal" }, year: "1448" };
  p = await open(T0, { width: 1280, height: 800 });
  assert.match(await text(p, ".rem-special"), /عيد الفطر/);
  assert.equal(await p.$$eval(".rem-special cite, .rem-special a", (els) => els.length), 0, "unsourced Eid greeting stays plain");
  hijriOverride = null;
  await p.close();

  // 11) Added interface languages: direction, localized names, reminder card, no overflow on phones.
  for (const [lang, dir, names, focusLabel] of [
    ["fr", "ltr", ["Fajr", "Chourouk", "Dhouhr", "Asr", "Maghrib", "Icha"], "Concentration jusqu'à Asr"],
    ["ur", "rtl", ["فجر", "طلوع آفتاب", "ظہر", "عصر", "مغرب", "عشاء"], "عصر تک توجہ"],
  ]) {
    await worker.evaluate((l) => chrome.storage.sync.set({ lang: l }), lang);
    p = await open(T0, { width: 390, height: 740 });
    assert.equal(await p.evaluate(() => document.documentElement.dir), dir);
    assert.deepEqual(await p.$$eval("#times .n", (els) => els.map((e) => e.textContent)), names);
    assert.equal(await text(p, "#focusBtn"), focusLabel);
    assert.ok((await text(p, ".rem-text")).length > 0);
    await p.clock.setFixedTime(T0 + 2 * 60 * MIN + 10 * MIN); // evening adhkar, with the translated meaning
    await p.waitForFunction(() => document.querySelector(".rem-more p")?.textContent.length > 0, null, { timeout: 3000 });
    assert.ok(await p.$eval("#reminder", (card) => {
      const box = card.getBoundingClientRect();
      return [...card.querySelectorAll(".chip")].every((c) => { const r = c.getBoundingClientRect(); return r.left >= box.left && r.right <= box.right; });
    }), `${lang}: chips stay inside the card`);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lang}: no horizontal scroll`);
    await p.screenshot({ path: `${out}/${lang}-390.png`, fullPage: true });
    await p.click("#openSettings");
    assert.equal(await p.$eval("#langSel", (e) => e.value), lang);
    await p.screenshot({ path: `${out}/${lang}-390-settings.png` });
    if (lang === "ur") {
      await p.selectOption("#langSel", "tr");
      await p.waitForFunction(() => document.documentElement.dir === "ltr" && document.querySelector("#times .n").textContent === "İmsak", null, { timeout: 3000 });
      assert.equal((await worker.evaluate(() => chrome.storage.sync.get("lang"))).lang, "tr");
    }
    await p.close();
  }

  assert.deepEqual(errors, []);
  assert.deepEqual(unexpectedReqs, [], "no remote requests to source links unless clicked");
  console.log("UI smoke OK. Screenshots:", out);
  await ctx.close();
})().catch(async (e) => { console.error(e); process.exitCode = 1; process.exit(1); });
