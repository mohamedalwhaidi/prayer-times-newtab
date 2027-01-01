/* Builds the Chrome Web Store images in store/ from live captures of the real extension.
   Usage: PLAYWRIGHT=/path/to/node_modules/playwright CHROME=/path/to/chromium node scripts/store-images.cjs
   Uses the network: prayer times from Aladhan and city search from Open-Meteo. */
"use strict";
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const root = path.join(__dirname, "..");
const store = path.join(root, "store");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pt-store-"));
const url = (f) => pathToFileURL(f).href;
const shot = (lang, name) => url(path.join(tmp, `${lang}-${name}.png`));
const img = (n) => url(path.join(root, "img/bg", `${n}.jpg`));

const LANGS = {
  en: {
    tz: "Europe/London", offset: 0, locale: "en-GB", city: "Alexandria", task: "Finish the project report",
    times: { dawn: [7, 20], day: [12, 50], eve: [14, 50], adhan: [15, 52], night: [20, 30] },
    copy: [
      ["Prayer times in every new tab", "Next prayer, live countdown and the Hijri date"],
      ["Focus until the next adhan", "Write one task for today, then start the timer."],
      ["Adhkar, verse and hadith of the day", "Each with its source. Verse translations from QuranEnc.com."],
      ["Any city in the world", "Choose your city, calculation method and Asr timing. No GPS."],
      ["Backgrounds that follow the day", "From dawn to night, with photos that work offline"],
    ],
  },
  ar: {
    tz: "Asia/Riyadh", offset: 3, locale: "ar", city: "الإسكندرية", task: "إنهاء تقرير المشروع",
    times: { dawn: [5, 50], day: [13, 10], eve: [16, 10], adhan: [17, 7], night: [20, 30] },
    copy: [
      ["مواقيت الصلاة في كل تبويب جديد", "الصلاة القادمة والعدّ التنازلي والتاريخ الهجري"],
      ["ركّز حتى الأذان القادم", "اكتب مهمة اليوم، ثم ابدأ جلسة التركيز."],
      ["أذكار وآية وحديث اليوم", "كل نص بمصدره، وتفسير الآيات من التفسير الميسر."],
      ["أي مدينة في العالم", "اختر مدينتك وطريقة الحساب ووقت العصر. بدون GPS."],
      ["خلفيات تتبع وقت اليوم", "من الفجر إلى الليل، بصور تعمل بدون إنترنت"],
    ],
  },
};

const launch = (opts) => chromium.launchPersistentContext("", { executablePath: process.env.CHROME || undefined, headless: true, ...opts });

