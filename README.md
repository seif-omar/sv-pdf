# SV PDF

An offline PDF reader for Android and Windows, built around reading and studying.

SV PDF opens PDFs from your own device and keeps them there: reading position, highlights, notes and bookmarks. It works with no connection and with no account. There is no advertising in it and no third-party tracking. It is a small project, built and maintained by one developer.

## What it does

- Reads PDFs offline, from files already on your device.
- Remembers where you stopped in each document.
- **SV Focus** dims the page and lights only the part you are reading: a movable spotlight, a reading bar, or a reading window.
- Highlight, write, draw and add notes on the page. The original PDF is left untouched.
- Search inside a file, with bookmarks and notes.
- Read aloud using the voices already on your device, offline.
- Themes for day, night and warm light, with an Arabic interface and right-to-left layout alongside English.
- AI, only if you want it: translate, summarise, or ask questions about the open file. It runs on your own Google Gemini API key, which stays on your device.

On Windows there are also tabs, pen and shape tools, flashcards made from your highlights, DOCX and PPTX conversion, and saving a new copy of a file with your marks.

## Installing

Both apps are installed directly, not through Google Play or the Microsoft Store.

- **Android 8.0 or later:** install the app file on the device.
- **Windows:** unzip the folder and run the installer once. It needs a connection the first time to fetch the runtime; after that the app works offline.

The builds are signed with a test key, so Android may show a Play Protect warning, and Windows SmartScreen may ask you to confirm before running the installer. Both are expected with an app installed directly rather than through a store.

## Accounts and sync

An account is optional, and it exists for one reason: keeping your reading together across devices. Sign in with an email address and a confirmation link, or with your Google account, and your reading positions, notes and annotations follow you between your phone and your computer. Without an account, nothing leaves the device.

What is stored, and what is never stored, is set out in the privacy policy.

## How it is built

- **Android:** Kotlin and Jetpack Compose, with Room for local storage, DataStore for settings, and Hilt for dependency injection.
- **Windows:** Electron.
- **Accounts and sync:** Supabase, using its Postgres database and auth, and only when you sign in.

## Links

- Site: https://seif-omar.github.io/sv-pdf/
- Privacy policy: https://seif-omar.github.io/sv-pdf/privacy.html

This repository holds the SV PDF website, the home page and the privacy policy, and nothing else. The apps' source code is not published here yet.

## Contact

seifomar1152007@gmail.com

## بالعربية

SV PDF قارئ ملفات PDF لأندرويد وويندوز، صُنع للقراءة والمذاكرة. يفتح ملفاتك من جهازك ولا يرفعها، ويتذكّر آخر صفحة وقفت عندها، ويحفظ تظليلاتك وملاحظاتك وعلاماتك المرجعية. وفيه ميزة SV Focus التي تُعتِم الصفحة وتُضيء الجزء الذي تقرأه وحده، والقراءة بصوت عالٍ بأصوات جهازك، وسمات نهاري وليلي وإضاءة دافئة، بواجهة عربية كاملة من اليمين إلى اليسار. ويعمل بدون إنترنت، وبدون إعلانات ولا تتبّع.

الحساب اختياري، ولا يوجد إلا لمزامنة قراءتك بين أجهزتك؛ وبدونه لا يخرج عن جهازك شيء. والتطبيق يُثبَّت مباشرة، لا من Google Play ولا من متجر Microsoft.

الموقع: https://seif-omar.github.io/sv-pdf/ — سياسة الخصوصية: https://seif-omar.github.io/sv-pdf/privacy.html — للتواصل: seifomar1152007@gmail.com
