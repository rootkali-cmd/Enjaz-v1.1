# PROJECT MAP — ENJAZ

## [TECH_STACK]

| الطبقة | التقنية | الإصدار |
|---|---|---|
| Framework | Next.js (App Router) | 14.2.35 |
| UI Library | React | 18.3.1 |
| Language | TypeScript | ~5.x |
| Styling | Tailwind CSS | 3.4.17 |
| Testing | Vitest | 1.6.0 |
| Database Access | Supabase REST API | HTTPS |
| Schema / Types | Prisma | 5.22.0 |
| Database | Supabase Postgres | - |
| Auth | NextAuth.js | 4.24.14 |
| AI Provider | OpenRouter | REST API |
| AI Model | DeepSeek Chat v3-0324 | $0.09/M tokens |
| Payments | PayPal + Stripe + Manual Review | - |
| Forms | React Hook Form | 7.75.0 |
| Icons | Lucide React | 1.14.0 |
| Animation | Framer Motion | 12.38.0 |
| Validation | Zod | 4.4.3 |

## [SYSTEM_FLOW]

```
المستخدم (زائر) → الصفحة الرئيسية (تسويق)
                       ↓
               تسجيل / تسجيل دخول
                       ↓
          ┌──────────────────────────────┐
          │       منصة إدارة متكاملة        │
          ├──────────────────────────────┤
          │ • لوحة التحكم                 │
          │ • استوديو المحتوى             │
          │ • تقويم المحتوى               │
          │ • الحملات والعروض             │
          │ • العملاء والردود             │
          │ • هوية البراند                │
          └──────────────────────────────┘
```

### صفحات الموقع

| المسار | الصفحة | النوع |
|---|---|---|
| `/` | الهبوط (الرئيسية) | عام |
| `/login` | تسجيل الدخول | مصادقة |
| `/register` | إنشاء حساب | مصادقة |
| `/dashboard` | لوحة التحكم (KPIs) | محمي |
| `/dashboard/create` | إنشاء محتوى | محمي |
| `/dashboard/history` | سجل المحتوى | محمي |
| `/dashboard/contacts` | جهات الاتصال (CRM) | محمي |
| `/dashboard/tasks` | المهام (TODO) | محمي |
| `/dashboard/business` | بيانات المشروع | محمي |
| `/dashboard/inbox` | صندوق رسائل العملاء | محمي |
| `/pricing` | الأسعار | عام |
| `/about` | من نحن | عام |
| `/contact` | تواصل معنا | عام |
| `/privacy` | سياسة الخصوصية | عام |
| `/terms` | شروط الاستخدام | عام |
| `/onboarding` | تهيئة المشروع والقيمة الأولى | محمي |

### واجهات API

| المسار | الوظيفة |
|---|---|
| `POST /api/auth/register` | تسجيل مستخدم جديد |
| `GET/POST /api/auth/[...nextauth]` | NextAuth (مصادقة) |
| `POST /api/generate` | توليد محتوى (OpenRouter/DeepSeek) |
| `GET/POST/PATCH/DELETE /api/contacts` | CRUD جهات الاتصال |
| `GET/POST/PATCH/DELETE /api/tasks` | CRUD المهام |
| `GET/POST /api/business` | إدارة بيانات المشروع |
| `POST /api/contact` | إرسال رسالة تواصل |
| `POST /api/demo-content` | توليد Demo قبل التسجيل |
| `POST /api/paypal/create-order` | إنشاء Order على PayPal |
| `POST /api/paypal/capture` | تأكيد الدفع بعد الرجوع من PayPal |
| `POST /api/paypal/webhook` | استقبال أحداث PayPal وتعليق الاشتراك |
| `POST /api/stripe/webhook` | استقبال أحداث الدفع |
| `GET/POST /api/whatsapp/webhook` | ربط واتساب Cloud API + Inbox + AI automation |

## [ARCHITECTURE]

### هيكل المجلدات

