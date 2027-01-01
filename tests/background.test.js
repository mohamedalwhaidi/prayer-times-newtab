"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { PT, calendarJson, ok, monthFromUrl } = require("./helpers.js");

// Minimal chrome.* mock covering what background.js uses.
function makeChrome() {
  const ev = () => { const fns = []; return { fns, addListener: (f) => fns.push(f) }; };
  const area = (data) => ({
    data,
    get: async (k) => (k == null ? { ...data } : typeof k === "string" ? (k in data ? { [k]: data[k] } : {}) : { ...data }),
    set: async (o) => { Object.assign(data, o); },
  });
  const alarms = new Map();
  const c = {
    granted: true, created: [],
    storage: { sync: area({}), local: area({}), onChanged: ev() },
    alarms: {
      map: alarms,
      getAll: async () => [...alarms.values()],
      create: async (name, info) => { alarms.set(name, { name, scheduledTime: info.when || Date.now() + 1, periodInMinutes: info.periodInMinutes }); },
      clear: async (name) => alarms.delete(name),
      onAlarm: ev(),
    },
    permissions: { contains: async () => c.granted, onRemoved: ev() },
    notifications: { create: async (id, o) => { c.created.push({ id, ...o }); }, clear: () => {}, onClicked: ev() },
    runtime: { onInstalled: ev(), onStartup: ev() },
    i18n: { getUILanguage: () => "ar" },
    tabs: { create: () => {} },
  };
  return c;
}

const chrome = makeChrome();
global.chrome = chrome;
let fetchCalls = 0, offline = false;
global.fetch = async (u) => { fetchCalls++; if (offline) throw new TypeError("offline"); return ok(calendarJson(...monthFromUrl(u))); };
const bg = require("../background.js");

const LOC = { name: "Cairo", cc: "EG", lat: 30.05, lng: 31.25, tz: "Africa/Cairo" };
const adhanAlarms = () => [...chrome.alarms.map.keys()].filter((n) => n.startsWith("adhan:")).sort();

test("notifications off: no alarms are scheduled and none fire", async () => {
  chrome.storage.sync.data.loc = LOC;
  chrome.storage.sync.data.notify = false;
  await chrome.alarms.create("adhan:01-01-2000:Fajr", { when: Date.now() + 1000 });
  assert.deepEqual(await bg.schedule(), []);
  assert.deepEqual(adhanAlarms(), []);
  assert.equal(chrome.alarms.map.has(bg.REFRESH), false);
  assert.equal(await bg.notify({ name: "adhan:01-01-2000:Fajr", scheduledTime: Date.now() }), false);
});

test("notifications on: schedules the next five adhans plus a refresh, without duplicates", async () => {
  chrome.storage.sync.data.notify = true;
  const first = await bg.schedule();
  assert.equal(first.length, 5);
  assert.deepEqual(adhanAlarms(), first.map((a) => a.name).sort());
  assert.equal(new Set(first.map((a) => a.name)).size, 5);
  assert.ok(first.every((a) => a.when > Date.now()));
  assert.ok(!first.some((a) => a.prayer === "Sunrise"));
  assert.equal(chrome.alarms.map.get(bg.REFRESH).periodInMinutes, 180);
  const calls = fetchCalls;
  await bg.schedule(); await bg.schedule();
  assert.equal(adhanAlarms().length, 5, "rescheduling never duplicates");
  assert.equal(fetchCalls, calls, "times come from the cache once fetched");
});

test("an alarm shows one notification, only once, in the user's language", async () => {
  const name = adhanAlarms()[0];
  const { prayer } = PT.parseAlarm(name);
  assert.equal(await bg.notify({ name, scheduledTime: Date.now() - 1000 }), true);
  assert.equal(await bg.notify({ name, scheduledTime: Date.now() - 1000 }), false, "duplicate fire ignored");
  assert.equal(chrome.created.length, 1);
  assert.equal(chrome.created[0].id, "adhan");
  assert.equal(chrome.created[0].title, `حان الآن وقت صلاة ${PT.NAMES.ar[prayer]}`);
  chrome.storage.sync.data.lang = "en";
  assert.equal(await bg.notify({ name: "adhan:x:Asr", scheduledTime: Date.now() }), true);
  assert.equal(chrome.created[1].title, "It's time for Asr");
  chrome.storage.sync.data.lang = "tr";
  assert.equal(await bg.notify({ name: "adhan:x:Dhuhr", scheduledTime: Date.now() }), true);
  assert.equal(chrome.created[2].title, "Öğle vakti girdi");
});

test("late alarms (device was asleep) are skipped", async () => {
  assert.equal(await bg.notify({ name: "adhan:y:Isha", scheduledTime: Date.now() - bg.LATE_MS - 1000 }), false);
});

test("permission revoked: nothing fires and alarms are cleared", async () => {
  chrome.granted = false;
  assert.equal(await bg.notify({ name: "adhan:z:Dhuhr", scheduledTime: Date.now() }), false);
  await bg.schedule();
  assert.deepEqual(adhanAlarms(), []);
  chrome.granted = true;
});

test("offline with no cache: schedules nothing and does not throw", async () => {
  chrome.storage.local.data = {};
  chrome.storage.local.get = async (k) => (k in chrome.storage.local.data ? { [k]: chrome.storage.local.data[k] } : {});
  chrome.storage.local.set = async (o) => { Object.assign(chrome.storage.local.data, o); };
  offline = true;
  assert.deepEqual(await bg.schedule(), []);
  assert.equal(chrome.alarms.map.get(bg.REFRESH) != null, true, "refresh alarm retries later");
  offline = false;
});
