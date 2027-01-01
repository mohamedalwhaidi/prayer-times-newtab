"use strict";
/* New tab page. Pure logic lives in core.js (PT); reminders in content.js (PTContent)
   and the generated data/<lang>.js (PTData). Interface strings beyond ar/en: lang/<lang>.js (PTLang). */

/* ---------- constants ---------- */
const BG_COUNT = PT.BG_COUNT;
const MAX_PINS = 8;
const METHODS = [
  [3, "Muslim World League"], [2, "ISNA (North America)"], [5, "Egyptian General Authority of Survey"],
  [4, "Umm Al-Qura, Makkah"], [1, "University of Islamic Sciences, Karachi"], [7, "University of Tehran"],
  [0, "Shia Ithna-Ashari (Qum)"], [8, "Gulf Region"], [9, "Kuwait"], [10, "Qatar"], [11, "Singapore (MUIS)"],
  [12, "UOIF France"], [13, "Diyanet, Turkey"], [14, "Russia"], [15, "Moonsighting Committee"],
  [16, "Dubai"], [17, "JAKIM Malaysia"], [18, "Tunisia"], [19, "Algeria"], [20, "KEMENAG Indonesia"],
  [21, "Morocco"], [22, "Lisbon, Portugal"], [23, "Jordan Awqaf"],
];
const ELEMENTS = ["clock", "dates", "search", "next", "today", "times", "reminder"];

const T = {
  ar: {
    location: "الموقع", calc: "الحساب", appearance: "المظهر", h12: "12 ساعة", h24: "24 ساعة", random: "عشوائي", none: "بدون",
    search: "ابحث في الويب", next: "الصلاة القادمة", settings: "الإعدادات", country: "الدولة", city: "المدينة",
    searchCity: "ابحث عن مدينتك", searchCityPh: "ابحث عن أي مدينة في العالم…", method: "طريقة الحساب",
    asr: "حساب العصر", shafi: "الجمهور", hanafi: "حنفي", clockFmt: "نظام الساعة", lang: "اللغة",
    auto: "تلقائي", autoMethod: "تلقائي حسب الدولة", background: "الخلفية", bgTime: "حسب الوقت", bgOnline: "متجدد يومياً", bgNext: "↻ خلفية أخرى", bgLoading: "جارٍ تحميل الخلفيات…", bgOffline: "تعذر التحميل، تُعرض خلفية محلية", bgCredit: "Wikimedia Commons", bgN: "خلفية",
    showSites: "الاختصارات والمواقع الأكثر زيارة", useDevice: "↺ رجوع لموقع جهازي",
    credit: "المواعيد من Aladhan.com، والبحث عن المدن من Open-Meteo، والخلفيات المتجددة من Wikimedia Commons. المهام والاختصارات تبقى على جهازك. لا يتم جمع أي بيانات شخصية. ترجمات معاني القرآن من QuranEnc.com، والتفسير الميسر من مجمع الملك فهد لطباعة المصحف الشريف، والأحاديث من HadeethEnc.com.",
    offline: "بدون اتصال: مواعيد تقريبية من آخر بيانات محفوظة", failed: "تعذر تحميل المواعيد، تحقق من الاتصال",
    noResults: "لا توجد نتائج", am: "ص", pm: "م", hijriSuffix: "هـ",
    soon: "اقترب وقت", now: "حان الآن وقت", adhanNow: "الأذان الآن", since: "مضى على أذان",
    iftar: "الإفطار بعد", suhoor: "ينتهي السحور بعد", focusUntil: "تركيز حتى", focusBtn: "ركّز حتى {name}", endFocus: "إنهاء التركيز",
    addTask: "＋ مهمة اليوم", taskPh: "اكتب مهمة اليوم ثم Enter", removeTask: "حذف المهمة", editTask: "تعديل المهمة", tomorrow: "غداً",
    confirm: "تأكيد", change: "تغيير", pickCity: "اختر مدينتك",
    morning: "أذكار الصباح", evening: "أذكار المساء", verse: "آية اليوم", meaning: "المعنى", nextItem: "التالي",
    hadith: "حديث اليوم", tafsir: "التفسير", translation: "الترجمة", source: "المصدر", ver: "الإصدار ",
    customize: "تخصيص الصفحة", el_clock: "الساعة", el_dates: "التاريخ", el_search: "مربع البحث", el_next: "الصلاة القادمة والعدّاد",
    el_today: "مهمة اليوم ووضع التركيز", el_times: "بطاقات الصلوات", el_reminder: "الآية والحديث والأذكار",
    pins: "الاختصارات المثبتة", pinTitle: "الاسم (اختياري)", pinUrl: "الرابط", addPin: "إضافة", savePin: "حفظ", cancel: "إلغاء",
    badUrl: "أدخل رابطاً صحيحاً مثل example.com", pinsFull: "الحد الأقصى 8 اختصارات", editSites: "تعديل الاختصارات",
    up: "تحريك لأعلى", down: "تحريك لأسفل", edit: "تعديل", del: "حذف", pinsHint: "تظهر الاختصارات المثبتة أولاً، ثم المواقع الأكثر زيارة. تُحفظ على هذا الجهاز فقط.",
    notifications: "التنبيهات", notify: "تنبيه عند وقت كل صلاة", notifyHint: "يعمل حتى بدون تبويب مفتوح. سيطلب Chrome الإذن عند التفعيل.",
    notifyDenied: "لم يُمنح الإذن، لن تظهر التنبيهات.", notifyOn: "سيصلك تنبيه عند وقت كل صلاة.", notifyNA: "متاح فقط عند التثبيت كإضافة.",
    names: PT.NAMES.ar,
  },
  en: {
    location: "Location", calc: "Calculation", appearance: "Appearance", h12: "12-hour", h24: "24-hour", random: "Random", none: "None",
    search: "Search the web", next: "Next prayer", settings: "Settings", country: "Country", city: "City",
    searchCity: "Search for your city", searchCityPh: "Search any city in the world…", method: "Calculation method",
    asr: "Asr calculation", shafi: "Standard", hanafi: "Hanafi", clockFmt: "Clock", lang: "Language",
    auto: "Auto", autoMethod: "Auto (by country)", background: "Background", bgTime: "Follow the day", bgOnline: "Daily online", bgNext: "↻ Next photo", bgLoading: "Loading wallpapers…", bgOffline: "Offline — showing a local wallpaper", bgCredit: "Wikimedia Commons", bgN: "Background",
    showSites: "Shortcuts and most visited sites", useDevice: "↺ Reset to my device location",
    credit: "Times from Aladhan.com, city search by Open-Meteo, daily photos from Wikimedia Commons. Your task and shortcuts stay on this device. No personal data is collected. Quran translations from QuranEnc.com, Al-Tafsir Al-Muyassar from the King Fahd Complex, hadiths from HadeethEnc.com.",
    offline: "Offline: approximate times from the last saved data", failed: "Couldn't load prayer times, check your connection",
    noResults: "No results", am: "AM", pm: "PM", hijriSuffix: "AH",
    soon: "Almost time for", now: "It's time for", adhanNow: "Adhan now", since: "Time since the adhan of",
    iftar: "Iftar in", suhoor: "Suhoor ends in", focusUntil: "Focus until", focusBtn: "Focus until {name}", endFocus: "End focus",
    addTask: "＋ Today's task", taskPh: "Type today's task, then Enter", removeTask: "Remove task", editTask: "Edit task", tomorrow: "Tomorrow",
    confirm: "Confirm", change: "Change", pickCity: "Choose your city",
    morning: "Morning adhkar", evening: "Evening adhkar", verse: "Verse of the day", meaning: "Meaning", nextItem: "Next",
    hadith: "Hadith of the day", tafsir: "Tafsir", translation: "Translation", source: "Source", ver: "v",
    customize: "Customize page", el_clock: "Clock", el_dates: "Dates", el_search: "Search box", el_next: "Next prayer and countdown",
    el_today: "Today's task and focus", el_times: "Prayer cards", el_reminder: "Verse, hadith and adhkar",
    pins: "Pinned shortcuts", pinTitle: "Name (optional)", pinUrl: "Link", addPin: "Add", savePin: "Save", cancel: "Cancel",
    badUrl: "Enter a valid link like example.com", pinsFull: "Up to 8 shortcuts", editSites: "Edit shortcuts",
    up: "Move up", down: "Move down", edit: "Edit", del: "Remove", pinsHint: "Pinned shortcuts come first, then your most visited sites. Saved on this device only.",
    notifications: "Notifications", notify: "Notify me at each prayer time", notifyHint: "Works even with no tab open. Chrome will ask for permission.",
    notifyDenied: "Permission not granted, no notifications will be shown.", notifyOn: "You'll get a notification at each prayer time.", notifyNA: "Only available when installed as an extension.",
    names: PT.NAMES.en,
  },
};
for (const [k, v] of Object.entries(typeof PTLang !== "undefined" ? PTLang : {})) T[k] = { ...T.en, ...v.t, names: PT.NAMES[k] };
const LANG_LABELS = { ar: "العربية", en: "English", fr: "Français", tr: "Türkçe", id: "Indonesia", ur: "اردو" };

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
const hasChrome = typeof chrome !== "undefined" && !!(chrome.storage && chrome.storage.sync);
const pad = PT.pad;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

