# Known Bugs

## Open
- (none)

## Fixed
### Onboarding — لا يعمل عند الضغط على "ابدأ رحلتك"
- **الوصف:** المستخدم يكمل الـ onboarding لكن لا يحدث شيء عند الضغط على "ابدأ رحلتك"
- **السبب:** لم يكن هناك فحص لـ session في صفحة الـ onboarding — المستخدم ممكن يكون غير مسجل دخوله
- **الإصلاح:** إضافة فحص `status === "loading"` و `status === "unauthenticated"` وتوجيه غير المسجلين لـ `/login`
- **الملفات:** `enjaz/src/app/(auth)/onboarding/page.tsx`
- **الحالة:** ✅ تم
### Stale .next cache — "Cannot find module './1682.js'" + CSS not loading
- **الوصف:** الموقع يظهر بدون CSS (صفحة بيضاء مع روابط كـ نص)، وفيرور `Cannot find module './1682.js'` في الـ dev server
- **السبب:** ملفات Build قديمة في `.next/` — الـ webpack module IDs غير متزامنة بعد التعديلات
- **الإصلاح:** `rm -rf .next` ثم `npm run build`
- **التحقق:** CSS يحمل بنجاح (`static/css/77c7a8c2406ea8b3.css`)، Root page / ترجع 200
- **الوقاية:** دائماً شغّل `rm -rf .next` قبل التعديلات الكبيرة أو بعد أخطاء Build
- **الحالة:** ✅ تم

### CSS غير مربوط بالموقع
- **الوصف:** نفس المشكلة المذكورة أعلاه — كان السبب هو stale cache
- **الحالة:** ✅ تم (نفس الإصلاح)
### POST /api/onboarding — 500 Internal Server Error
- **المسار:** `enjaz/src/app/api/onboarding/route.ts`
- **الأسباب التي تم إصلاحها:**
  1. Auto-login بعد التسجيل كان يستخدم `fetch` مباشر لـ `/api/auth/callback/credentials` مع JSON — تم التغيير إلى `signIn()` من next-auth
  2. خطأ إملائي: "khaleezi" → "khaleeji"
  3. إضافة التحقق من `session.user.id` قبل الاستخدام
  4. تحسين الـ error logging لعرض الـ stack كاملًا
  5. إزالة import غير مستخدم (`redirect`)
- **الحالة:** ✅ تم الإصلاح في 2026-05-09

### Build Error — JSX Syntax Error في replies/page.tsx
- **المسار:** `enjaz/src/app/dashboard/replies/page.tsx:99`
- **الوصف:** `placeholder` أتت بدون علامة `="` مما سبب خطأ في بناء JSX
- **الحالة:** ✅ تم الإصلاح

### TypeScript Error — Property 'popular' does not exist on PLANS
- **المسار:** `enjaz/src/lib/constants.ts`
- **الوصف:** خطة "free" لم يكن بها حقل `popular` مما سبب خطأ TypeScript في الصفحة العامة
- **الحالة:** ✅ تم الإصلاح