```
enjaz/
├── prisma/
│   └── schema.prisma          ← Supabase/Postgres + payment/inbox/automation models
├── src/
│   ├── app/
│   │   ├── (public)/          ← صفحات التسويق + pricing + demo CTA
│   │   ├── (auth)/            ← login/register/onboarding
│   │   ├── dashboard/         ← الوحدات الست + inbox + billing
│   │   └── api/               ← auth/generate/demo/payments/whatsapp
│   ├── components/
│   │   ├── ui/                ← button, input, card, select, textarea, badge, animations
│   │   ├── landing/           ← (جاهز للهيكلة) hero, features, cta
│   │   └── dashboard/         ← (جاهز للهيكلة) sidebar, topbar, stats-card
│   ├── features/
│   │   └── auth/              ← NextAuth config + providers
│   ├── lib/
│   │   ├── prisma.ts          ← Prisma-compatible shim فوق Supabase REST
│   │   ├── supabase-rest.ts   ← Shared HTTP client for Supabase Data API
│   │   ├── ai.ts              ← OpenRouter client (DeepSeek model)
│   │   ├── ai-prompts.ts      ← Prompt layer for precise human-like outputs
│   │   ├── app-structure.ts   ← Module map + public demo options
│   │   ├── onboarding-seeds.ts ← Initial content/replies/brand seeds
│   │   ├── api-errors.ts      ← User-friendly API error copy
│   │   ├── customer-data.ts   ← AES-GCM encryption/decryption for customer data
│   │   ├── paypal.ts          ← PayPal REST + webhook verification helpers
│   │   ├── subscription-core.ts    ← Shared subscription event logic
│   │   ├── subscription-service.ts ← Shared activate/suspend service
│   │   ├── logger.ts          ← Async logging
│   │   ├── utils.ts           ← cn(), formatDate()
│   │   └── constants.ts       ← Business types, content types, tones, plans
│   ├── types/                 ← TypeScript declarations
│   └── middleware.ts          ← Route protection
├── tailwind.config.js
├── postcss.config.mjs
├── next.config.mjs
└── .env
```

### نماذج قاعدة البيانات (Prisma)

```
User → Business (1:N)
User → Generation (1:N)
User → Subscription (1:1)
User → Usage (1:N)
User → Contact (1:N)
User → Task (1:N)
User → BusinessInboxItem (1:N)
User → WhatsAppAutomation (1:1)
Business → Contact (1:N)
Business → Task (1:N)
Business → BusinessInboxItem (1:N)
```

### طبقة البيانات

- وقت التشغيل لا يستخدم `DATABASE_URL` أو `DIRECT_URL`
- الوصول للبيانات يتم عبر `SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY`
- `src/lib/prisma.ts` يحافظ على نفس شكل الاستدعاءات الحالية (`findUnique`, `findMany`, `upsert`, `$transaction`) لكن ينفذها عبر Supabase REST API
- `PrismaAdapter` أزيل من NextAuth؛ المصادقة أصبحت JWT + lookup عبر طبقة البيانات نفسها

### Animations

- `PageTransition` — fade+slide wrapper لكل صفحة
- `Reveal` — scroll-triggered fade-in
- `StaggerContainer` + `StaggerItem` — تدريج متسلسل
- `ScaleOnHover` — تكبير عند hover
- CSS: fade-in, slide-in, scale-in, float, pulse-glow, shimmer

### الوحدات الرئيسية

- `لوحة التحكم` — KPIs + محتوى اليوم + خطة الأسبوع + اقتراحات النمو
- `استوديو المحتوى` — إنشاء المحتوى + التحسين + التقصير + التحويل إلى ريلز/إعلان
- `تقويم المحتوى` — خطة نشر وأفكار قابلة للتنفيذ
- `الحملات والعروض` — مساعد الإعلانات + العروض + الحملات
- `العملاء والردود` — القوالب + CRM + Inbox + واتساب
- `هوية البراند` — النبرة واللهجة والكلمات وCTA

