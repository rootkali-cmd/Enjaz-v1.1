# Product & Technical Decisions

## Decisions

### ENJAZ هو المشروع الحالي النشط
- التركيز على ENJAZ (منصة المحتوى والتسويق العربية)
- مشروع العيادات (Clinic Booking) مؤجل حاليًا

### واجهة عربية RTL بالكامل
- كل النصوص والتسميات بالعربية
- الاتجاه من اليمين لليسار
- التواريخ والتصاميم متوافقة مع الثقافة العربية

### منتج SaaS عربي
- يستهدف أصحاب المشاريع الصغيرة في الوطن العربي
- أسعار بالدولار ($)
- خطط: Free → Starter ($5) → Pro ($15) → Business ($49)

### AI عبر OpenRouter (DeepSeek Chat)
- النموذج: `deepseek/deepseek-chat-v3-0324`
- رخيص جدًا ($0.09/M tokens)
- No vendor lock-in (متوافق مع OpenAI SDK)

### المظهر العام أبيض نظيف
- ألوان: primary #2563eb, secondary #06b6d4, accent #10b981
- واجهة بسيطة بدون تعقيد
- Animations خفيفة (Framer Motion)

### أولوية التطوير
1. Onboarding ذكي — أولوية قصوى (لازم قبل أي حاجة)
2. Dashboard حقيقية — مركز القيادة
3. Content Studio — أهم صفحة في المنصة
4. Content Calendar — تقويم المحتوى
5. Brand Voice — هوية البراند
6. Offers Generator — مولّد العروض
7. Customer Replies — ردود العملاء
8. Mini CRM — العملاء المحتملين
9. Ads Assistant — مساعد الإعلانات
10. أفكار نمو — أفكار السوق

### قاعدة البيانات
- SQLite في التطوير
- PostgreSQL في الإنتاج
- Prisma ORM مع Migrations

### المصادقة
- NextAuth.js v4 مع JWT
- Credentials (بريد/كلمة سر) + Google OAuth
- Middleware يحمي `/dashboard/*`