// Private, device-only data (times cache, task, pins, focus). chrome.storage.local is shared with
// the service worker and every open tab.
const local = hasChrome ? {
  get: async (k) => (await chrome.storage.local.get(k))[k],
  set: (o) => chrome.storage.local.set(o),
  remove: (k) => chrome.storage.local.remove(k),
} : {
  get: async (k) => lsGet("pt:" + k),
  set: async (o) => { for (const k of Object.keys(o)) lsSet("pt:" + k, o[k]); },
  remove: async (k) => { try { localStorage.removeItem("pt:" + k); } catch {} },
};

let S = PT.mergeSettings();   // settings (chrome.storage.sync)
let L = "ar";                 // active language
let loc = PT.FALLBACK;        // active location
let locMatched = true;        // device time zone matched a known city
let cache = { days: {} };     // { key, days: { "DD-MM-YYYY": { t, hijri } } }
let ev = { events: [], approx: false, srcToday: null };
let today = "";
let lastError = null;
let retry = { at: 0, delay: 30000 };
let focus = null, task = null, pins = [], topSites = [];
let editingTask = false, editingPin = -1;
let remOffset = 0, remKind = null, remSig = "";
let lastLabel = "";
const randomBg = 1 + Math.floor(Math.random() * BG_COUNT);

async function loadSettings() {
  if (hasChrome) S = PT.mergeSettings(await chrome.storage.sync.get(null));
  else S = PT.mergeSettings(lsGet("settings"));
}
async function saveSettings() {
  if (hasChrome) await chrome.storage.sync.set(S);
  else lsSet("settings", S);
}

function resolveLoc() {
  const d = PT.deviceLocation(typeof ZONES !== "undefined" ? ZONES : {}, Intl.DateTimeFormat().resolvedOptions().timeZone);
  locMatched = !!S.loc || d.matched;
  loc = S.loc || d.loc;
}

