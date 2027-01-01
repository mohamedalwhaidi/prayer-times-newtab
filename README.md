<p align="center">
  <img src="docs/assets/banner.jpg" alt="Prayer Times New Tab" width="100%">
</p>

<p align="center">
  <b>Accurate prayer times for any city in the world, right on your new tab.</b><br>
  A calm, beautiful Chrome new tab page with a live countdown to the next prayer.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-0b3b3f?logo=googlechrome&logoColor=f0c36a" alt="Manifest V3">
  <img src="https://img.shields.io/badge/languages-العربية%20%7C%20English%20%7C%20Français%20%7C%20Türkçe%20%7C%20Indonesia%20%7C%20اردو-0b3b3f" alt="العربية | English | Français | Türkçe | Indonesia | اردو">
  <img src="https://img.shields.io/badge/tracking-none-0b3b3f" alt="No tracking">
  <img src="https://img.shields.io/badge/dependencies-zero-0b3b3f" alt="Zero dependencies">
</p>

<p align="center">
  <a href="https://mohamedalwhaidi.github.io/prayer-times-newtab/">Website</a> ·
  <a href="https://chromewebstore.google.com/detail/mbkeanhggbcbfgdbcilcicjfhjcijlcf"><b>Chrome Web Store</b></a> ·
  <a href="#-features">Features</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-privacy">Privacy</a> ·
  <a href="#-faq">FAQ</a> ·
  <a href="#-development">Development</a> ·
  <a href="README.ar.md">العربية</a>
</p>

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="store/screenshot-1-ar.png" alt="Arabic interface"></td>
    <td width="50%"><img src="store/screenshot-1-en.png" alt="English interface"></td>
  </tr>
  <tr>
    <td align="center"><sub>Arabic interface, Riyadh</sub></td>
    <td align="center"><sub>English interface, London</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="store/screenshot-4-en.png" alt="Search any city"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Search any city in the world</sub></td>
  </tr>
</table>

## ✨ Features

| | |
|---|---|
| 🌍 **Every country and city** | Detected automatically from your device's time zone. Pick any country, or search any city in the world. |
| 🕌 **The right calculation method** | Uses your country's official authority automatically, or choose one of 23 methods yourself. |
| ⏳ **Live adhan moments** | A countdown to the next prayer, a gentle "almost time" note 10 minutes before, "it's time" at the adhan, then the time since the adhan for 20 minutes. After Isha it counts down to tomorrow's Fajr. |
| 📿 **Adhkar, verse and hadith of the day** | Morning and evening adhkar after Fajr and Asr, a verse of the day with an official translation (Al-Tafsir Al-Muyassar in Arabic), a hadith of the day with its grade and attribution, Surat al-Kahf on Friday, and reminders for Ramadan, Arafah, Eid and other special days. Every text shows its source. All stored in the extension, nothing is downloaded. |
| 🎯 **Focus until the next adhan** | One tap starts a focus session that ends automatically at the next adhan. It hides distractions and stays in sync across tabs. |
| ✅ **Today's task** | One task for today, editable and completable, saved only on your device. |
| 🔔 **Optional notifications** | Turn on a notification at each prayer time, even with no tab open. Off by default; Chrome asks for permission only when you turn it on. |
| 🌙 **Hijri and Gregorian dates** | Both shown under the clock, in your language. |
| ⚙️ **Your preferences** | Standard or Hanafi Asr, 12 or 24-hour clock, and six languages: العربية, English, Français, Türkçe, Indonesia, اردو. |
| 🖼️ **Backgrounds that follow the day** | By default the photo follows your prayer schedule (dawn, day, sunset, night) with a smooth crossfade and daily variation. Or pick random, a favourite, or none. |
| 🔎 **Keeps what you use** | A search box that uses your browser's default search engine, your own pinned shortcuts (add, edit, reorder) and your most visited sites. Show or hide each part of the page. |
| 📴 **Works offline** | Shows the last saved times when there's no connection. |
| 🔒 **Private** | No ads, no analytics, no account. Settings sync through your own Chrome profile. |

## 📦 Install

