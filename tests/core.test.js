"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { PT, calendarJson, memStore, fakeFetch, ok, monthFromUrl } = require("./helpers.js");

const TZ = "Africa/Cairo";
const LOC = { name: "Cairo", cc: "EG", lat: 30.05, lng: 31.25, tz: TZ };
const S = PT.mergeSettings({});
const at = (y, m, d, h, mi) => PT.zonedToEpoch(y, m, d, h, mi, TZ);
const MIN = 60000;

function daysFor(y, m, fn) { return PT.parseCalendar(calendarJson(y, m, fn)); }

test("time zone conversion is DST-aware", () => {
  assert.equal(PT.zonedToEpoch(2026, 1, 15, 5, 0, "America/New_York"), Date.UTC(2026, 0, 15, 10, 0));
  assert.equal(PT.zonedToEpoch(2026, 7, 15, 5, 0, "America/New_York"), Date.UTC(2026, 6, 15, 9, 0));
  assert.equal(PT.todayKey("Asia/Tokyo", Date.UTC(2026, 11, 31, 16, 0)), "01-01-2027");
  assert.equal(PT.addDays("31-12-2026", 1), "01-01-2027");
  assert.equal(PT.addDays("01-03-2028", -1), "29-02-2028");
});

test("calendar parsing strips time zone suffixes and keeps the Hijri date", () => {
  const days = daysFor(2026, 12);
  assert.equal(Object.keys(days).length, 31);
  assert.deepEqual(days["15-12-2026"].t, { Fajr: "05:00", Sunrise: "06:30", Dhuhr: "12:00", Asr: "15:00", Maghrib: "17:00", Isha: "18:30" });
  assert.equal(days["15-12-2026"].hijri.month, 9);
});

test("live phases: soon, now, elapsed, countdown; sunrise excluded", () => {
  const { events } = PT.buildEvents(daysFor(2026, 12), "15-12-2026", TZ);
  const asr = at(2026, 12, 15, 15, 0);
  assert.equal(PT.prayerState(events, asr - 11 * MIN).phase, "countdown");
  let s = PT.prayerState(events, asr - 9 * MIN);
  assert.equal(s.phase, "soon"); assert.equal(s.prayer, "Asr"); assert.equal(s.ms, 9 * MIN);
  s = PT.prayerState(events, asr + 30000);
  assert.equal(s.phase, "now"); assert.equal(s.prayer, "Asr");
  s = PT.prayerState(events, asr + 10 * MIN);
  assert.equal(s.phase, "elapsed"); assert.equal(s.prayer, "Asr"); assert.equal(s.ms, 10 * MIN);
  s = PT.prayerState(events, asr + 25 * MIN);
  assert.equal(s.phase, "countdown"); assert.equal(s.prayer, "Maghrib");
  // 5 minutes before sunrise: no "soon" for Sunrise, counting down to Dhuhr.
  s = PT.prayerState(events, at(2026, 12, 15, 6, 25));
  assert.equal(s.phase, "countdown"); assert.equal(s.prayer, "Dhuhr");
});

test("after Isha the countdown targets tomorrow's Fajr with tomorrow's time", () => {
  const days = daysFor(2026, 12, (d) => (d === 16 ? { Fajr: "05:07" } : {}));
  const { events } = PT.buildEvents(days, "15-12-2026", TZ);
  const s = PT.prayerState(events, at(2026, 12, 15, 22, 0));
  assert.equal(s.prayer, "Fajr");
  assert.equal(s.next.key, "16-12-2026");
  assert.equal(s.next.at, at(2026, 12, 16, 5, 7));
  assert.equal(s.ms, 7 * 60 * MIN + 7 * MIN);
});

test("Isha elapsed window crosses midnight using yesterday's Isha", () => {
  const days = daysFor(2026, 12, () => ({ Isha: "23:55" }));
  const { events } = PT.buildEvents(days, "16-12-2026", TZ);
  const s = PT.prayerState(events, at(2026, 12, 16, 0, 5));
  assert.equal(s.phase, "elapsed"); assert.equal(s.prayer, "Isha"); assert.equal(s.ms, 10 * MIN);
});

test("Isha after midnight (high latitude) belongs to the next day", () => {
  const days = daysFor(2026, 6, () => ({ Maghrib: "22:10", Isha: "00:20" }));
  const { events } = PT.buildEvents(days, "15-06-2026", TZ);
  const isha = events.find((e) => e.key === "15-06-2026" && e.k === "Isha");
  assert.equal(isha.at, at(2026, 6, 16, 0, 20));
});