function countryName(cc) {
  try { return new Intl.DisplayNames([L], { type: "region" }).of(cc); } catch { return cc; }
}
function fmtTime(h, m) {
  if (S.h24 === "1") return `${pad(h)}:${pad(m)}`;
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? T[L].am : T[L].pm}`;
}
const fmtAt = (at) => { const p = PT.partsIn(at, loc.tz); return fmtTime(p.h, p.mi); };
const isRtl = () => PT.RTL.includes(L);
const sep = () => (isRtl() ? "، " : ", ");

/* ---------- i18n ---------- */
function applyLang() {
  L = PT.pickLang(S.lang, navigator.language);
  document.documentElement.lang = L;
  document.documentElement.dir = isRtl() ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = T[L][el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = T[L][el.dataset.i18nPh]; });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = T[L][el.dataset.i18nTitle]; el.setAttribute("aria-label", el.title); });
  lastLabel = ""; remSig = "";
}

// City names from tz data are English; look up the localized name once and cache it.
async function cityName(l) {
  if (L === "en") return l.name;
  const key = `${l.cc}|${l.name}|${L}`;
  const names = lsGet("cityNames") || {};
  if (names[key]) return names[key];
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(l.name)}&count=10&language=${L}`);
    const j = await r.json();
    const hit = (j.results || []).find((x) => x.country_code === l.cc && Math.abs(x.latitude - l.lat) < 1 && Math.abs(x.longitude - l.lng) < 1);
    if (!hit) return l.name;
    names[key] = hit.name;
    lsSet("cityNames", names);
    return hit.name;
  } catch { return l.name; }
}

/* ---------- location (first-use confirmation) ---------- */
function renderPlace() {
  const shown = loc;
  const set = (n) => {
    const label = `${n}${sep()}${countryName(loc.cc)}`;
    $("place").textContent = `📍 ${label}`;
    $("confirmText").textContent = label + (isRtl() ? "؟" : "?");
  };
  set(loc.name);
  cityName(loc).then((n) => { if (shown === loc) { set(n); $("locName").textContent = n; } });
  const ask = !S.loc && !S.locConfirmed;
  $("placeBtn").hidden = ask;
  $("confirm").hidden = !ask;
  $("confirmText").hidden = !locMatched;
  $("confirmYes").hidden = !locMatched;
  $("confirmSep").hidden = !locMatched;
  $("confirmChange").textContent = locMatched ? T[L].change : T[L].pickCity;
}

/* ---------- prayer times ---------- */
async function loadTimes(force) {
  const now = Date.now();
  if (!force && now < retry.at) return;
  const r = await PT.syncTimes(local, fetch, loc, S, now);
  cache = r.cache;
  lastError = r.complete ? null : (r.error || new Error("incomplete"));
  if (r.complete) retry = { at: 0, delay: 30000 };
  else { retry.at = now + retry.delay; retry.delay = Math.min(retry.delay * 2, 15 * 60000); }
  render();
}

