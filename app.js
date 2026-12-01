"use strict";

/* ---------- constants ---------- */
const BG_COUNT = 6;
const PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
const METHODS = [
  [3, "Muslim World League"], [2, "ISNA (North America)"], [5, "Egyptian General Authority of Survey"],
  [4, "Umm Al-Qura, Makkah"], [1, "University of Islamic Sciences, Karachi"], [7, "University of Tehran"],
  [0, "Shia Ithna-Ashari (Qum)"], [8, "Gulf Region"], [9, "Kuwait"], [10, "Qatar"], [11, "Singapore (MUIS)"],
  [12, "UOIF France"], [13, "Diyanet, Turkey"], [14, "Russia"], [15, "Moonsighting Committee"],
  [16, "Dubai"], [17, "JAKIM Malaysia"], [18, "Tunisia"], [19, "Algeria"], [20, "KEMENAG Indonesia"],
  [21, "Morocco"], [22, "Lisbon, Portugal"], [23, "Jordan Awqaf"],
];
const FALLBACK = { name: "Makkah", cc: "SA", lat: 21.4225, lng: 39.8262, tz: "Asia/Riyadh" };
const DEFAULTS = { loc: null, method: "auto", school: "0", h24: "0", lang: "auto", bg: "random", showSites: true };

const T = {
  ar: {
    location: "الموقع", calc: "الحساب", appearance: "المظهر", h12: "12 ساعة", h24: "24 ساعة", random: "عشوائي", none: "بدون",
    search: "ابحث في Google", next: "الصلاة القادمة", settings: "الإعدادات", country: "الدولة", city: "المدينة",
    searchCity: "ابحث عن مدينتك", searchCityPh: "ابحث عن أي مدينة في العالم…", method: "طريقة الحساب",
    asr: "حساب العصر", shafi: "الجمهور", hanafi: "حنفي", clockFmt: "نظام الساعة", lang: "اللغة",
    auto: "تلقائي", autoMethod: "تلقائي حسب الدولة", background: "الخلفية", bgRandom: "عشوائية في كل تبويب", bgNone: "بدون صورة",
    bgN: "خلفية", showSites: "إظهار المواقع الأكثر زيارة", useDevice: "↺ رجوع لموقع جهازي",
    credit: "المواعيد من Aladhan.com، والبحث عن المدن من Open-Meteo. لا يتم جمع أي بيانات شخصية.",
    offline: "بدون اتصال: يتم عرض آخر مواعيد محفوظة", failed: "تعذر تحميل المواعيد، تحقق من الاتصال",
    noResults: "لا توجد نتائج", am: "ص", pm: "م", hijriSuffix: "هـ",
    names: { Fajr: "الفجر", Sunrise: "الشروق", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" },
  },
  en: {
    location: "Location", calc: "Calculation", appearance: "Appearance", h12: "12-hour", h24: "24-hour", random: "Random", none: "None",
    search: "Search Google", next: "Next prayer", settings: "Settings", country: "Country", city: "City",
    searchCity: "Search for your city", searchCityPh: "Search any city in the world…", method: "Calculation method",
    asr: "Asr calculation", shafi: "Standard", hanafi: "Hanafi", clockFmt: "Clock", lang: "Language",
    auto: "Auto", autoMethod: "Auto (by country)", background: "Background", bgRandom: "Random on every tab", bgNone: "No image",
    bgN: "Background", showSites: "Show most visited sites", useDevice: "↺ Reset to my device location",
    credit: "Times from Aladhan.com, city search by Open-Meteo. No personal data is collected.",
    offline: "Offline: showing last saved times", failed: "Couldn't load prayer times, check your connection",
    noResults: "No results", am: "AM", pm: "PM", hijriSuffix: "AH",
    names: { Fajr: "Fajr", Sunrise: "Sunrise", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" },
  },
};

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const hasChrome = typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync;
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let S = { ...DEFAULTS };   // settings
let L = "ar";              // active language
let loc = FALLBACK;        // active location
let data = null;           // { key, dateKey, timings, hijri }

function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

async function loadSettings() {
  if (hasChrome) S = { ...DEFAULTS, ...(await chrome.storage.sync.get(DEFAULTS)) };
  else S = { ...DEFAULTS, ...(lsGet("settings") || {}) };
}
async function saveSettings() {
  if (hasChrome) await chrome.storage.sync.set(S);
  else lsSet("settings", S);
}

function deviceLocation() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  for (const [cc, zones] of Object.entries(ZONES))
    for (const [name, lat, lng, ztz] of zones)
      if (ztz === tz) return { name, cc, lat, lng, tz };
  return FALLBACK;
}

function countryName(cc) {
  try { return new Intl.DisplayNames([L], { type: "region" }).of(cc); } catch { return cc; }
}

// Wall-clock now in the location's time zone.
function nowIn(tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { dateKey: `${p.day}-${p.month}-${p.year}`, secs: +p.hour * 3600 + +p.minute * 60 + +p.second };
}

const toSecs = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 3600 + m * 60; };
function fmtTime(h, m) {
  if (S.h24 === "1") return `${pad(h)}:${pad(m)}`;
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? T[L].am : T[L].pm}`;
}
const fmtHM = (hm) => { const [h, m] = hm.split(" ")[0].split(":").map(Number); return fmtTime(h, m); };
const sep = () => (L === "ar" ? "، " : ", ");
const fmtDur = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;

/* ---------- i18n ---------- */
function applyLang() {
  L = S.lang !== "auto" ? S.lang : (navigator.language || "en").toLowerCase().startsWith("ar") ? "ar" : "en";
  document.documentElement.lang = L;
  document.documentElement.dir = L === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T[L][el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = T[L][el.dataset.i18nPh]; });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = T[L][el.dataset.i18nTitle]; });
}

// City names from tz data are English; look up the localized name once and cache it.
async function cityName(l) {
  if (L === "en") return l.name;
  const key = `${l.cc}|${l.name}|${L}`;
  const cache = lsGet("cityNames") || {};
  if (cache[key]) return cache[key];
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(l.name)}&count=10&language=${L}`);
    const j = await r.json();
    const hit = (j.results || []).find((x) => x.country_code === l.cc && Math.abs(x.latitude - l.lat) < 1 && Math.abs(x.longitude - l.lng) < 1);
    if (!hit) return l.name;
    cache[key] = hit.name;
    lsSet("cityNames", cache);
    return hit.name;
  } catch { return l.name; }
}

