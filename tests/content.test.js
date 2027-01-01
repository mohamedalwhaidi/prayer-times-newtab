"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../content.js");
const PT = require("../core.js");

const AR = /[؀-ۿ]/;

function assertHttpsRef(ref, label) {
  assert.ok(ref && ref.ar && ref.en && ref.url, `${label}: ref needs ar, en, url`);
  const u = new URL(ref.url);
  assert.equal(u.protocol, "https:", `${label}: must use https`);
  assert.ok(!/\s/.test(ref.url), `${label}: url must not contain spaces`);
}

test("every dhikr is sourced with direct HTTPS links, bilingual and assigned to morning and/or evening", () => {
  const ids = new Set();
  for (const d of C.ADHKAR) {
    assert.ok(!ids.has(d.id), `duplicate id ${d.id}`); ids.add(d.id);
    assert.match(d.when, /^(m|e|me)$/);
    assert.ok(AR.test(d.ar) && d.en && d.noteAr && d.srcAr && d.srcEn, d.id);
    assert.ok(Number.isInteger(d.n) && d.n >= 1);
    assert.ok(Array.isArray(d.refs) && d.refs.length >= 1, `${d.id}: missing refs`);
    for (const r of d.refs) assertHttpsRef(r, d.id);
  }
  assert.ok(C.adhkarFor("morning").length >= 8);
  assert.ok(C.adhkarFor("evening").length >= 8);
});

test("audit fixes: disputed adhkar replaced and exact attributions preserved", () => {
  const byId = Object.fromEntries(C.ADHKAR.map((d) => [d.id, d]));
  assert.equal(byId.raditu, undefined, "disputed raditu must be removed");
  assert.equal(byId.hasbi, undefined, "disputed hasbi must be removed");

  // Replacements: authentic morning & evening supplications.
  assert.ok(byId.afw && byId.afw.when === "me" && byId.afw.n === 1);
  assert.equal(byId.afw.refs[0].url, "https://sunnah.com/abudawud:5074");
  assert.ok(byId.fatir && byId.fatir.when === "me" && byId.fatir.n === 1);
  assert.equal(byId.fatir.refs[0].url, "https://sunnah.com/tirmidhi:3392");

  // Exact bika-m / bika-e source: Al-Adab al-Mufrad 1199.
  for (const id of ["bika-m", "bika-e"]) {
    assert.equal(byId[id].refs.length, 1);
    assert.equal(byId[id].refs[0].ar, "الأدب المفرد للبخاري 1199");
    assert.equal(byId[id].refs[0].url, "https://sunnah.com/adab:1199");
  }

  // kalimat: 3 times evening, explicitly citing Tirmidhi 3604b.
  assert.equal(byId.kalimat.when, "e");
  assert.equal(byId.kalimat.n, 3);
  assert.ok(byId.kalimat.refs.some((r) => r.url === "https://sunnah.com/tirmidhi:3604b"));
  assert.match(byId.kalimat.srcEn, /3604b/);

  // hayy: confirmed authentic with direct HTTPS reference.
  assert.equal(byId.hayy.refs[0].url, "https://sunnah.com/hisn:88");
});

test("verses are complete, referenced with direct Quran.com links (including ranges) and have translations in the data files", () => {
  assert.equal(C.VERSES.length, 17);
  for (const v of C.VERSES) {
    assert.ok(v.s >= 1 && v.s <= 114);
    assert.match(v.a, /^\d+(-\d+)?$/);
    assert.ok(AR.test(v.ar) && v.surAr && v.surEn);
    for (const k of ["en", "noteAr", "noteEn"]) assert.equal(v[k], undefined, `${v.s}:${v.a} ${k}`);
    assert.ok(!/…|\.\.\./.test(v.ar), "verses are never truncated");
    const expectedUrl = `https://quran.com/${v.s}/${v.a}`;
    assert.equal(v.url, expectedUrl);
    assert.equal(C.verseUrl(v), expectedUrl);
    assert.equal(v.refs.length, 1);
    assertHttpsRef(v.refs[0], `${v.s}:${v.a}`);
    assert.equal(v.refs[0].url, expectedUrl);
    if (v.a.includes("-")) {
      const [a, b] = v.a.split("-").map(Number);
      assert.equal((v.ar.match(/۝/g) || []).length, b - a, `verse separators for ${v.s}:${v.a}`);
    }
  }
  const rangeVerse = C.VERSES.find((v) => v.s === 20 && v.a === "25-28");
  assert.ok(rangeVerse);
  assert.equal(rangeVerse.refs[0].url, "https://quran.com/20/25-28");

  for (const lang of ["ar", "en"]) {
    const { verses } = require(`../data/${lang}.js`).quran;
    for (const v of C.VERSES) assert.ok(verses[C.verseKey(v)], `${lang} ${C.verseKey(v)}`);
  }
});