function render() {
  const now = Date.now();
  today = PT.todayKey(loc.tz, now);
  ev = PT.buildEvents(cache.days, today, loc.tz);
  renderPlace();
  $("greg").textContent = new Intl.DateTimeFormat(isRtl() ? `${L}-u-nu-latn` : L, {
    timeZone: loc.tz, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date(now));

  const has = ev.events.length > 0;
  $("status").textContent = !has ? (lastError ? T[L].failed : "") : ev.approx ? T[L].offline : "";
  const day = has && !ev.approx ? cache.days[today] : null;
  const h = day && day.hijri;
  $("hijri").textContent = h ? `${h.day} ${L === "ar" ? h.ar : L === "en" ? h.en : PTLang[L].hijri[h.month - 1]} ${h.year} ${T[L].hijriSuffix}` : "";
  $("dot").hidden = !h;

  if (!has) { $("times").innerHTML = ""; }
  else {
    const todays = ev.events.filter((e) => e.key === today);
    $("times").innerHTML = todays.map((e) =>
      `<li data-k="${e.k}"><div class="n">${T[L].names[e.k]}</div><div class="t">${fmtAt(e.at)}</div><div class="tag"></div></li>`).join("");
  }
  lastLabel = ""; remSig = "";
  tick();
}

function setNext(label, name, count) {
  if (label !== lastLabel) { $("nextLabel").textContent = label; lastLabel = label; }
  $("nextName").textContent = name;
  $("nextCount").textContent = count;
}

function tick() {
  const now = Date.now();
  const p = PT.partsIn(now, loc.tz);
  $("clock").innerHTML = S.h24 === "1" ? `${pad(p.h)}:${pad(p.mi)}`
    : `${p.h % 12 || 12}:${pad(p.mi)}<small>${p.h < 12 ? T[L].am : T[L].pm}</small>`;

  if (PT.todayKey(loc.tz, now) !== today) { render(); loadTimes(); return; }
  if (!ev.events.length) { setNext(T[L].next, "—", ""); applyBg(null); return; }

  if (focus && !PT.focusActive(focus, now)) { focus = null; local.remove("focus"); }
  const st = PT.prayerState(ev.events, now);
  const N = T[L].names;
  const ramadan = !!(cache.days[today] && cache.days[today].hijri && cache.days[today].hijri.month === 9);

  if (focus) setNext(T[L].focusUntil, N[focus.prayer], PT.fmtDur(focus.until - now));
  else if (st.phase === "now") setNext(T[L].now, N[st.prayer], T[L].adhanNow);
  else if (st.phase === "elapsed") setNext(T[L].since, N[st.prayer], PT.fmtDur(st.ms));
  else if (st.phase === "soon" || st.phase === "countdown") {
    let label = st.phase === "soon" ? T[L].soon : T[L].next;
    if (ramadan && st.phase === "countdown" && st.prayer === "Maghrib") label = T[L].iftar;
    if (ramadan && st.phase === "countdown" && st.prayer === "Fajr") label = T[L].suhoor;
    setNext(label, N[st.prayer], PT.fmtDur(st.ms));
  } else setNext(T[L].next, "—", "");
  $("next").dataset.phase = focus ? "focus" : st.phase;

  // Cards: gold for the active prayer; tomorrow's Fajr after Isha.
  const activeEv = st.phase === "now" || st.phase === "elapsed" ? st.last : st.next;
  document.querySelectorAll("#times li").forEach((li) => {
    const k = li.dataset.k;
    const todayEv = ev.events.find((e) => e.key === today && e.k === k);
    const isActive = !!(activeEv && activeEv.k === k && (activeEv.key === today || (k === "Fajr" && activeEv.at > todayEv.at)));
    const showTomorrow = isActive && activeEv.key !== today;
    const tEl = li.querySelector(".t"), tag = li.querySelector(".tag");
    const txt = fmtAt(showTomorrow ? activeEv.at : todayEv.at);
    if (tEl.textContent !== txt) tEl.textContent = txt;
    tag.textContent = showTomorrow ? T[L].tomorrow : "";
    li.classList.toggle("active", isActive);
    li.classList.toggle("soon", isActive && st.phase === "soon" && !focus);
    li.classList.toggle("past", !isActive && todayEv.at <= now);
  });

  renderToday(st);
  renderReminder(now);
  document.body.classList.toggle("focusing", !!focus);
  applyBg(st);
}

/* ---------- backgrounds (two layers, crossfade) ---------- */
let bgCur = "", bgTop = 0;
let onlinePool = [], onlineFetchedAt = 0, onlineOff = 0, onlineSyncing = false, onlineFailed = false;
function localFallbackBg(st) {
  if (focus) return PT.BG_FOCUS;
  if (st && st.phase === "now") return PT.BG_ADHAN;
  return PT.pickBg(PT.bgPhase(ev.events, today || PT.todayKey(loc.tz, Date.now()), Date.now(), loc.tz), today || "01-01-2000");
}
function desiredBg(st) {
  if (S.bg === "none") return { key: "none", src: "" };
  if (S.bg === "random") return { key: `local:${randomBg}`, src: `img/bg/${randomBg}.jpg` };
  if (S.bg === "time") {
    const n = localFallbackBg(st);
    return { key: `local:${n}`, src: `img/bg/${n}.jpg` };
  }
  if (S.bg === "online") {
    const item = PT.pickOnlineBg(onlinePool, today || PT.todayKey(loc.tz, Date.now()), onlineOff);
    if (item) return { key: `url:${item.url}`, src: item.url, item };
    const n = localFallbackBg(st);
    return { key: `local:${n}`, src: `img/bg/${n}.jpg`, pendingOnline: true };
  }
  const n = +S.bg;
  const pick = n >= 1 && n <= BG_COUNT ? n : randomBg;
  return { key: `local:${pick}`, src: `img/bg/${pick}.jpg` };
}
function renderBgCredit(item) {
  const el = $("bgCredit");
  if (!item || S.bg !== "online") { el.hidden = true; el.innerHTML = ""; return; }
  const label = [item.title, item.author].filter(Boolean).join(" · ") || T[L].bgCredit;
  let href = "";
  if (item.page) {
    try { const u = new URL(item.page); if (u.protocol === "https:") href = u.href; } catch {}
  }
  const creditHtml = href
    ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${esc(label)}">${esc(label)}</a>`
    : `<span title="${esc(label)}">${esc(label)}</span>`;
  el.innerHTML = `${creditHtml}<button type="button" data-a="nextBg" title="${esc(T[L].bgNext)}" aria-label="${esc(T[L].bgNext)}">↻</button>`;
  el.hidden = false;
}
function updateOnlineBar() {
  const bar = $("bgOnlineBar");
  if (!bar) return;
  bar.hidden = S.bg !== "online";
  $("onlineBgStatus").textContent = onlineSyncing ? T[L].bgLoading : (onlineFailed && !onlinePool.length) ? T[L].bgOffline : "";
}
async function ensureOnlineBg(force) {
  if (onlineSyncing) return;
  if (!force && onlinePool.length >= 8 && Date.now() - onlineFetchedAt < PT.WIKI_BG_TTL) return;
  onlineSyncing = true; onlineFailed = false; updateOnlineBar();
  const r = await PT.syncOnlineBg(local, fetch, Date.now(), force);
  onlineSyncing = false;
  if (r.items.length) { onlinePool = r.items; onlineFetchedAt = Date.now(); onlineFailed = false; }
  else onlineFailed = true;
  updateOnlineBar();
  if (S.bg === "online") { bgCur = ""; tick(); }
}
async function nextOnlinePhoto() {
  if (!onlinePool.length) { await ensureOnlineBg(true); return; }
  onlineOff = (onlineOff + 1) % onlinePool.length;
  await local.set({ onlineBgOff: onlineOff });
  bgCur = ""; tick();
}
function paintBg(key, src, item, fallbackSt) {
  const layers = [$("bgA"), $("bgB")];
  if (!src) { layers.forEach((l) => l.classList.remove("on")); renderBgCredit(null); return; }
  const img = new Image();
  img.onload = () => {
    if (bgCur !== key) return;
    const old = layers[bgTop], nxt = layers[bgTop ^ 1];
    nxt.style.backgroundImage = `url("${src}")`;
    nxt.style.zIndex = "1"; old.style.zIndex = "0";
    nxt.classList.add("on");
    bgTop ^= 1;
    renderBgCredit(item);
    // Keep the old photo underneath until the new one is fully in, so we never fade through the base color.
    setTimeout(() => { if (layers[bgTop] === nxt) old.classList.remove("on"); }, reducedMotion() ? 0 : 1300);
  };
  img.onerror = () => {
    if (bgCur !== key || !item) return;
    const n = localFallbackBg(fallbackSt);
    const fbKey = `local:${n}`;
    bgCur = fbKey;
    paintBg(fbKey, `img/bg/${n}.jpg`, null, null);
  };
  img.src = src;
}
function applyBg(st) {
  if (S.bg === "time") document.body.dataset.phase = PT.bgPhase(ev.events, today, Date.now(), loc.tz);
  else delete document.body.dataset.phase;
  if (S.bg === "online" && (!onlinePool.length || Date.now() - onlineFetchedAt >= PT.WIKI_BG_TTL)) ensureOnlineBg(false);
  const want = desiredBg(st);
  if (want.key === bgCur) return;
  bgCur = want.key;
  paintBg(want.key, want.src, want.item || null, st);
}

/* ---------- today: task + focus ---------- */
function renderToday(st) {
  const box = $("task");
  const t = PT.taskFor(task, today);
  const sig = `${editingTask}|${t ? t.text + t.done : ""}|${L}`;
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig;
    if (editingTask) {
      box.innerHTML = `<input id="taskInput" class="task-input" maxlength="140" autocomplete="off" dir="auto" aria-label="${esc(T[L].taskPh)}" placeholder="${esc(T[L].taskPh)}">`;
      const inp = $("taskInput");
      inp.value = t ? t.text : "";
      inp.focus();
    } else if (t) {
      box.innerHTML = `<label class="task-item${t.done ? " done" : ""}"><input type="checkbox" id="taskDone" ${t.done ? "checked" : ""}>` +
        `<span class="task-text" dir="auto">${esc(t.text)}</span></label>` +
        `<button class="icon-btn" id="taskEdit" title="${esc(T[L].editTask)}" aria-label="${esc(T[L].editTask)}">✎</button>` +
        `<button class="icon-btn" id="taskDel" title="${esc(T[L].removeTask)}" aria-label="${esc(T[L].removeTask)}">×</button>`;
    } else {
      box.innerHTML = `<button class="add-task" id="taskAdd">${esc(T[L].addTask)}</button>`;
    }
  }
  const btn = $("focusBtn");
  const target = st && st.next ? st.next.k : null;
  const label = focus ? T[L].endFocus : target ? T[L].focusBtn.replace("{name}", T[L].names[target]) : "";
  if (btn.textContent !== label) btn.textContent = label;
  btn.hidden = !label;
  btn.classList.toggle("on", !!focus);
  btn.setAttribute("aria-pressed", focus ? "true" : "false");
}

