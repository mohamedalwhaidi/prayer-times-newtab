/* Shared, dependency-free logic used by the new tab page (app.js), the service worker
   (background.js) and the tests. No DOM access here. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PT = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const ADHAN = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const MIN = 60000;
  const DAY = 86400000;
  const SOON_MS = 10 * MIN;     // "adhan soon" window before a prayer
  const NOW_MS = 3 * MIN;       // "adhan now" window after a prayer
  const ELAPSED_MS = 20 * MIN;  // "time since adhan" window after a prayer
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const NAMES = {
    ar: { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" },
    en: { Fajr: "Fajr", Sunrise: "Sunrise", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" },
  };

  const DEFAULTS = {
    loc: null, method: "auto", school: "0", h24: "0", lang: "auto", bg: "time", showSites: true,
    locConfirmed: false, notify: false,
    show: { clock: true, dates: true, search: true, next: true, today: true, times: true, reminder: true },
  };

  /* ---------- settings ---------- */
  function mergeSettings(raw) {
    const r = raw || {};
    return { ...DEFAULTS, ...r, show: { ...DEFAULTS.show, ...(r.show || {}) } };
  }

  /* ---------- dates & time zones ---------- */
  const fmtCache = {};
  function partsIn(ms, tz) {
    const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", weekday: "short", year: "numeric", month: "numeric",
      day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
    }));
    const p = {};
    for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
    return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second, wd: WD.indexOf(p.weekday) };
  }
  const pad = (n) => String(n).padStart(2, "0");
  const dateKey = (y, m, d) => `${pad(d)}-${pad(m)}-${y}`;
  function keyParts(k) { const [d, m, y] = k.split("-").map(Number); return { y, m, d }; }
  function keyOrdinal(k) { const { y, m, d } = keyParts(k); return Math.round(Date.UTC(y, m - 1, d) / DAY); }
  function addDays(k, n) {
    const { y, m, d } = keyParts(k);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return dateKey(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
  }
  function todayKey(tz, now) { const p = partsIn(now, tz); return dateKey(p.y, p.m, p.d); }
  function weekdayOf(k) { const { y, m, d } = keyParts(k); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }

  // Offset (ms) of a time zone from UTC at a given instant.
  function tzOffset(ms, tz) {
    const base = Math.floor(ms / 1000) * 1000;
    const p = partsIn(base, tz);
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - base;
  }
  // Instant (epoch ms) for a wall-clock time in a time zone (DST-aware).
  function zonedToEpoch(y, m, d, h, mi, tz) {
    const guess = Date.UTC(y, m - 1, d, h, mi);
    let t = guess - tzOffset(guess, tz);
    const o2 = tzOffset(t, tz);
    if (guess - o2 !== t) t = guess - o2;
    return t;
  }

  function cleanHM(s) {
    const m = /(\d{1,2}):(\d{2})/.exec(String(s || ""));
    return m ? `${pad(+m[1])}:${m[2]}` : null;
  }
  const hmMinutes = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };

  /* ---------- prayer times API & cache ---------- */
  const cacheKey = (loc, S) => `${loc.lat},${loc.lng},${loc.tz},${S.method},${S.school}`;
  function calendarUrl(loc, S, y, m) {
    const method = S.method === "auto" ? "" : `&method=${encodeURIComponent(S.method)}`;
    return `https://api.aladhan.com/v1/calendar/${y}/${m}?latitude=${loc.lat}&longitude=${loc.lng}` +
      `&timezonestring=${encodeURIComponent(loc.tz)}&school=${encodeURIComponent(S.school)}${method}`;
  }
  // Aladhan calendar response -> { "DD-MM-YYYY": { t: {Fajr: "HH:MM", ...}, hijri: {...} } }
  function parseCalendar(json) {
    const out = {};
    for (const day of (json && json.data) || []) {
      const key = day && day.date && day.date.gregorian && day.date.gregorian.date;
      if (!key) continue;
      const t = {};
      let ok = true;
      for (const k of PRAYERS) { t[k] = cleanHM(day.timings && day.timings[k]); if (!t[k]) ok = false; }
      if (!ok) continue;
      const h = day.date.hijri || {};
      out[key] = {
        t,
        hijri: h.month ? { day: +h.day, month: +h.month.number, year: +h.year, ar: h.month.ar, en: h.month.en } : null,
      };
    }
    return out;
  }

  // Makes sure today's and tomorrow's times are cached, fetching whole months as needed.
  // store: { get(key) -> Promise<value>, set(obj) -> Promise }. Never throws.
  async function syncTimes(store, fetchImpl, loc, S, now) {
    const key = cacheKey(loc, S);
    let cache = await store.get("times");
    if (!cache || cache.key !== key || !cache.days) cache = { key, days: {} };
    const today = todayKey(loc.tz, now);
    const wanted = [today, addDays(today, 1)].filter((k) => !cache.days[k]);
    const months = [...new Set(wanted.map((k) => { const p = keyParts(k); return `${p.y}-${p.m}`; }))];
    let error = null, fetched = false;
    for (const ym of months) {
      const [y, m] = ym.split("-").map(Number);
      try {
        const r = await fetchImpl(calendarUrl(loc, S, y, m));
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const days = parseCalendar(await r.json());
        if (!Object.keys(days).length) throw new Error("empty");
        Object.assign(cache.days, days);
        fetched = true;
      } catch (e) { error = e; }
    }
    if (fetched) {
      // Keep a few days back (for Isha crossing midnight) and everything ahead.
      const min = keyOrdinal(today) - 3;
      for (const k of Object.keys(cache.days)) if (keyOrdinal(k) < min) delete cache.days[k];
      cache.fetchedAt = now;
      await store.set({ times: cache });
    }
    return { cache, error, fetched, complete: !!(cache.days[today] && cache.days[addDays(today, 1)]) };
  }

  function nearestDay(days, k) {
    const target = keyOrdinal(k);
    let best = null, bestD = Infinity;
    for (const key of Object.keys(days || {})) {
      const d = Math.abs(keyOrdinal(key) - target);
      if (d < bestD) { best = key; bestD = d; }
    }
    return best;
  }

  // Timeline of prayer instants for yesterday, today and tomorrow (location time zone).
  // Missing days fall back to the nearest cached day (approximate, flagged `approx`).
  function buildEvents(days, today, tz) {
    const events = [];
    let approx = false, srcToday = null;
    for (const off of [-1, 0, 1]) {
      const key = addDays(today, off);
      let src = days && days[key] ? key : nearestDay(days, key);
      if (!src) continue;
      if (off === 0) { srcToday = src; approx = src !== key; }
      const t = days[src].t;
      const { y, m, d } = keyParts(key);
      for (const k of PRAYERS) {
        const [h, mi] = t[k].split(":").map(Number);
        let at = zonedToEpoch(y, m, d, h, mi, tz);
        if (k === "Isha" && hmMinutes(t.Isha) < hmMinutes(t.Maghrib)) at += DAY; // Isha after midnight
        events.push({ k, key, at, adhan: k !== "Sunrise" });
      }
    }
    events.sort((a, b) => a.at - b.at);
    return { events, approx, srcToday };
  }

  // Live phase: soon (≤10 min before), now (first minute), elapsed (≤20 min after), countdown.
  function prayerState(events, now) {
    let last = null, next = null;
    for (const e of events) {
      if (!e.adhan) continue;
      if (e.at <= now) last = e; else { next = e; break; }
    }
    const since = last ? now - last.at : Infinity;
    const wait = next ? next.at - now : Infinity;
    if (since < NOW_MS) return { phase: "now", prayer: last.k, ms: since, last, next };
    if (wait <= SOON_MS) return { phase: "soon", prayer: next.k, ms: wait, last, next };
    if (since < ELAPSED_MS) return { phase: "elapsed", prayer: last.k, ms: since, last, next };
    if (next) return { phase: "countdown", prayer: next.k, ms: wait, last, next };
    return { phase: "none", prayer: null, ms: 0, last, next };
  }

  /* ---------- time-aware backgrounds ---------- */
  // Period of the day from the local prayer schedule. Each period has a primary image and an
  // alternate used every third day for gentle day-to-day variation.
  const BG_POOLS = { night: [2, 6], dawn: [5, 6], day: [4, 3], sunset: [1, 5], dusk: [6, 2] };
  const BG_ADHAN = 3, BG_FOCUS = 4;
  function bgPhase(events, today, now, tz) {
    const at = (k) => { const e = events && events.find((x) => x.key === today && x.k === k); return e ? e.at : null; };
    const fajr = at("Fajr"), sunrise = at("Sunrise"), asr = at("Asr"), maghrib = at("Maghrib"), isha = at("Isha");
    if (fajr && sunrise && asr && maghrib && isha) {
      if (now < fajr) return "night";
      if (now < sunrise) return "dawn";
      if (now < asr) return "day";
      if (now < maghrib) return "sunset";
      if (now < isha) return "dusk";
      return "night";
    }
    const h = partsIn(now, tz || "UTC").h;
    if (h >= 4 && h < 6) return "dawn";
    if (h >= 6 && h < 15) return "day";
    if (h >= 15 && h < 17) return "sunset";
    if (h >= 17 && h < 19) return "dusk";
    return "night";
  }
  function pickBg(phase, today) {
    const pool = BG_POOLS[phase] || BG_POOLS.night;
    return keyOrdinal(today) % 3 === 2 ? pool[1] : pool[0];
  }

  /* ---------- reminders ---------- */
  // Morning adhkar from Fajr until Dhuhr, evening adhkar from Asr until Isha.
  function adhkarWindow(events, today, now) {
    const at = (k) => { const e = events && events.find((x) => x.key === today && x.k === k); return e ? e.at : null; };
    const fajr = at("Fajr"), dhuhr = at("Dhuhr"), asr = at("Asr"), isha = at("Isha");
    if (fajr && dhuhr && now >= fajr && now < dhuhr) return "morning";
    if (asr && isha && now >= asr && now < isha) return "evening";
    return null;
  }
  // Special days from the Hijri date and the weekday. Ordered by priority.
  function specialDays(hijri, weekday, afterMaghrib) {
    const out = [];
    if (hijri) {
      const { day, month } = hijri;
      if (month === 10 && day === 1) out.push("eidFitr");
      if (month === 12 && day === 10) out.push("eidAdha");
      if (month === 12 && day === 9) out.push("arafah");
      if (month === 12 && day >= 11 && day <= 13) out.push("tashreeq");
      if (month === 12 && day >= 1 && day <= 8) out.push("dhulhijjah");
      if (month === 9 && day >= 20) out.push("lastTen");
      if (month === 9) out.push("ramadan");
      if (month === 1 && day === 9) out.push("tasua");
      if (month === 1 && day === 10) out.push("ashura");
      if (month !== 9 && day >= 13 && day <= 15 && !(month === 12 && day === 13)) out.push("whiteDays");
    }
    if ((weekday === 5 && !afterMaghrib) || (weekday === 4 && afterMaghrib)) out.push("kahf");
    return out;
  }
  const rotate = (today, len, offset) => len ? (((keyOrdinal(today) + (offset || 0)) % len) + len) % len : 0;

  /* ---------- focus session ---------- */
  function startFocus(events, now) {
    const st = prayerState(events, now);
    const next = st.next;
    return next ? { until: next.at, prayer: next.k, started: now } : null;
  }
  const focusActive = (f, now) => !!(f && typeof f.until === "number" && f.until > now);

  /* ---------- task & shortcuts ---------- */
  const taskFor = (task, today) => (task && task.date === today && task.text ? task : null);

  function normalizeUrl(input) {
    let s = String(input || "").trim();
    if (!s || /\s/.test(s)) return null;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = "https://" + s;
    let u;
    try { u = new URL(s); } catch { return null; }
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname || (!u.hostname.includes(".") && u.hostname !== "localhost")) return null;
    return u.href;
  }
  function siteId(url) {
    try { const u = new URL(url); return (u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "")).toLowerCase(); }
    catch { return String(url); }
  }
  function mergeShortcuts(pins, top, max) {
    const seen = new Set(), out = [];
    for (const p of pins || []) {
      const id = siteId(p.url);
      if (seen.has(id)) continue;
      seen.add(id); out.push({ ...p, pinned: true });
    }
    for (const s of top || []) {
      const id = siteId(s.url);
      if (seen.has(id)) continue;
      seen.add(id); out.push({ title: s.title, url: s.url, pinned: false });
    }
    return out.slice(0, max || 8);
  }
  function movePin(list, i, dir) {
    const j = i + dir, out = list.slice();
    if (i < 0 || j < 0 || i >= out.length || j >= out.length) return out;
    [out[i], out[j]] = [out[j], out[i]];
    return out;
  }

  /* ---------- notifications ---------- */
  const ALARM_PREFIX = "adhan:";
  function upcomingAlarms(events, now, limit) {
    return events.filter((e) => e.adhan && e.at > now).slice(0, limit || 5)
      .map((e) => ({ name: `${ALARM_PREFIX}${e.key}:${e.k}`, when: e.at, prayer: e.k }));
  }
  const parseAlarm = (name) => { const [, key, k] = String(name).split(":"); return { key, prayer: k }; };

  /* ---------- location ---------- */
  const FALLBACK = { name: "Makkah", cc: "SA", lat: 21.4225, lng: 39.8262, tz: "Asia/Riyadh" };
  function deviceLocation(zones, tz) {
    for (const [cc, list] of Object.entries(zones || {}))
      for (const [name, lat, lng, ztz] of list)
        if (ztz === tz) return { loc: { name, cc, lat, lng, tz }, matched: true };
    return { loc: FALLBACK, matched: false };
  }

  function fmtDur(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
    return h ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  }

  return {
    PRAYERS, ADHAN, NAMES, DEFAULTS, FALLBACK, BG_POOLS, BG_ADHAN, BG_FOCUS, ALARM_PREFIX, SOON_MS, NOW_MS, ELAPSED_MS, MIN, DAY,
    mergeSettings, partsIn, dateKey, keyParts, keyOrdinal, addDays, todayKey, weekdayOf, tzOffset, zonedToEpoch,
    cleanHM, cacheKey, calendarUrl, parseCalendar, syncTimes, nearestDay, buildEvents, prayerState,
    bgPhase, pickBg, adhkarWindow, specialDays, rotate, startFocus, focusActive, taskFor,
    normalizeUrl, siteId, mergeShortcuts, movePin, upcomingAlarms, parseAlarm, deviceLocation, fmtDur, pad,
  };
});