**[⬇️ Install from the Chrome Web Store](https://chromewebstore.google.com/detail/mbkeanhggbcbfgdbcilcicjfhjcijlcf)**

**Install manually:**

1. [Download this repository as a ZIP](https://github.com/mohamedalwhaidi/prayer-times-newtab/archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the unzipped folder.
4. Open a new tab. If Chrome asks whether to keep the change, choose **Keep it**.

Works in Chrome, Edge, Brave, Arc, and other Chromium-based browsers.

## 🧭 How it works

**Location.** On first run, the extension reads your device's time zone (for example `Africa/Cairo`), matches it to a city using the IANA time zone database, and asks you to confirm it ("Cairo, Egypt? Confirm · Change"). If your time zone has no match, it asks you to choose your city. GPS is never used. You can change it anytime from ⚙️ Settings.

**Prayer times.** Times are calculated by the [Aladhan API](https://aladhan.com) from the city's coordinates. A whole month is fetched at once and cached on your device, so the page keeps working offline. When offline for longer, the nearest saved day is shown as an approximation and retries are spaced out. If you leave the method on **Auto**, the local authority is used:

| Country | Method |
|---|---|
| 🇪🇬 Egypt | Egyptian General Authority of Survey |
| 🇸🇦 Saudi Arabia | Umm Al-Qura, Makkah |
| 🇦🇪 UAE | Dubai |
| 🇹🇷 Türkiye | Diyanet İşleri Başkanlığı |
| 🇲🇾 Malaysia | JAKIM |
| 🇮🇩 Indonesia | KEMENAG |
| 🇬🇧 🇪🇺 Europe and most others | Muslim World League |
| 🇺🇸 🇨🇦 North America | ISNA |

…and more, including Kuwait, Qatar, Jordan, Morocco, Algeria, Tunisia, Singapore, Russia, France and Portugal.

**City search.** City names and coordinates come from the [Open-Meteo Geocoding API](https://open-meteo.com).

## 🔒 Privacy

- The developer does not receive or sell your data.
- Your task, pinned shortcuts and focus session are stored only on this device (`chrome.storage.local`). They are never synced or sent anywhere.
- Aladhan receives the suggested or selected city's coordinates, time zone and calculation settings. Open-Meteo handles city searches and localized city names. GPS is never used.
- Read the full [Privacy Policy](https://mohamedalwhaidi.github.io/prayer-times-newtab/privacy.html).

**Permissions**

| Permission | Why |
|---|---|
| `storage` | Save your city and settings, and keep your task, shortcuts and cached times on your device |
| `topSites` | Show your most visited sites (can be turned off) |
| `favicon` | Show icons for those sites |
| `alarms` | Schedule prayer-time notifications and refresh times in the background |
| `search` | Send the search box to your browser's default search engine |
| `notifications` *(optional)* | Only requested if you turn on notifications; removed when you turn them off |
| `api.aladhan.com` | Fetch prayer times |
| `geocoding-api.open-meteo.com` | City search |

## ❓ FAQ

**Does it use GPS or tracking?**
No. The city is suggested from your device time zone, and you confirm it. GPS, ads, analytics, and accounts are not used. Aladhan receives the city's coordinates, time zone, and calculation settings. Your task, shortcuts, and focus session stay on the device.

**Does it work offline?**
Yes. The current month of prayer times is saved on your device. Adhkar, verses and hadiths are stored in the extension.

**How are the times calculated?**
By the Aladhan API from the city coordinates. Auto uses the calculation method commonly used in your country. You can choose another method, the Asr calculation, and a 12 or 24-hour clock.

**Is it free and open source?**
Yes. It is free, with no ads and no account. The source is on GitHub.

**Which browsers work?**
Chrome, Edge, Brave, Arc, Opera, Vivaldi, and other Chromium browsers.

**Are notifications on by default?**
No. They stay off until you turn them on. Chrome asks for permission only then.

## 📚 Content sources

- **Quran translations:** [QuranEnc.com](https://quranenc.com), with the translation name and version shown beside each verse.
- **Al-Tafsir Al-Muyassar:** King Fahd Complex for the Printing of the Holy Quran.
- **Hadiths:** [HadeethEnc.com](https://hadeethenc.com), shown with grade and attribution.

The texts are shown exactly as published, used with the written permission of the IslamHouse.com team (Islamic Content Service Association in Languages). Report any error in a text to the source.

Adhkar and their meaning translations are the project's own, with hadith references.

## 🛠 Development

No build tools or runtime dependencies. It's plain HTML, CSS, and JavaScript.

```
prayer-times-newtab/
├── manifest.json      # Extension manifest (MV3)
├── newtab.html        # New tab page
├── app.js             # Page UI: location, countdown, task, focus, shortcuts, settings
├── core.js            # Shared pure logic (time zones, phases, cache, backgrounds, alarms)
├── content.js         # Sourced adhkar, daily verses and special-day reminders (offline)
├── background.js      # Service worker: optional adhan notifications via alarms
├── style.css          # Styles (RTL-aware)
├── locations.js       # Countries → cities → coordinates → time zones
├── _locales/          # Store name and description (en, ar, tr, id, fr, ur, ms)
├── icons/             # Extension icons
├── img/bg/            # Backgrounds
├── store/             # Web Store listing, screenshots, promo tile
├── tests/             # Node tests (no dependencies) and an optional browser smoke test
└── docs/              # GitHub Pages site and privacy policy
```

- **Run locally:** load the folder unpacked (see [Install](#-install)), then reload the extension after each change.
- **Test:** `npm test` (Node 18+, uses the built-in test runner, no install needed). Optional browser check: `PLAYWRIGHT=/path/to/node_modules/playwright node tests/ui-smoke.cjs`.
- **Package for the Web Store:** run `./build.sh` to create `dist/prayer-times-newtab-<version>.zip`. Bump `version` in `manifest.json` first.
- **Update texts:** Before each release run `node scripts/fetch-content.mjs` to take the latest published versions (`--check` only reports differences).

Issues and pull requests are welcome.

## 🙏 Credits

- Prayer times: [Aladhan](https://aladhan.com)
- Adhkar and reminders: Sahih al-Bukhari, Sahih Muslim and the Sunan, cited on each item
- City search: [Open-Meteo](https://open-meteo.com)
- Time zone data: [IANA tz database](https://www.iana.org/time-zones)
- Backgrounds and icon: generated with AI