test("missing days fall back to the nearest cached day and are flagged approximate", () => {
  const days = daysFor(2026, 11);
  const r = PT.buildEvents(days, "02-12-2026", TZ);
  assert.equal(r.approx, true);
  assert.equal(r.srcToday, "30-11-2026");
  assert.equal(r.events.filter((e) => e.key === "02-12-2026").length, 6);
  assert.equal(PT.buildEvents({}, "02-12-2026", TZ).events.length, 0);
});

test("syncTimes fetches today's month and the next one at a month boundary", async () => {
  const store = memStore();
  const f = fakeFetch((u) => ok(calendarJson(...monthFromUrl(u))));
  const r = await PT.syncTimes(store, f, LOC, S, at(2026, 12, 31, 12, 0));
  assert.equal(f.calls.length, 2);
  assert.match(f.calls[0], /calendar\/2026\/12\?/);
  assert.match(f.calls[1], /calendar\/2027\/1\?/);
  assert.ok(!/method=/.test(f.calls[0]), "auto method lets the API choose");
  assert.equal(r.complete, true);
  // Already cached: no more requests, no writes.
  const writes = store.writes;
  const r2 = await PT.syncTimes(store, f, LOC, S, at(2026, 12, 31, 13, 0));
  assert.equal(f.calls.length, 2); assert.equal(store.writes, writes); assert.equal(r2.fetched, false);
});

test("syncTimes offline keeps the stale cache, reports the error and never writes", async () => {
  const store = memStore({ times: { key: PT.cacheKey(LOC, S), days: daysFor(2026, 11) } });
  const f = fakeFetch(() => { throw new TypeError("Failed to fetch"); });
  const r = await PT.syncTimes(store, f, LOC, S, at(2026, 12, 2, 12, 0));
  assert.equal(r.complete, false);
  assert.ok(r.error);
  assert.equal(store.writes, 0);
  assert.equal(Object.keys(r.cache.days).length, 30);
});

test("syncTimes drops the cache when location or method changes, prunes old days", async () => {
  const store = memStore({ times: { key: "old", days: daysFor(2026, 11) } });
  const f = fakeFetch((u) => ok(calendarJson(...monthFromUrl(u))));
  const r = await PT.syncTimes(store, f, LOC, { ...S, method: "5" }, at(2026, 12, 10, 12, 0));
  assert.match(f.calls[0], /method=5/);
  assert.ok(!r.cache.days["30-11-2026"]);
  assert.ok(!r.cache.days["06-12-2026"]);
  assert.ok(r.cache.days["07-12-2026"]);
});

test("time-aware background follows the prayer schedule with daily variation", () => {
  const { events } = PT.buildEvents(daysFor(2026, 12), "15-12-2026", TZ);
  const ph = (h, mi) => PT.bgPhase(events, "15-12-2026", at(2026, 12, 15, h, mi), TZ);
  assert.equal(ph(3, 0), "night");
  assert.equal(ph(5, 30), "dawn");
  assert.equal(ph(10, 0), "day");
  assert.equal(ph(16, 0), "sunset");
  assert.equal(ph(18, 0), "dusk");
  assert.equal(ph(20, 0), "night");
  const picks = new Set(["13-12-2026", "14-12-2026", "15-12-2026"].map((d) => PT.pickBg("day", d)));
  assert.deepEqual([...picks].sort((a, b) => a - b), [4, 5, 6]);
  for (const [phase, pool] of Object.entries(PT.BG_POOLS)) {
    assert.ok(pool.includes(PT.pickBg(phase, "15-12-2026")));
    for (const n of pool) assert.ok(n >= 1 && n <= PT.BG_COUNT);
  }
  assert.equal(PT.bgPhase([], "15-12-2026", Date.UTC(2026, 11, 15, 12), "UTC"), "day");
});