async function saveTask(text) {
  const v = String(text || "").trim();
  task = v ? { date: today, text: v.slice(0, 140), done: task && task.date === today && task.text === v ? !!task.done : false } : null;
  editingTask = false;
  if (task) await local.set({ task }); else await local.remove("task");
  tick();
}

function bindToday() {
  const box = $("task");
  box.addEventListener("click", async (e) => {
    const id = e.target.id;
    if (id === "taskAdd" || id === "taskEdit") { editingTask = true; tick(); }
    else if (id === "taskDel") { await saveTask(""); }
  });
  box.addEventListener("change", async (e) => {
    if (e.target.id !== "taskDone" || !task) return;
    task = { ...task, done: e.target.checked };
    await local.set({ task });
    tick();
  });
  box.addEventListener("keydown", (e) => {
    if (e.target.id !== "taskInput") return;
    if (e.key === "Enter") { e.preventDefault(); saveTask(e.target.value); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); editingTask = false; tick(); }
  });
  box.addEventListener("focusout", (e) => {
    // Clicking away keeps what was typed; an empty field just cancels.
    if (e.target.id !== "taskInput" || !editingTask) return;
    const v = e.target.value.trim();
    if (v) saveTask(v); else { editingTask = false; setTimeout(tick); }
  });
  $("focusBtn").onclick = async () => {
    if (focus) { focus = null; await local.remove("focus"); }
    else {
      focus = PT.startFocus(ev.events, Date.now());
      if (focus) await local.set({ focus });
    }
    tick();
  };
}

/* ---------- reminder: adhkar, daily verse or hadith, special days ---------- */
function safeHttpsUrl(url) {
  try { const u = new URL(String(url || "")); return u.protocol === "https:" ? u.href : null; }
  catch { return null; }
}
function renderRefs(refs) {
  if (!Array.isArray(refs) || !refs.length) return "";
  return refs.map((r) => {
    const label = esc(isRtl() ? r.ar : r.en);
    const href = safeHttpsUrl(r.url);
    return href ? `<a class="rem-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label;
  }).join(isRtl() ? "، " : "; ");
}
function remLink(url, label) {
  const href = safeHttpsUrl(url);
  return href ? `<a class="rem-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : esc(label);
}
// Official translation (the tafsir for Arabic), shown exactly as stored in data/<lang>.js.
function renderVerseMore(v) {
  const q = typeof PTData !== "undefined" && PTData[L] && PTData[L].quran;
  const parts = q && q.verses[PTContent.verseKey(v)];
  if (!parts) return "";
  const body = parts.map(({ a, t, fn }) =>
    `<p class="rem-tr" dir="auto">${esc((parts.length > 1 ? `(${a}) ` : "") + t)}</p>` +
    (fn ? `<p class="rem-fn" dir="auto">${esc(fn)}</p>` : "")).join("");
  const url = `${q.url}/${v.s}`;
  const version = esc(T[L].ver + q.version);
  const credit = q.publisher
    ? `${remLink(url, q.title)} · ${version} · ${esc(q.publisher)}`
    : `${esc(q.title)} · ${version} · ${esc(T[L].source)}: ${remLink(url, "QuranEnc.com")}`;
  return `<details class="rem-more"><summary>${esc(L === "ar" ? T[L].tafsir : T[L].translation)}</summary>` +
    `${body}<p class="rem-credit">${credit}</p></details>`;
}
function renderReminder(now) {
  const el = $("reminder");
  const w = PT.adhkarWindow(ev.events, today, now);
  const maghrib = ev.events.find((e) => e.key === today && e.k === "Maghrib");
  const day = !ev.approx && cache.days[today];
  const specials = PT.specialDays(day ? day.hijri : null, PT.partsIn(now, loc.tz).wd, !!(maghrib && now >= maghrib.at));
  const hadiths = (typeof PTData !== "undefined" && PTData[L] && PTData[L].hadith) || [];
  const kinds = PT.reminderKinds(w, today).filter((k) => k !== "hadith" || hadiths.length);
  const kind = kinds.includes(remKind) ? remKind : kinds[0];
  const sig = `${today}|${w}|${specials.join()}|${kind}|${remOffset}|${L}`;
  if (sig === remSig) return;
  remSig = sig;

  const C = PTContent;
  const sp = specials.length ? C.SPECIAL[specials[0]] : null;
  let html = "";
  if (sp) {
    const spRefs = renderRefs(sp.refs);
    const spText = L === "ar" ? { title: sp.titleAr, text: sp.ar } : L === "en" ? { title: sp.titleEn, text: sp.en } : PTLang[L].special[specials[0]];
    html += `<div class="rem-special"><b>${esc(spText.title)}</b> ` +
      `<span ${L === "ar" ? 'lang="ar"' : ""}>${esc(spText.text)}</span>` +
      (spRefs ? ` <cite>${spRefs}</cite>` : "") + `</div>`;
  }
  const kindLabel = (k) => (k === "adhkar" ? T[L][w] : T[L][k]);
  let count = "", textAttrs = ' lang="ar" dir="rtl"', textClass = "rem-text", text, src, more = "";
  if (kind === "adhkar") {
    const list = C.adhkarFor(w);
    const d = list[PT.rotate(today, list.length, remOffset)];
    const arabicText = !(d.instruction && L !== "ar");
    const translated = L === "en" ? d.en : L === "ar" ? "" : PTLang[L].adhkar[d.id];
    if (!arabicText) textAttrs = "";
    text = arabicText ? d.ar : translated;
    src = renderRefs(d.refs);
    count = d.n > 1 ? `×${d.n}` : "";
    const meaning = L === "ar" ? d.noteAr : d.instruction ? "" : translated;
    if (meaning) more = `<details class="rem-more"><summary>${esc(T[L].meaning)}</summary><p>${esc(meaning)}</p></details>`;
  } else if (kind === "hadith") {
    const h = hadiths[PT.rotate(today, hadiths.length, remOffset)];
    textAttrs = (L === "ar" ? ' lang="ar"' : "") + ' dir="auto"';
    textClass += " rem-hadith";
    text = h.text;
    src = `${esc(h.attribution)} · ${esc(h.grade)} · ${esc(T[L].source)}: ` +
      remLink(`https://hadeethenc.com/${L}/browse/hadith/${h.id}`, "HadeethEnc.com");
  } else {
    const v = C.VERSES[PT.rotate(today, C.VERSES.length, remOffset)];
    text = `﴿${v.ar}﴾`;
    src = renderRefs(v.refs || [C.verseRef(v)]);
    more = renderVerseMore(v);
  }
  html += `<div class="rem-head"><span class="rem-kind">${esc(kindLabel(kind))}</span>` +
    (count ? `<span class="rem-count" dir="ltr">${count}</span>` : "") +
    `<span class="rem-tools">` +
    kinds.filter((k) => k !== kind).map((k) => `<button class="chip" data-a="kind" data-k="${k}">${esc(kindLabel(k))}</button>`).join("") +
    `<button class="chip" data-a="next" title="${esc(T[L].nextItem)}" aria-label="${esc(T[L].nextItem)}">›</button>` +
    `</span></div>` +
    `<p class="${textClass}"${textAttrs}>${esc(text)}</p>` +
    `<div class="rem-src">${src}</div>` + more;
  el.innerHTML = html;
}
function bindReminder() {
  $("reminder").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    if (b.dataset.a === "next") remOffset++;
    if (b.dataset.a === "kind") { remKind = b.dataset.k; remOffset = 0; }
    remSig = "";
    renderReminder(Date.now());
  });
}