## [ORPHANS & PENDING]

### ✅ مكتمل (إصدار 2 — الإدارة المتكاملة)
- [x] تهيئة المشروع وتركيب التبعيات
- [x] UI components (Button, Input, Card, Select, Textarea, Badge, Animations)
- [x] NextAuth (Credentials + Google)
- [x] صفحات المصادقة (login + register)
- [x] Landing page مع أنيميشن متقدمة
- [x] صفحات: الأسعار، من نحن، تواصل معنا، الخصوصية، الشروط
- [x] Dashboard layout (6 روابط في الشريط الجانبي)
- [x] Dashboard الرئيسية (4 KPIs + آخر التوليدات + إجراءات سريعة)
- [x] توليد المحتوى (8 أنواع × 8 نبرات × 5 إجراءات)
- [x] سجل المحتوى مع pagination
- [x] **جهات الاتصال (CRM)** — إضافة/حذف مع الحالة والمصدر
- [x] **المهام (TODO)** — إضافة/حذف/تغيير حالة مع الأولوية والتاريخ
- [x] بيانات المشروع (CRUD)
- [x] **OpenRouter AI** — موديل deepseek-chat-v3-0324 (رخيص جداً)
- [x] API: توليد المحتوى، contacts، tasks، business، contact
- [x] **أنيميشن** — PageTransition, Reveal, Stagger, ScaleOnHover, CSS keyframes
- [x] Middleware حماية المسارات
- [x] Build ناجح (25 صفحة، 0 أخطاء) ✅
- [x] طبقة تشفير لبيانات العملاء الحساسة
- [x] تحسين prompts للذكاء الاصطناعي لتقليل العمومية وزيادة الدقة
- [x] PayPal order + capture + webhook foundation
- [x] خدمة موحدة لتفعيل/تعليق الاشتراكات من Stripe / PayPal / Manual
- [x] Inbox لرسائل واتساب داخل لوحة التحكم
- [x] إعدادات أتمتة واتساب داخل صفحة البراند
- [x] اختبارات آلية أساسية (security + subscription + AI prompts)
- [x] إعادة تقديم المنصة كوحدات رئيسية بدل أدوات متناثرة
- [x] Demo عام قبل التسجيل لتوليد مثال حقيقي
- [x] Onboarding يولد Brand Voice + محتوى أولي + ردود أولية
- [x] صفحة تسجيل دخول مقسومة مع سياق وميزات واضحة
- [x] صفحة تسعير تربط كل خطة بالقيمة العملية و"مناسبة لمن"
- [x] رسائل أخطاء أوضح في onboarding بدل 500 غامض
- [x] نقل وقت التشغيل من اتصال Postgres مباشر إلى Supabase REST API لتفادي متطلبات IPv4/DB pooler
- [x] إزالة الاعتماد على PrismaAdapter في NextAuth مع الإبقاء على نفس تجربة الدخول
- [x] اختبارات لطبقة Supabase REST helpers

### ⏳ باقٍ (خارج النطاق الحالي)
- [ ] إذا احتجنا migrations مستقبلية عبر Prisma CLI فسنحتاج `DATABASE_URL/DIRECT_URL` لهذه الخطوة فقط، وليس وقت التشغيل
- [ ] تعبئة مفاتيح PayPal/WhatsApp/Supabase الفعلية في البيئة
- [ ] ربط Meta WhatsApp Business app فعلياً وإعداد webhook verification في الداشبورد
- [ ] Stripe Checkout — استبداله أو الإبقاء عليه حسب القرار التجاري النهائي
- [ ] تحسين اختبارات الواجهات وAPI beyond core logic
- [ ] توحيد الـ sidebar نفسه بالكامل إلى الوحدات الست إذا قررنا تقليل عدد الصفحات الظاهرة
- [ ] SEO متقدم (sitemap, Open Graph)
- [ ] تكامل نشر مباشر لوسائل التواصل
- [ ] PWA / تطبيق موبايل
