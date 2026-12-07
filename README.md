# سَند — SANAD

نظام متابعة مكالمات ومبيعات لشركات السياحة. تطبيق ويب (PWA) ثابت بلا سيرفر: يعمل محلياً على الجهاز، ويمكنه اختيارياً المزامنة مع حسابك على Firebase.

> **English:** SANAD is a static PWA for tracking sales calls in a travel company. It runs fully on the device; Google sign-in + Firestore sync is optional. See "Quick start" at the bottom.

## الملفات

| الملف | الغرض |
|---|---|
| `index.html` | التطبيق كله |
| `sw.js` | Service Worker (العمل بدون إنترنت) |
| `security.js` | إجبار HTTPS ومنع تشغيل التطبيق داخل iframe |
| `config.js` | إعدادات Firebase (اختياري) |
| `firestore.rules` | قواعد حماية قاعدة البيانات |
| `tools/update-csp.py` | تحديث سياسة الأمان CSP بعد أي تعديل |
| `.github/workflows/pages.yml` | نشر تلقائي على GitHub Pages مع فحص أمني |
| `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png` | **ملفاتك الأصلية، أضفها بجانب `index.html`** (غير موجودة في هذه الحزمة) |

## النشر على GitHub Pages

1. أنشئ مستودعاً جديداً وارفع كل محتويات هذه الحزمة **مع** الملفات الأربعة الأصلية (manifest والأيقونات).
2. من **Settings ▸ Pages** اختر **Source: GitHub Actions**.
3. ادفع على فرع `main`؛ الـ workflow يفحص ثم ينشر. الرابط يظهر في تبويب **Actions**.

لو ناقص أي ملف من الملفات الأساسية يفشل الـ workflow برسالة واضحة بدل نشر نسخة ناقصة.

## تفعيل تسجيل الدخول بجوجل والمزامنة (اختياري)

بدون هذه الخطوات يعمل التطبيق محلياً فقط.

1. أنشئ مشروعاً في [Firebase Console](https://console.firebase.google.com) وأضف **Web app**.
2. فعّل **Authentication ▸ Google**، وأضف نطاقك (`YOUR-USER.github.io`) في **Authorized domains**.
3. أنشئ **Firestore Database** (وضع Production) وانسخ محتوى `firestore.rules` في تبويب **Rules** ثم **Publish**.
4. الصق إعدادات الـ Web app داخل `config.js` في `window.__firebase_config`.
5. قيّد مفتاح الـ API من Google Cloud Console ▸ Credentials ▸ **HTTP referrers**: `https://YOUR-USER.github.io/*`.
6. إن استخدمت نطاق دخول مختلفاً عن `*.firebaseapp.com` أضفه إلى `frame-src` في `tools/update-csp.py` ثم شغّل الأداة.

إعدادات Firebase للويب **ليست سراً** (تعرّف المشروع فقط)؛ الحماية الفعلية تأتي من قواعد Firestore وتقييد المفتاح.

## الحماية المضمّنة

- **CSP صارمة:** لا `unsafe-inline` للسكربتات (تسمح بالـ hash فقط)، والاتصال محصور في نطاقات جوجل، والصور في نطاقات محددة، ولا `eval`.
- **قواعد Firestore:** كل مستخدم يقرأ ويكتب مستنده فقط، بحقول محددة وحد أقصى للحجم، ولا حذف، وكل ما عداه مغلق.
- **قفل بالرقم السري:** PBKDF2-SHA256 بـ 600 ألف تكرار، رقم من 4 إلى 12 خانة، مهلة بعد المحاولات الخاطئة، قفل تلقائي بعد 5 دقائق خمول، وتشفير AES-GCM للتذاكر والجوازات.
- **تعقيم المدخلات:** الاسترجاع من نسخة احتياطية أو من السحابة يُعقّم الحقول ويحجب مفاتيح `__proto__` وما شابهها.
- **Service Worker:** لا يخزّن طلبات واجهات جوجل، ولا يحفظ الأرقام الموجودة في روابط `?tel=` داخل الكاش.
- **منع التضمين وفرض HTTPS** عبر `security.js`، وسياسة `no-referrer`.

حدود يجب معرفتها: بيانات المكالمات في المتصفح غير مشفّرة على القرص (الرقم السري يحمي الواجهة والمرفقات)، ومفتاح Gemini المحفوظ في الإعدادات يُخزَّن على الجهاز بدون تشفير. فعّل قفل الجهاز نفسه. التفاصيل في `SECURITY.md`.

## بعد أي تعديل على `index.html`

```bash
python3 tools/update-csp.py          # يعيد حساب الـ hash داخل meta الـ CSP
python3 tools/update-csp.py --check  # يفحص فقط (يعمل تلقائياً في CI)
```

لو نسيتها يتوقف النشر ويظهر السبب في Actions؛ ولو نشرتها يدوياً ستجد التطبيق لا يعمل بسبب الـ CSP.

## تشغيل محلي

```bash
python3 -m http.server 8000   # ثم افتح http://localhost:8000
```

## Quick start (English)

1. Create a repo, upload everything here **plus** your own `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`.
2. Settings ▸ Pages ▸ Source: **GitHub Actions**, push to `main`.
3. Optional cloud sync: Firebase project, Google sign-in, publish `firestore.rules`, fill `config.js`, restrict the API key to your domain.
4. After editing `index.html`: `python3 tools/update-csp.py`.