/* ---------- shortcuts: pins + most visited ---------- */
const favicon = (url) => hasChrome && chrome.runtime && chrome.runtime.getURL
  ? chrome.runtime.getURL(`/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`) : "";
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

function renderSites() {
  const nav = $("sites");
  nav.hidden = !S.showSites;
  if (!S.showSites) { nav.innerHTML = ""; return; }
  const items = PT.mergeShortcuts(pins, topSites, 8);
  nav.innerHTML = items.map((s) => {
    const icon = favicon(s.url);
    const title = s.title || hostOf(s.url);
    return `<a href="${esc(s.url)}" title="${esc(title)}" class="${s.pinned ? "pinned" : ""}">` +
      (icon ? `<img src="${esc(icon)}" alt="">` : `<i class="ph" aria-hidden="true">${esc(title.slice(0, 1).toUpperCase())}</i>`) +
      `<span dir="auto">${esc(title)}</span></a>`;
  }).join("") + `<button class="site-edit" id="editSites" title="${esc(T[L].editSites)}" aria-label="${esc(T[L].editSites)}">` +
    `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>`;
  $("editSites").onclick = () => openPanel("pinsGroup");
}
// Searches go through chrome.search so they use the browser's default search engine.
// The Chrome Web Store requires this of a new tab page (single purpose policy).
function bindSearch() {
  const form = document.querySelector("form.search");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = form.elements.q.value.trim();
    if (!text || !(typeof chrome !== "undefined" && chrome.search)) return;
    chrome.search.query({ text, disposition: "CURRENT_TAB" }).catch(() => {});
  });
}
function loadTopSites() {
  if (!(typeof chrome !== "undefined" && chrome.topSites)) return;
  chrome.topSites.get((sites) => { topSites = sites || []; renderSites(); });
}

