# Privacy Policy — Prayer Times New Tab

_Last updated: January 1, 2027_

The developer does not receive or sell your data. The extension uses browser storage and the services listed below.

**What the browser stores**
- Your settings (country, city, calculation method, language, background, which parts of the page are shown, and whether notifications are on) are saved with Chrome's `storage.sync`, so they follow your own Chrome profile. They are never sent to us.
- Your task for today, your pinned shortcuts and your focus session are saved with Chrome's `storage.local`. They stay on this device only: they are not synced and never leave your browser.
- Prayer times for the current month are cached in `storage.local` so the page and notifications work offline.
- The "most visited sites" row is read with Chrome's `topSites` API and only shown on your screen. It never leaves your browser.
- Adhkar, verses and reminders are built into the extension. Nothing is downloaded to show them.

**Notifications (optional)**
- Off by default. If you turn them on, Chrome asks for the `notifications` permission. The extension then uses `alarms` to show a notification at each prayer time, even when no tab is open. Turning them off removes the permission and the scheduled alarms.

**What is sent to third parties**
- To calculate prayer times, the extension sends the current city's coordinates, time zone and calculation settings to Aladhan (https://aladhan.com). Initially it uses a city suggested from the device time zone, even before you confirm it. It never uses GPS.
- Open-Meteo (https://open-meteo.com) receives city search text and the language of the interface. In languages other than English, the extension also looks up the current city by name to display its name in that language.
- Submitting a search sends the query to the default search engine set in your browser. Opening a shortcut or source link takes you to the linked website. The extension does not fetch religious texts from those websites in the background.
- By default ("Daily online" background mode), the extension fetches public-domain and Creative Commons Featured Pictures from Wikimedia Commons (https://commons.wikimedia.org) and caches the photo list locally in `storage.local`. You can switch to built-in offline wallpapers anytime in Settings.

No analytics, no tracking, no ads, and no account.

**سياسة الخصوصية (ملخص)**
لا يتلقّى المطوّر بياناتك ولا يبيعها. الإعدادات تُحفظ في حساب Chrome الخاص بك، ومهمة اليوم والاختصارات وجلسة التركيز تبقى على جهازك فقط. التنبيهات اختيارية ولا يُطلب إذنها إلا عند تفعيلها. تُرسل إحداثيات المدينة ومنطقتها الزمنية وإعدادات الحساب إلى Aladhan، بما فيها المدينة المقترحة قبل تأكيدها. يتلقّى Open-Meteo نص البحث عن المدينة ولغة الواجهة، واسم المدينة لعرضه بلغة الواجهة. افتراضياً (وضع الخلفيات المتجددة يومياً) يتم جلب صور مميزة من Wikimedia Commons وتخزين قائمتها محلياً، ويمكنك التبديل للخلفيات المحلية من الإعدادات في أي وقت. عند إرسال بحث يصل نصه إلى محرك البحث الافتراضي في متصفحك، وعند فتح اختصار أو مصدر تنتقل إلى الموقع المرتبط. لا يُستخدم GPS ولا توجد إعلانات أو تتبع.

**Contact**: open an issue at https://github.com/mohamedalwhaidi/prayer-times-newtab/issues