/* ---------- prayer times ---------- */
async function fetchTimes(dateKey) {
  const method = S.method === "auto" ? "" : `&method=${S.method}`;
  const key = `${loc.lat},${loc.lng},${loc.tz},${S.method},${S.school}`;
  const cached = lsGet("times");
  if (cached && cached.key === key && cached.dateKey === dateKey) return cached;

  try {
    const url = `https://api.aladhan.com/v1/timings/${dateKey}?latitude=${loc.lat}&longitude=${loc.lng}` +
      `&timezonestring=${encodeURIComponent(loc.tz)}&school=${S.school}${method}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const out = { key, dateKey, timings: j.data.timings, hijri: j.data.date.hijri };
    lsSet("times", out);
    $("status").textContent = "";
    return out;
  } catch {
    if (cached && cached.key === key) { $("status").textContent = T[L].offline; return cached; }
    $("status").textContent = T[L].failed;
    return null;
  }
}

async function refresh() {
  const { dateKey } = nowIn(loc.tz);
  const shown = loc;
  $("place").textContent = `📍 ${loc.name}${sep()}${countryName(loc.cc)}`;
  cityName(loc).then((n) => { if (shown === loc) { $("place").textContent = `📍 ${n}${sep()}${countryName(loc.cc)}`; $("locName").textContent = n; } });
  $("greg").textContent = new Intl.DateTimeFormat(L === "ar" ? "ar-u-nu-latn" : "en", {
    timeZone: loc.tz, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date());

  data = await fetchTimes(dateKey);
  if (!data) { $("times").innerHTML = ""; $("hijri").textContent = ""; $("nextName").textContent = "—"; return; }

  const h = data.hijri;
  $("hijri").textContent = `${h.day} ${L === "ar" ? h.month.ar : h.month.en} ${h.year} ${T[L].hijriSuffix}`;
  $("times").innerHTML = PRAYERS.map((k) =>
    `<li data-k="${k}"><div class="n">${T[L].names[k]}</div><div class="t">${fmtHM(data.timings[k])}</div></li>`).join("");
  tick();
}

function tick() {
  const now = nowIn(loc.tz);
  const h = Math.floor(now.secs / 3600), m = Math.floor(now.secs / 60) % 60;
  $("clock").innerHTML = S.h24 === "1" ? `${pad(h)}:${pad(m)}` : `${h % 12 || 12}:${pad(m)}<small>${h < 12 ? T[L].am : T[L].pm}</small>`;
  if (!data) return;
  if (data.dateKey !== now.dateKey) { refresh(); return; }

  const t = data.timings;
  const list = PRAYERS.filter((k) => k !== "Sunrise");
  let next = list.find((k) => toSecs(t[k]) > now.secs);
  const wait = next ? toSecs(t[next]) - now.secs : 86400 - now.secs + toSecs(t.Fajr);
  next = next || "Fajr";
  $("nextName").textContent = T[L].names[next];
  $("nextCount").textContent = fmtDur(wait);
  document.querySelectorAll(".times li").forEach((li) => {
    li.classList.toggle("active", li.dataset.k === next);
    li.classList.toggle("past", toSecs(t[li.dataset.k]) <= now.secs && li.dataset.k !== next);
  });
}

/* ---------- background ---------- */
function applyBg() {
  const el = $("bg");
  el.classList.remove("ready");
  if (S.bg === "none") { el.style.backgroundImage = ""; return; }
  const n = S.bg === "random" ? 1 + Math.floor(Math.random() * BG_COUNT) : +S.bg;
  const src = `img/bg/${n}.jpg`;
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${src}")`; el.classList.add("ready"); };
  img.src = src;
}