function renderPins() {
  $("pinList").innerHTML = pins.map((p, i) =>
    `<li data-i="${i}"><img src="${esc(favicon(p.url))}" alt="" ${favicon(p.url) ? "" : "hidden"}>` +
    `<span class="pin-txt"><span class="pin-title" dir="auto">${esc(p.title || hostOf(p.url))}</span><span class="pin-url" dir="ltr">${esc(hostOf(p.url))}</span></span>` +
    `<button class="icon-btn" data-a="up" ${i === 0 ? "disabled" : ""} title="${esc(T[L].up)}" aria-label="${esc(T[L].up)}">↑</button>` +
    `<button class="icon-btn" data-a="down" ${i === pins.length - 1 ? "disabled" : ""} title="${esc(T[L].down)}" aria-label="${esc(T[L].down)}">↓</button>` +
    `<button class="icon-btn" data-a="edit" title="${esc(T[L].edit)}" aria-label="${esc(T[L].edit)}">✎</button>` +
    `<button class="icon-btn" data-a="del" title="${esc(T[L].del)}" aria-label="${esc(T[L].del)}">×</button></li>`).join("");
  $("pinSubmit").textContent = editingPin >= 0 ? T[L].savePin : T[L].addPin;
  $("pinCancel").hidden = editingPin < 0;
  const full = editingPin < 0 && pins.length >= MAX_PINS;
  $("pinSubmit").disabled = full;
  $("pinMsg").textContent = full ? T[L].pinsFull : "";
}
async function savePins(list) {
  pins = list;
  await local.set({ pins });
  renderPins(); renderSites();
}
function bindPins() {
  $("pinList").onclick = async (e) => {
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const i = +b.closest("li").dataset.i;
    if (b.dataset.a === "up") await savePins(PT.movePin(pins, i, -1));
    if (b.dataset.a === "down") await savePins(PT.movePin(pins, i, 1));
    if (b.dataset.a === "del") { editingPin = -1; await savePins(pins.filter((_, j) => j !== i)); }
    if (b.dataset.a === "edit") {
      editingPin = i;
      $("pinTitle").value = pins[i].title || ""; $("pinUrl").value = pins[i].url;
      renderPins(); $("pinUrl").focus();
    }
  };
  $("pinCancel").onclick = () => { editingPin = -1; $("pinForm").reset(); $("pinMsg").textContent = ""; renderPins(); };
  $("pinForm").onsubmit = async (e) => {
    e.preventDefault();
    const url = PT.normalizeUrl($("pinUrl").value);
    if (!url) { $("pinMsg").textContent = T[L].badUrl; $("pinUrl").focus(); return; }
    const item = { title: $("pinTitle").value.trim().slice(0, 40), url };
    const list = pins.slice();
    if (editingPin >= 0) list[editingPin] = item;
    else if (list.length < MAX_PINS) list.push(item);
    editingPin = -1;
    $("pinForm").reset(); $("pinMsg").textContent = "";
    await savePins(list);
  };
}

/* ---------- visibility ---------- */
function applyVisibility() {
  for (const k of ELEMENTS) { const el = document.querySelector(`[data-el="${k}"]`); if (el) el.hidden = !S.show[k]; }
  renderSites();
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
  $("langSel").innerHTML = `<option value="auto">${esc(T[L].auto)}</option>` +
    PT.LANGS.map((k) => `<option value="${k}">${LANG_LABELS[k]}</option>`).join("");
  $("langSel").value = PT.LANGS.includes(S.lang) ? S.lang : "auto";
  document.querySelectorAll(".seg").forEach((seg) =>
    seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === String(S[seg.dataset.key]))));
  const tiles = [
    ["online", "🌐 " + T[L].bgOnline], ["time", "🕰 " + T[L].bgTime],
    ["random", "🔀 " + T[L].random], ["none", T[L].none],
    ...Array.from({ length: BG_COUNT }, (_, i) => [String(i + 1), ""]),
  ];
  $("thumbs").innerHTML = tiles.map(([v, label]) =>
    `<button data-v="${v}" class="${String(S.bg) === v ? "on" : ""}${label ? " wide" : ""}" aria-pressed="${String(S.bg) === v}" ${label ? "" : `style="background-image:url('img/bg/${v}.jpg')"`} title="${esc(label || T[L].bgN + " " + v)}" aria-label="${esc(label || T[L].bgN + " " + v)}">${esc(label)}</button>`).join("");
  updateOnlineBar();
  $("showSites").checked = !!S.showSites;
  document.querySelectorAll("input[data-show]").forEach((c) => { c.checked = !!S.show[c.dataset.show]; });
  $("notify").checked = !!S.notify;
  $("notify").disabled = !hasChrome || !(chrome.permissions && chrome.permissions.request);
  $("notifyMsg").textContent = $("notify").disabled ? T[L].notifyNA : S.notify ? T[L].notifyOn : T[L].notifyHint;
}
function fillLocCard() {
  $("locName").textContent = loc.name;
  cityName(loc).then((n) => { $("locName").textContent = n; });
  $("locMeta").textContent = `${countryName(loc.cc)} · ${loc.tz}`;
}
function fillPanel() { fillCountry(); fillCity(); fillStatic(); fillLocCard(); renderPins(); }

