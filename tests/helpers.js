"use strict";
const PT = require("../core.js");

// Builds a fake Aladhan calendar month. `fn(day)` may override timings for a given day.
function calendarJson(y, m, fn) {
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const data = [];
  for (let d = 1; d <= days; d++) {
    const t = { Fajr: "05:00 (EET)", Sunrise: "06:30 (EET)", Dhuhr: "12:00 (EET)", Asr: "15:00 (EET)",
      Sunset: "17:00 (EET)", Maghrib: "17:00 (EET)", Isha: "18:30 (EET)", ...(fn ? fn(d) : {}) };
    data.push({ timings: t, date: { gregorian: { date: PT.dateKey(y, m, d) },
      hijri: { day: String(d), month: { number: 9, ar: "رمضان", en: "Ramadan" }, year: "1448" } } });
  }
  return { code: 200, data };
}
function memStore(initial) {
  const m = { ...(initial || {}) };
  return { m, writes: 0, get: async (k) => m[k], set: async function (o) { this.writes++; Object.assign(m, o); } };
}
function fakeFetch(handler) {
  const calls = [];
  const f = async (url) => { calls.push(url); return handler(url); };
  f.calls = calls;
  return f;
}
const ok = (json) => ({ ok: true, status: 200, json: async () => json });
function monthFromUrl(url) { const m = /calendar\/(\d+)\/(\d+)/.exec(url); return [+m[1], +m[2]]; }

module.exports = { PT, calendarJson, memStore, fakeFetch, ok, monthFromUrl };
