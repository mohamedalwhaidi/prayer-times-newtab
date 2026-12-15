# Chrome Web Store listing

**Name:** Prayer Times New Tab (مواعيد الصلاة)
**Category:** Well-being
**Language:** English + Arabic

## Short description (≤132 chars)
EN: Accurate prayer times for any city on every new tab, with a countdown to the next prayer and beautiful backgrounds.
AR: مواعيد الصلاة الدقيقة لأي مدينة في كل تبويب جديد، مع عدّاد للصلاة القادمة وخلفيات جميلة.

## Detailed description
> Avoid lists of names (e.g. calculation authorities) here. v1.0.0 was rejected once for "keyword spam" because of such a list.

Prayer Times New Tab replaces your new tab page with a calm dashboard that shows today's prayer times and a live countdown to the next prayer.

When you first open a new tab, it suggests your city from your device's time zone and asks you to confirm it. You can change it at any time in settings: choose a country and city from the list, or search for any city in the world.

Prayer times use the official calculation method of your country by default. If you prefer a different method, you can choose it in settings, along with the Asr calculation and a 12 or 24-hour clock.

Ten minutes before each adhan the page lets you know it is almost time, then marks the adhan itself and shows how long ago it was called. Morning and evening adhkar appear after Fajr and Asr, with a verse of the day and a short meaning at other times, each with its source. On Fridays it reminds you of Surat al-Kahf, and it marks Ramadan and other special days.

You can start a focus session that ends at the next adhan, keep one task for today, pin your own shortcuts next to your most visited sites, and hide any part of the page. The background follows the time of day by default. Notifications at prayer times are optional and off until you turn them on.

The interface is available in English and Arabic, and the page works offline with the saved times for the month. There are no ads, no tracking, and no account. Your task and shortcuts stay on your device. Prayer times are provided by the Aladhan API.

—

مواعيد الصلاة في كل تبويب جديد، مع عدّاد تنازلي للصلاة القادمة.

تقترح الإضافة مدينتك من توقيت جهازك وتطلب تأكيدها، ويمكنك تغييرها من الإعدادات أو البحث عن أي مدينة في العالم. تُستخدم طريقة الحساب المعتمدة في بلدك تلقائياً، ويمكنك تغييرها.

تنبهك الصفحة قبل الأذان بعشر دقائق، وتعرض لحظة الأذان والوقت المنقضي بعده. تظهر أذكار الصباح والمساء بعد الفجر والعصر، وآية اليوم مع معنى مختصر، مع ذكر المصدر لكل نص، وتذكير بسورة الكهف يوم الجمعة وبرمضان والأيام الفاضلة.

يمكنك بدء جلسة تركيز حتى الأذان القادم، وكتابة مهمة اليوم، وتثبيت اختصاراتك، وإخفاء أي جزء من الصفحة. الخلفية تتغير حسب الوقت، والتنبيهات اختيارية. واجهة عربية وإنجليزية، وتعمل بدون إنترنت. بدون إعلانات وبدون تتبع، ومهمتك واختصاراتك تبقى على جهازك.

## Permission justifications (Privacy practices tab)
- **storage**: save the user's chosen city and display settings; keep the user's task, pinned shortcuts and cached prayer times on the device.
- **topSites**: show the user's most visited sites on the new tab page, as Chrome's default new tab does. Can be turned off in settings.
- **favicon**: display icons for those most visited sites.
- **alarms**: schedule the optional prayer-time notifications and refresh cached times in the background.
- **notifications (optional permission)**: requested only when the user turns on prayer-time notifications in settings; removed when turned off.
- **Host permission api.aladhan.com**: fetch prayer times for the selected city.
- **Host permission geocoding-api.open-meteo.com**: city search in settings.
- **Remote code**: No, all code is packaged in the extension.
- **Single purpose**: Replace the new tab page with a prayer times dashboard.

## Data usage disclosures
- Collects: Location (Aladhan receives the suggested or selected city's coordinates and time zone to compute prayer times. Open-Meteo handles city searches and localized names). Not sold, not used for unrelated purposes, not used for creditworthiness.
- The user's task and pinned shortcuts are stored locally with chrome.storage.local and never transmitted.

## What's new in 1.1.0
EN: Live adhan moments, sourced morning/evening adhkar and a daily verse, Friday and special-day reminders, focus until the next adhan, today's task, pinned shortcuts, show/hide page parts, backgrounds that follow the day, and optional prayer notifications.
AR: لحظات الأذان، أذكار الصباح والمساء موثقة المصدر وآية اليوم، تذكير الجمعة والأيام الفاضلة، التركيز حتى الأذان القادم، مهمة اليوم، الاختصارات المثبتة، تخصيص الصفحة، خلفيات حسب الوقت، وتنبيهات اختيارية.

## Assets
- Icon 128×128: icons/icon-128.png
- Screenshots 1280×800: store/screenshot-*.png
- Small promo tile 440×280: store/promo-440x280.png