let lastFocusEl = null;
function openPanel(section) {
  const panel = $("panel");
  lastFocusEl = document.activeElement;
  fillPanel();
  panel.classList.add("open"); $("scrim").classList.add("open"); panel.setAttribute("aria-hidden", "false");
  panel.inert = false;
  if (section === "city") setTimeout(() => $("cityQuery").focus(), 50);
  else if (section) setTimeout(() => { $(section).scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" }); $("pinUrl").focus({ preventScroll: true }); }, 50);
  else setTimeout(() => $("closeSettings").focus(), 50);
}
function closePanel() {
  const panel = $("panel");
  if (!panel.classList.contains("open")) return;
  panel.classList.remove("open"); $("scrim").classList.remove("open"); panel.setAttribute("aria-hidden", "true");
  panel.inert = true;
  if (lastFocusEl && lastFocusEl.focus) lastFocusEl.focus();
}

async function setLoc(newLoc) {
  S.loc = newLoc;
  S.locConfirmed = true;
  resolveLoc();
  await saveSettings();
  fillCity();
  fillLocCard();
  $("country").value = loc.cc;
  retry = { at: 0, delay: 30000 };
  await loadTimes(true);
}

function bindPanel() {
  $("panel").inert = true;
  $("scrim").onclick = closePanel;
  $("openSettings").onclick = () => openPanel();
  $("placeBtn").onclick = () => openPanel();
  $("closeSettings").onclick = closePanel;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanel(); });

  $("confirmYes").onclick = async () => {
    S.loc = { ...loc }; S.locConfirmed = true;
    await saveSettings();
    renderPlace();
  };
  $("confirmChange").onclick = () => openPanel("city");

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

  const after = {
    school: () => loadTimes(true), h24: render,
  };
  $("method").onchange = async (e) => { S.method = e.target.value; await saveSettings(); loadTimes(true); };
  $("langSel").onchange = async (e) => { S.lang = e.target.value; await saveSettings(); applyLang(); fillPanel(); render(); renderSites(); };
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
    $("thumbs").querySelectorAll("button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    updateOnlineBar();
    bgCur = ""; tick();
  };
  $("nextOnlineBg").onclick = () => nextOnlinePhoto();
  $("bgCredit").onclick = (e) => { if (e.target.closest('[data-a="nextBg"]')) nextOnlinePhoto(); };
  $("showSites").onchange = async (e) => { S.showSites = e.target.checked; await saveSettings(); renderSites(); };
  document.querySelectorAll("input[data-show]").forEach((c) => {
    c.onchange = async () => { S.show = { ...S.show, [c.dataset.show]: c.checked }; await saveSettings(); applyVisibility(); };
  });

  $("notify").onchange = async (e) => {
    const box = e.target;
    if (box.checked) {
      let ok = false;
      try { ok = await chrome.permissions.request({ permissions: ["notifications"] }); } catch {}
      if (!ok) { box.checked = false; $("notifyMsg").textContent = T[L].notifyDenied; return; }
      S.notify = true; await saveSettings();
      $("notifyMsg").textContent = T[L].notifyOn;
    } else {
      S.notify = false; await saveSettings();
      try { await chrome.permissions.remove({ permissions: ["notifications"] }); } catch {}
      $("notifyMsg").textContent = T[L].notifyHint;
    }
  };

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
          `<li data-i="${i}" tabindex="0" role="button">${esc(x.name)} <small>${esc([x.admin1, countryName(x.country_code)].filter(Boolean).join(sep()))}</small></li>`).join("")
          : `<li>${T[L].noResults}</li>`;
        $("cityResults").querySelectorAll("li[data-i]").forEach((li) => {
          const pick = () => {
            const x = res[+li.dataset.i];
            $("cityResults").innerHTML = ""; $("cityQuery").value = "";
            setLoc({ name: x.name, cc: x.country_code, lat: +x.latitude.toFixed(4), lng: +x.longitude.toFixed(4), tz: x.timezone });
          };
          li.onclick = pick;
          li.onkeydown = (ev2) => { if (ev2.key === "Enter" || ev2.key === " ") { ev2.preventDefault(); pick(); } };
        });
      } catch { $("cityResults").innerHTML = `<li>${T[L].failed}</li>`; }
    }, 350);
  };
}

/* ---------- cross-tab sync ---------- */
function onLocalChange(changes) {
  if ("focus" in changes) { focus = changes.focus.newValue || null; tick(); }
  if ("task" in changes) { task = changes.task.newValue || null; if (!editingTask) tick(); }
  if ("pins" in changes) { pins = changes.pins.newValue || []; renderPins(); renderSites(); }
  if ("onlineBg" in changes) {
    const c = changes.onlineBg.newValue;
    onlinePool = (c && Array.isArray(c.items)) ? c.items : [];
    onlineFetchedAt = (c && c.fetchedAt) || 0;
    if (S.bg === "online") { bgCur = ""; tick(); }
  }
  if ("onlineBgOff" in changes) {
    onlineOff = +changes.onlineBgOff.newValue || 0;
    if (S.bg === "online") { bgCur = ""; tick(); }
  }
  if ("times" in changes) {
    const c = changes.times.newValue;
    if (c && c.key === PT.cacheKey(loc, S) && JSON.stringify(c.days) !== JSON.stringify(cache.days)) { cache = c; lastError = null; render(); }
  }
}
async function onSyncChange(changes) {
  const changed = Object.keys(changes).filter((k) => JSON.stringify(changes[k].newValue) !== JSON.stringify(S[k]));
  if (!changed.length) return;
  for (const k of changed) S[k] = changes[k].newValue;
  S = PT.mergeSettings(S);
  if (changed.includes("lang")) applyLang();
  if (changed.some((k) => ["loc", "method", "school"].includes(k))) { resolveLoc(); await loadTimes(true); }
  else render();
  if (changed.includes("bg")) { bgCur = ""; updateOnlineBar(); tick(); }
  applyVisibility();
  if ($("panel").classList.contains("open")) fillPanel();
}
function bindSync() {
  if (hasChrome) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local") onLocalChange(changes);
      if (area === "sync") onSyncChange(changes);
    });
  } else {
    window.addEventListener("storage", (e) => {
      if (!e.key || !e.key.startsWith("pt:")) return;
      const k = e.key.slice(3);
      onLocalChange({ [k]: { newValue: e.newValue ? JSON.parse(e.newValue) : undefined } });
    });
  }
  window.addEventListener("online", () => { retry.at = 0; loadTimes(true); if (S.bg === "online" && !onlinePool.length) ensureOnlineBg(false); });
}

/* ---------- boot ---------- */
(async function init() {
  await loadSettings();
  if (S.notify && hasChrome && chrome.permissions && chrome.permissions.contains) {
    try { if (!(await chrome.permissions.contains({ permissions: ["notifications"] }))) { S.notify = false; await saveSettings(); } } catch {}
  }
  try { localStorage.removeItem("times"); } catch {} // v1.0 cache, replaced by chrome.storage.local
  applyLang();
  resolveLoc();
  let bgCache;
  [focus, task, pins, bgCache, onlineOff] = await Promise.all([
    local.get("focus"), local.get("task"), local.get("pins"), local.get("onlineBg"), local.get("onlineBgOff"),
  ]);
  pins = Array.isArray(pins) ? pins : [];
  onlinePool = (bgCache && Array.isArray(bgCache.items)) ? bgCache.items : [];
  onlineFetchedAt = (bgCache && bgCache.fetchedAt) || 0;
  onlineOff = +onlineOff || 0;
  cache = (await local.get("times")) || { days: {} };
  if (cache.key !== PT.cacheKey(loc, S)) cache = { days: {} };
  bindPanel(); bindToday(); bindReminder(); bindPins(); bindSync(); bindSearch();
  applyVisibility();
  render();            // instant paint from cache
  loadTopSites();
  await loadTimes(true);
  setInterval(tick, 1000);
})();
