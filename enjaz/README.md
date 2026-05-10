# ENJAZ

منصة Next.js لإدارة التسويق والمحتوى، مع لوحة تحكم، توليد محتوى، CRM بسيط، مدفوعات، ودمج AI.

## التشغيل المحلي

```bash
npm install
cp .env.example .env.local
npm run dev
```

افتح `http://localhost:3000`.

## متغيرات البيئة الأساسية

وقت التشغيل الحالي يعتمد على Supabase Data API وليس اتصال Postgres مباشر:

```env
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
NEXTAUTH_SECRET="super-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
CUSTOMER_DATA_ENCRYPTION_KEY="replace-with-32-plus-char-secret"
OPENROUTER_API_KEY="sk-or-your-openrouter-key"
```

المتغيرات الإضافية الخاصة بـ PayPal وWhatsApp وStripe وGoogle موجودة في [`.env.example`](./.env.example).

## أوامر مهمة

```bash
npm run dev
npm run build
npm test
```

## ملاحظات

- طبقة البيانات في `src/lib/prisma.ts` هي shim متوافق مع أسلوب Prisma لكنه يعمل عبر Supabase REST API.
- `prisma/schema.prisma` موجود للـ schema والأنواع، وليس لاتصال runtime المباشر بقاعدة البيانات.
- خريطة المشروع الحالية موثقة في `PROJECT_MAP.md`.
