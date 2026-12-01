# Prayer Times New Tab · مواعيد الصلاة

Chrome extension that replaces the new tab page with prayer times for any city in the world.

- Location detected from the device time zone, or pick any country/city, or search any city.
- Local calculation authority chosen automatically (via the Aladhan API), or choose one.
- Countdown to the next prayer, Hijri date, Standard/Hanafi Asr, 12/24h, Arabic/English.
- Backgrounds and icon generated with AI.

## Develop
Load the folder in `chrome://extensions` → Developer mode → Load unpacked.

## Package
`./build.sh` → `dist/prayer-times-newtab-<version>.zip` for the Chrome Web Store.

Prayer times: [Aladhan](https://aladhan.com). City search: [Open-Meteo](https://open-meteo.com). [Privacy policy](docs/privacy.md).