// The fake clock is shared by a whole browser context, so scenes in one context run in sequence.
async function capture(lang, part) {
  const c = LANGS[lang];
  const ctx = await launch({
    timezoneId: c.tz, locale: c.locale, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`],
  });
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker");
  const newtab = worker.url().split("/").slice(0, 3).join("/") + "/newtab.html";
  await worker.evaluate((l) => chrome.storage.sync.set({ lang: l, bg: "time", showSites: false, locConfirmed: true }), lang);
  const scene = async (name, time, act) => {
    const p = await ctx.newPage();
    await p.clock.install({ time: Date.UTC(2026, 11, 15, time[0] - c.offset, time[1]) });
    await p.goto(newtab);
    await p.waitForFunction(() => document.querySelectorAll("#times li").length === 6);
    if (act) await act(p);
    await p.waitForTimeout(1800); // background fade
    await p.screenshot({ path: path.join(tmp, `${lang}-${name}.png`) });
    if (name === "eve") await p.locator("#reminder").screenshot({ path: path.join(tmp, `${lang}-card.png`) });
    await p.close();
  };
  if (part === "backgrounds") {
    // Same moments with only the clock and next prayer showing, for the backgrounds image.
    const show = { dates: false, search: false, today: false, times: false, reminder: false };
    await worker.evaluate((v) => chrome.storage.sync.set({ show: v }), show);
    for (const [name, time] of Object.entries(c.times)) await scene(`bg-${name}`, time);
    return ctx.close();
  }
  for (const name of ["dawn", "eve"]) await scene(name, c.times[name]);
  await scene("city", c.times.night, async (p) => {
    await p.click("#place");
    await p.fill("#cityQuery", c.city);
    await p.waitForSelector("#cityResults li", { timeout: 15000 });
  });
  await scene("focus", c.times.day, async (p) => {
    await p.click("#taskAdd");
    await p.fill("#taskInput", c.task);
    await p.press("#taskInput", "Enter");
    await p.click("#focusBtn");
  });
  await ctx.close();
}

const css = `
*{box-sizing:border-box;margin:0}
body{overflow:hidden}
#stage{position:fixed;inset:0;overflow:clip;color:#fff;background:#06201f;
  font-family:system-ui,-apple-system,sans-serif}
.bg{position:absolute;inset:-40px;background-size:cover;background-position:center;filter:blur(18px) brightness(.5) saturate(1.1)}
.tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,30,31,.72),rgba(4,30,31,.3))}
.copy{position:absolute}
h1{font-weight:700;font-size:58px;line-height:1.12;letter-spacing:-.022em;text-wrap:balance}
[dir=rtl] h1{letter-spacing:0;line-height:1.3}
p{font-size:25px;line-height:1.45;margin-top:14px;color:#f3d59a;text-wrap:balance}
.win{position:absolute;direction:ltr;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.2),0 34px 80px rgba(0,0,0,.55);background:#0b2526}
.bar{height:34px;display:flex;align-items:center;gap:8px;padding:0 14px;background:#0d2c2d;direction:ltr}
.bar i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.26)}
.win img{display:block;width:100%}
.crop{width:760px;top:46px}
.crop img{width:1080px}
.top .copy{inset:44px 60px auto;text-align:center}
.side .copy{top:0;bottom:0;inset-inline-start:56px;width:370px;display:flex;flex-direction:column;justify-content:center}
.side h1{font-size:52px}
.card{position:absolute;border-radius:20px;box-shadow:0 0 0 1px rgba(240,195,106,.5),0 30px 70px rgba(0,0,0,.6)}
.strip{position:absolute;inset:216px 0 0;display:flex}
.strip div{flex:1;background-size:cover;background-position:center;border-inline-start:2px solid rgba(255,255,255,.35)}
.strip div:first-child{border:0}
`;
const win = (src, style) => `<div class="win" style="${style}"><div class="bar"><i></i><i></i><i></i></div><img src="${src}"></div>`;
// A 760px window onto a 1080px wide capture, shifted so the useful part shows.
const crop = (src, side, shift) => `<div class="win crop" style="${side}:50px"><div class="bar"><i></i><i></i><i></i></div><img src="${src}" style="position:relative;left:${-shift}px"></div>`;
const page = (lang, cls, bg, body) => `<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><meta charset="utf-8">
<style>${css}</style><body class="${cls}"><div id="stage"><div class="bg" style="background-image:url('${bg}')"></div><div class="tint"></div>${body}</div></body></html>`;

function slides(lang) {
  const s = (n) => shot(lang, n);
  const copy = (i) => `<div class="copy"><h1>${LANGS[lang].copy[i][0]}</h1><p>${LANGS[lang].copy[i][1]}</p></div>`;
  const end = lang === "ar" ? "left" : "right"; // physical side the window sits on
  const phases = ["dawn", "day", "eve", "adhan", "night"];
  return [
    page(lang, "top", img(1), copy(0) + win(s("dawn"), "left:170px;top:206px;width:940px")),
    page(lang, "side", img(8), copy(1) + crop(s("focus"), end, 160)),
    page(lang, "side", img(7), copy(2) + crop(s("eve"), end, 160) +
      `<img class="card" src="${s("card")}" style="${end}:30px;top:538px;width:800px">`),
    page(lang, "side", img(13), copy(3) + crop(s("city"), end, lang === "ar" ? 0 : 320)),
    page(lang, "top", img(11), copy(4) + `<div class="strip">${phases.map((n) => `<div style="background-image:url('${s(`bg-${n}`)}')"></div>`).join("")}</div>`),
  ];
}
const icon = url(path.join(root, "icons/icon-512.png"));
const promo = page("en", "", img(9), `<style>.bg{filter:none;inset:0}.tint{background:linear-gradient(90deg,rgba(4,30,31,.75),transparent)}h1{font-size:38px}</style>
  <div class="copy" style="left:30px;top:44px"><img src="${icon}" style="width:84px;display:block;margin-bottom:22px"><h1>Prayer Times</h1><p style="font-size:20px;margin-top:6px">In every new tab</p></div>`);
const marquee = page("en", "", img(1), `<style>.bg{filter:brightness(.6);inset:0}</style>
  <div class="copy" style="left:80px;top:0;bottom:0;width:480px;display:flex;flex-direction:column;justify-content:center"><img src="${icon}" style="width:104px;margin-bottom:28px"><h1>Prayer times in every new tab</h1></div>` +
  win(shot("en", "eve"), "left:640px;top:70px;width:860px"));

const banner = page("en", "", img(9), `<style>.bg{filter:brightness(.6);inset:0}</style>
  <div class="copy" style="left:72px;top:0;bottom:0;width:480px;display:flex;flex-direction:column;justify-content:center"><img src="${icon}" style="width:104px;margin-bottom:28px"><h1>Prayer Times New Tab</h1><p lang="ar" dir="rtl" style="font-size:40px;font-weight:600;text-align:left">مواعيد الصلاة</p></div>` +
  win(shot("ar", "dawn"), "left:600px;top:90px;width:860px"));

(async () => {
  await Promise.all(Object.keys(LANGS).flatMap((l) => [capture(l, "main"), capture(l, "backgrounds")]));
  const jobs = [["promo-440x280", promo, 440, 280], ["marquee-1400x560", marquee, 1400, 560]];
  for (const lang of Object.keys(LANGS)) slides(lang).forEach((h, i) => jobs.push([`screenshot-${i + 1}-${lang}`, h, 1280, 800]));
  const ctx = await launch({});
  await Promise.all(jobs.map(async ([name, html, width, height]) => {
    const file = path.join(tmp, `${name}.html`);
    fs.writeFileSync(file, html);
    const p = await ctx.newPage();
    await p.setViewportSize({ width, height });
    await p.goto(url(file), { waitUntil: "load" });
    await p.screenshot({ path: path.join(store, `${name}.png`) });
    await p.close();
  }));
  const b = await ctx.newPage();
  await b.setViewportSize({ width: 1280, height: 640 });
  fs.writeFileSync(path.join(tmp, "banner.html"), banner);
  await b.goto(url(path.join(tmp, "banner.html")));
  await b.screenshot({ path: path.join(root, "docs/assets/banner.jpg"), type: "jpeg", quality: 88 });
  await ctx.close();
  fs.rmSync(tmp, { recursive: true });
  console.log(`Wrote ${jobs.length} images to store/ and docs/assets/banner.jpg`);
})().catch((e) => { console.error(e); process.exit(1); });