test("Wikimedia Commons online wallpaper parser, interleaver, cache and picker", async () => {
  const sample = {
    query: {
      pages: {
        "1": {
          title: "File:Blue_Mosque_Dusk.jpg",
          imageinfo: [{
            mime: "image/jpeg", width: 3200, height: 2000,
            thumburl: "https://upload.wikimedia.org/mosque.jpg",
            descriptionurl: "https://commons.wikimedia.org/wiki/File:Blue_Mosque_Dusk.jpg",
            extmetadata: { Artist: { value: "<a href='x'>Ali &amp; Co</a>" }, LicenseShortName: { value: "CC BY-SA 4.0" } },
          }],
        },
        "2": {
          title: "File:Tall_Minaret.jpg",
          imageinfo: [{ mime: "image/jpeg", width: 1200, height: 1800, thumburl: "https://upload.wikimedia.org/tall.jpg" }],
        },
        "3": {
          title: "File:Boy_in_Mosque.jpg",
          imageinfo: [{ mime: "image/jpeg", width: 3200, height: 2000, thumburl: "https://upload.wikimedia.org/boy.jpg" }],
        },
        "4": {
          title: "File:Http_Only.jpg",
          imageinfo: [{ mime: "image/jpeg", width: 3200, height: 2000, thumburl: "http://example.com/a.jpg" }],
        },
      },
    },
  };
  const parsed = PT.parseWikimediaBg(sample);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, "Blue Mosque Dusk");
  assert.equal(parsed[0].author, "Ali & Co");
  assert.equal(parsed[0].page, "https://commons.wikimedia.org/wiki/File:Blue_Mosque_Dusk.jpg");

  const mixed = PT.interleavePools([[{ url: "https://a/1" }, { url: "https://a/2" }], [{ url: "https://b/1" }, { url: "https://a/1" }]]);
  assert.deepEqual(mixed.map((x) => x.url), ["https://a/1", "https://b/1", "https://a/2"]);

  const store = memStore();
  let calls = 0;
  const fake = fakeFetch(() => {
    calls++;
    return ok({
      query: {
        pages: Object.fromEntries([1, 2, 3].map((i) => [String(i), {
          title: `File:Scene_${calls}_${i}.jpg`,
          imageinfo: [{ mime: "image/jpeg", width: 2400, height: 1500, thumburl: `https://upload.wikimedia.org/${calls}_${i}.jpg`, descriptionurl: `https://commons.wikimedia.org/wiki/File:Scene_${calls}_${i}.jpg` }],
        }])),
      },
    });
  });
  const now = at(2026, 12, 15, 12, 0);
  const r1 = await PT.syncOnlineBg(store, fake, now);
  assert.equal(r1.fetched, true);
  assert.equal(r1.items.length, PT.WIKI_BG_QUERIES.length * 3);
  const prevCalls = calls;
  const r2 = await PT.syncOnlineBg(store, fake, now + PT.DAY);
  assert.equal(r2.fetched, false);
  assert.equal(calls, prevCalls, "cached online pool reused within TTL");
  assert.notEqual(PT.pickOnlineBg(r1.items, "15-12-2026", 0).url, PT.pickOnlineBg(r1.items, "15-12-2026", 1).url);
  assert.equal(PT.pickOnlineBg([], "15-12-2026", 0), null);
});

test("adhkar windows and special days", () => {
  const { events } = PT.buildEvents(daysFor(2026, 12), "15-12-2026", TZ);
  assert.equal(PT.adhkarWindow(events, "15-12-2026", at(2026, 12, 15, 7, 0)), "morning");
  assert.equal(PT.adhkarWindow(events, "15-12-2026", at(2026, 12, 15, 13, 0)), null);
  assert.equal(PT.adhkarWindow(events, "15-12-2026", at(2026, 12, 15, 16, 0)), "evening");
  assert.deepEqual(PT.specialDays({ day: 25, month: 9 }, 5, false), ["lastTen", "ramadan", "kahf"]);
  assert.deepEqual(PT.specialDays({ day: 9, month: 12 }, 2, false), ["arafah"]);
  assert.deepEqual(PT.specialDays({ day: 13, month: 12 }, 2, false), ["tashreeq"]);
  assert.deepEqual(PT.specialDays({ day: 14, month: 3 }, 4, true), ["whiteDays", "kahf"]);
  assert.deepEqual(PT.specialDays({ day: 14, month: 3 }, 5, true), ["whiteDays"]);
  assert.deepEqual(PT.specialDays({ day: 9, month: 1 }, 2, false), ["tasua"]);
  assert.deepEqual(PT.specialDays({ day: 10, month: 1 }, 3, false), ["ashura"]);
  assert.deepEqual(PT.specialDays(null, 1, false), []);
  assert.equal(PT.rotate("15-12-2026", 5, 0), PT.rotate("15-12-2026", 5, 5));
  assert.notEqual(PT.rotate("15-12-2026", 5, 0), PT.rotate("16-12-2026", 5, 0));
});

test("focus session lasts until the next adhan and ends automatically", () => {
  const { events } = PT.buildEvents(daysFor(2026, 12), "15-12-2026", TZ);
  const now = at(2026, 12, 15, 13, 0);
  const f = PT.startFocus(events, now);
  assert.equal(f.prayer, "Asr");
  assert.equal(f.until, at(2026, 12, 15, 15, 0));
  assert.equal(PT.focusActive(f, now + MIN), true);
  assert.equal(PT.focusActive(f, f.until), false);
  assert.equal(PT.focusActive(null, now), false);
});