/* ---------- most visited ---------- */
function applySites() {
  const nav = $("sites");
  nav.innerHTML = "";
  if (!S.showSites || !(typeof chrome !== "undefined" && chrome.topSites)) return;
  chrome.topSites.get((sites) => {
    nav.innerHTML = sites.slice(0, 8).map((s) => {
      const icon = chrome.runtime.getURL(`/_favicon/?pageUrl=${encodeURIComponent(s.url)}&size=32`);
      return `<a href="${esc(s.url)}" title="${esc(s.title)}"><img src="${icon}" alt=""><span>${esc(s.title || new URL(s.url).hostname)}</span></a>`;
    }).join("");
  });
}

/* ---------- settings panel ---------- */
function fillCountry() {
  const ccs = Object.keys(ZONES).map((cc) => [cc, countryName(cc)])
    .sort((a, b) => a[1].localeCompare(b[1], L));
  $("country").innerHTML = ccs.map(([cc, n]) => `<option value="${cc}">${esc(n)}</option>`).join("");
  $("country").value = loc.cc;
}
function fillCity() {
  const zones = ZONES[loc.cc] || [];
  let opts = zones.map(([name], i) => `<option value="${i}">${esc(name)}</option>`).join("");
  const idx = zones.findIndex(([n, lat, lng]) => n === loc.name && lat === loc.lat && lng === loc.lng);
  if (idx < 0) opts = `<option value="custom">${esc(loc.name)}</option>` + opts;
  $("city").innerHTML = opts;
  $("city").value = idx < 0 ? "custom" : String(idx);
}
function fillStatic() {
  $("method").innerHTML = `<option value="auto">${T[L].autoMethod}</option>` +
    METHODS.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join("");
  $("method").value = String(S.method);
  document.querySelectorAll(".seg").forEach((seg) =>
    seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === String(S[seg.dataset.key]))));
  const tiles = [["random", "🔀 " + T[L].random], ...Array.from({ length: BG_COUNT }, (_, i) => [String(i + 1), ""]), ["none", T[L].none]];
  $("thumbs").innerHTML = tiles.map(([v, label]) =>
    `<button data-v="${v}" class="${String(S.bg) === v ? "on" : ""}" ${label ? "" : `style="background-image:url('img/bg/${v}.jpg')"`} title="${esc(label || T[L].bgN + " " + v)}">${esc(label)}</button>`).join("");
  $("showSites").checked = !!S.showSites;
}
function fillLocCard() {
  $("locName").textContent = loc.name;
  cityName(loc).then((n) => { $("locName").textContent = n; });
  $("locMeta").textContent = `${countryName(loc.cc)} · ${loc.tz}`;
}
function fillPanel() { fillCountry(); fillCity(); fillStatic(); fillLocCard(); }

