/* MV3 service worker: optional adhan notifications via chrome.alarms, so they fire with no tab open.
   Only active after the user turns notifications on (optional "notifications" permission). */
"use strict";
if (typeof importScripts === "function") importScripts("locations.js", "core.js");

const PTx = typeof PT !== "undefined" ? PT : require("./core.js");
const REFRESH = "refresh";
const LATE_MS = 15 * 60000; // don't show an adhan notification that fires this late (device asleep)

const store = {
  get: async (k) => (await chrome.storage.local.get(k))[k],
  set: (o) => chrome.storage.local.set(o),
};

async function settings() { return PTx.mergeSettings(await chrome.storage.sync.get(null)); }
async function hasPermission() {
  try { return await chrome.permissions.contains({ permissions: ["notifications"] }); } catch { return false; }
}
function activeLoc(S) {
  if (S.loc) return S.loc;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return PTx.deviceLocation(typeof ZONES !== "undefined" ? ZONES : {}, tz).loc;
}
function lang(S) {
  if (S.lang === "ar" || S.lang === "en") return S.lang;
  const ui = (chrome.i18n && chrome.i18n.getUILanguage && chrome.i18n.getUILanguage()) || "en";
  return ui.toLowerCase().startsWith("ar") ? "ar" : "en";
}

async function clearAdhanAlarms(keep) {
  const all = await chrome.alarms.getAll();
  await Promise.all(all.filter((a) => a.name.startsWith(PTx.ALARM_PREFIX) && !(keep && keep.has(a.name)))
    .map((a) => chrome.alarms.clear(a.name)));
}

// Recomputes alarms. Same names are replaced by chrome.alarms.create, so there are never duplicates.
async function schedule() {
  const S = await settings();
  if (!S.notify || !(await hasPermission())) {
    await clearAdhanAlarms();
    await chrome.alarms.clear(REFRESH);
    return [];
  }
  const loc = activeLoc(S);
  const now = Date.now();
  const { cache } = await PTx.syncTimes(store, fetch, loc, S, now);
  const today = PTx.todayKey(loc.tz, now);
  const list = Object.keys(cache.days).length ? PTx.upcomingAlarms(PTx.buildEvents(cache.days, today, loc.tz).events, now, 5) : [];
  await clearAdhanAlarms(new Set(list.map((a) => a.name)));
  const existing = new Map((await chrome.alarms.getAll()).map((a) => [a.name, a.scheduledTime]));
  for (const a of list) if (existing.get(a.name) !== a.when) await chrome.alarms.create(a.name, { when: a.when });
  // Periodic refresh: picks up new days and retries fetches when offline.
  if (!existing.has(REFRESH)) await chrome.alarms.create(REFRESH, { periodInMinutes: 180 });
  return list;
}

// chrome.notifications only exists once the optional permission is granted.
let clicksBound = false;
function bindClicks() {
  if (clicksBound || !chrome.notifications || !chrome.notifications.onClicked) return;
  clicksBound = true;
  chrome.notifications.onClicked.addListener((id) => { chrome.notifications.clear(id); chrome.tabs.create({}); });
}

async function notify(alarm) {
  const S = await settings();
  if (!S.notify || !(await hasPermission())) return false;
  if (Date.now() - alarm.scheduledTime > LATE_MS) return false;
  const { notified } = await chrome.storage.local.get("notified");
  if (notified === alarm.name) return false;
  await chrome.storage.local.set({ notified: alarm.name });
  const { prayer } = PTx.parseAlarm(alarm.name);
  const L = lang(S), loc = activeLoc(S);
  const name = PTx.NAMES[L][prayer] || prayer;
  bindClicks();
  await chrome.notifications.create("adhan", {
    type: "basic", iconUrl: "icons/icon-128.png", priority: 2,
    title: L === "ar" ? `حان الآن وقت صلاة ${name}` : `It's time for ${name}`,
    message: loc.name,
  });
  return true;
}

let timer = null;
const reschedule = () => { clearTimeout(timer); timer = setTimeout(() => { schedule().catch(() => {}); }, 400); };

if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onInstalled) {
  chrome.runtime.onInstalled.addListener(reschedule);
  chrome.runtime.onStartup.addListener(reschedule);
  chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name.startsWith(PTx.ALARM_PREFIX)) { try { await notify(alarm); } catch {} }
    reschedule();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && ["notify", "loc", "method", "school", "lang"].some((k) => k in changes)) reschedule();
    if (area === "local" && "times" in changes) reschedule();
  });
  if (chrome.permissions && chrome.permissions.onRemoved) {
    chrome.permissions.onRemoved.addListener(async (p) => {
      if ((p.permissions || []).includes("notifications")) { await chrome.storage.sync.set({ notify: false }); reschedule(); }
    });
  }
  bindClicks();
}

if (typeof module === "object" && module.exports) module.exports = { schedule, notify, REFRESH, LATE_MS };