test("today's task resets on a new day", () => {
  const t = { date: "15-12-2026", text: "Read", done: true };
  assert.equal(PT.taskFor(t, "15-12-2026"), t);
  assert.equal(PT.taskFor(t, "16-12-2026"), null);
});

test("shortcut URLs are normalized and restricted to http(s)", () => {
  assert.equal(PT.normalizeUrl("example.com"), "https://example.com/");
  assert.equal(PT.normalizeUrl(" http://a.org/x "), "http://a.org/x");
  assert.equal(PT.normalizeUrl("javascript:alert(1)"), null);
  assert.equal(PT.normalizeUrl("data:text/html,hi"), null);
  assert.equal(PT.normalizeUrl("not a url"), null);
  assert.equal(PT.normalizeUrl("intranet"), null);
  assert.equal(PT.normalizeUrl(""), null);
});

test("pins come first, then unique most-visited sites; reorder works", () => {
  const pins = [{ title: "Quran", url: "https://quran.com/" }, { title: "Mail", url: "https://mail.example.com/" }];
  const top = [{ title: "Q", url: "https://www.quran.com" }, { title: "News", url: "https://news.example/" }];
  const out = PT.mergeShortcuts(pins, top, 8);
  assert.deepEqual(out.map((x) => x.title), ["Quran", "Mail", "News"]);
  assert.deepEqual(out.map((x) => x.pinned), [true, true, false]);
  assert.equal(PT.mergeShortcuts([], Array.from({ length: 12 }, (_, i) => ({ url: `https://s${i}.com` })), 8).length, 8);
  assert.deepEqual(PT.movePin(pins, 1, -1).map((x) => x.title), ["Mail", "Quran"]);
  assert.deepEqual(PT.movePin(pins, 0, -1), pins);
});

test("alarms: next five adhans, unique deterministic names, no sunrise", () => {
  const { events } = PT.buildEvents(daysFor(2026, 12), "15-12-2026", TZ);
  const list = PT.upcomingAlarms(events, at(2026, 12, 15, 13, 0), 5);
  assert.deepEqual(list.map((a) => a.name), ["adhan:15-12-2026:Asr", "adhan:15-12-2026:Maghrib", "adhan:15-12-2026:Isha", "adhan:16-12-2026:Fajr", "adhan:16-12-2026:Dhuhr"]);
  assert.deepEqual(PT.parseAlarm(list[3].name), { key: "16-12-2026", prayer: "Fajr" });
});

test("device location matching and settings defaults", () => {
  const zones = { EG: [["Cairo", 30.05, 31.25, "Africa/Cairo"]] };
  assert.deepEqual(PT.deviceLocation(zones, "Africa/Cairo"), { loc: { name: "Cairo", cc: "EG", lat: 30.05, lng: 31.25, tz: "Africa/Cairo" }, matched: true });
  assert.equal(PT.deviceLocation(zones, "Etc/Unknown").matched, false);
  const s = PT.mergeSettings({ bg: "3", show: { clock: false } });
  assert.equal(s.bg, "3"); assert.equal(s.show.clock, false); assert.equal(s.show.times, true);
  assert.equal(PT.mergeSettings({}).bg, "online"); assert.equal(PT.mergeSettings({}).notify, false);
  assert.equal(PT.fmtDur(9 * MIN + 5000), "09:05");
  assert.equal(PT.fmtDur(3723000), "01:02:03");
});

test("reminder kinds: adhkar in a window, otherwise verse and hadith alternate by day", () => {
  assert.deepEqual(PT.reminderKinds("morning", "15-12-2026"), ["adhkar", "verse", "hadith"]);
  assert.deepEqual(PT.reminderKinds("evening", "16-12-2026"), ["adhkar", "verse", "hadith"]);
  const a = PT.reminderKinds(null, "15-12-2026");
  const b = PT.reminderKinds(null, "16-12-2026");
  assert.notEqual(a[0], b[0]);
  for (const kinds of [a, b]) assert.deepEqual([...kinds].sort(), ["hadith", "verse"]);
});

test("pickLang: a supported setting wins, then the UI language, then English", () => {
  assert.equal(PT.pickLang("tr", "ar"), "tr");
  assert.equal(PT.pickLang("auto", "fr-CA"), "fr");
  assert.equal(PT.pickLang("auto", "ms-MY"), "en");
  assert.equal(PT.pickLang("auto", "ur"), "ur");
  assert.equal(PT.pickLang("auto", "id_ID"), "id");
  assert.equal(PT.pickLang("xx", "AR-eg"), "ar");
  assert.equal(PT.pickLang(undefined, undefined), "en");
});