test("every special day returned by the rules has content and accurate clickable links", () => {
  const ids = new Set();
  for (let month = 1; month <= 12; month++)
    for (let day = 1; day <= 30; day++)
      for (let wd = 0; wd < 7; wd++)
        for (const am of [true, false]) PT.specialDays({ day, month }, wd, am).forEach((x) => ids.add(x));
  for (const id of ids) {
    const s = C.SPECIAL[id];
    assert.ok(s, `missing content for ${id}`);
    assert.ok(s.titleAr && s.titleEn && s.ar && s.en);
    if (/^eid/.test(id)) {
      assert.deepEqual(s.refs, [], `${id} greeting must stay unsourced`);
      assert.equal(s.srcAr, "");
      assert.equal(s.srcEn, "");
    } else {
      assert.ok(s.srcAr && s.srcEn, `${id} must cite a source`);
      assert.ok(Array.isArray(s.refs) && s.refs.length >= 1, `${id} must have clickable refs`);
      for (const r of s.refs) assertHttpsRef(r, id);
    }
  }

  // White days exact Tirmidhi 761 text and English alignment.
  assert.equal(
    C.SPECIAL.whiteDays.ar,
    "«يَا أَبَا ذَرٍّ إِذَا صُمْتَ مِنَ الشَّهْرِ ثَلَاثَةَ أَيَّامٍ فَصُمْ ثَلَاثَ عَشْرَةَ وَأَرْبَعَ عَشْرَةَ وَخَمْسَ عَشْرَةَ»"
  );
  assert.match(C.SPECIAL.whiteDays.en, /O Abu Dharr/);
  assert.equal(C.SPECIAL.whiteDays.refs[0].url, "https://sunnah.com/tirmidhi:761");

  // Friday Surat al-Kahf: neutral invitation, no hadith attribution, direct Quran 18 link.
  assert.ok(!/[«»]/.test(C.SPECIAL.kahf.ar), "kahf reminder must not quote disputed hadith");
  assert.ok(!/الحاكم|البيهقي|الألباني|نور/i.test(C.SPECIAL.kahf.ar + C.SPECIAL.kahf.srcAr));
  assert.ok(!/Hakim|Bayhaqi|Albani|light/i.test(C.SPECIAL.kahf.en + C.SPECIAL.kahf.srcEn));
  assert.equal(C.SPECIAL.kahf.refs[0].url, "https://quran.com/18");

  // 9 Muharram (tasua) vs 10 Muharram (ashura).
  assert.ok(!/^يوم عاشوراء$/.test(C.SPECIAL.tasua.titleAr));
  assert.ok(!/^Day of Ashura$/i.test(C.SPECIAL.tasua.titleEn));
  assert.match(C.SPECIAL.tasua.titleAr, /تاسوعاء/);
  assert.match(C.SPECIAL.tasua.titleEn, /Tasu'a/);
  assert.equal(C.SPECIAL.tasua.refs[0].url, "https://sunnah.com/muslim:1134b");
  assert.equal(C.SPECIAL.ashura.titleAr, "يوم عاشوراء");
  assert.equal(C.SPECIAL.ashura.titleEn, "Day of Ashura");
  assert.equal(C.SPECIAL.ashura.refs[0].url, "https://sunnah.com/muslim:1162");

  // The second narration includes the remembrance of Allah.
  assert.deepEqual(C.SPECIAL.tashreeq.refs.map(r => r.url), [
    "https://sunnah.com/muslim:1141a", "https://sunnah.com/muslim:1141b",
  ]);

  // Dhul-Hijjah confirmed citation.
  assert.equal(C.SPECIAL.dhulhijjah.refs[0].url, "https://sunnah.com/bukhari:969");
});