async function setLoc(newLoc) {
  S.loc = newLoc;
  loc = newLoc || deviceLocation();
  await saveSettings();
  fillCity();
  fillLocCard();
  $("country").value = loc.cc;
  refresh();
}

function bindPanel() {
  const panel = $("panel");
  const open = () => { fillPanel(); panel.classList.add("open"); $("scrim").classList.add("open"); panel.setAttribute("aria-hidden", "false"); };
  const close = () => { panel.classList.remove("open"); $("scrim").classList.remove("open"); panel.setAttribute("aria-hidden", "true"); };
  $("scrim").onclick = close;
  $("openSettings").onclick = open;
  $("placeBtn").onclick = open;
  $("closeSettings").onclick = close;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  $("country").onchange = (e) => {
    const [name, lat, lng, tz] = ZONES[e.target.value][0];
    setLoc({ name, cc: e.target.value, lat, lng, tz });
  };
  $("city").onchange = (e) => {
    if (e.target.value === "custom") return;
    const [name, lat, lng, tz] = ZONES[loc.cc][+e.target.value];
    setLoc({ name, cc: loc.cc, lat, lng, tz });
  };
  $("useDevice").onclick = () => setLoc(null);

  const after = { school: refresh, h24: refresh, lang: () => { applyLang(); fillPanel(); refresh(); } };
  $("method").onchange = async (e) => { S.method = e.target.value; await saveSettings(); refresh(); };
  document.querySelectorAll(".seg").forEach((seg) => {
    seg.onclick = async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      S[seg.dataset.key] = b.dataset.v; await saveSettings();
      seg.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      after[seg.dataset.key]();
    };
  });
  $("thumbs").onclick = async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    S.bg = b.dataset.v; await saveSettings();
    $("thumbs").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    applyBg();
  };
  $("showSites").onchange = async (e) => { S.showSites = e.target.checked; await saveSettings(); applySites(); };

  // City search (Open-Meteo geocoding, returns coordinates + time zone).
  let timer, seq = 0;
  $("cityQuery").oninput = (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();
    if (q.length < 2) { $("cityResults").innerHTML = ""; return; }
    timer = setTimeout(async () => {
      const my = ++seq;
      try {
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=${L}`);
        const j = await r.json();
        if (my !== seq) return;
        const res = (j.results || []).filter((x) => x.timezone && x.country_code);
        $("cityResults").innerHTML = res.length ? res.map((x, i) =>
          `<li data-i="${i}">${esc(x.name)} <small>${esc([x.admin1, countryName(x.country_code)].filter(Boolean).join(sep()))}</small></li>`).join("")
          : `<li>${T[L].noResults}</li>`;
        $("cityResults").querySelectorAll("li[data-i]").forEach((li) => {
          li.onclick = () => {
            const x = res[+li.dataset.i];
            $("cityResults").innerHTML = ""; $("cityQuery").value = "";
            setLoc({ name: x.name, cc: x.country_code, lat: +x.latitude.toFixed(4), lng: +x.longitude.toFixed(4), tz: x.timezone });
          };
        });
      } catch { $("cityResults").innerHTML = `<li>${T[L].failed}</li>`; }
    }, 350);
  };
}

/* ---------- boot ---------- */
(async function init() {
  await loadSettings();
  applyLang();
  loc = S.loc || deviceLocation();
  applyBg();
  bindPanel();
  applySites();
  await refresh();
  setInterval(tick, 1000);
})();
