# Project Overview

## Repository Structure

This repository contains two independent projects:

### 1. ENJAZ (المشروع الأساسي الحالي — Active)
**المسار:** `/enjaz/`
**الوصف:** منصة SaaS عربية لإدارة البيزنس وصناعة المحتوى بالذكاء الاصطناعي.
**الهدف:** مساعدة أصحاب المشاريع الصغيرة في العالم العربي على صناعة المحتوى، تجهيز العروض، كتابة الإعلانات، تنظيم خطة النشر، والرد على العملاء — بدون فريق تسويق.
**التقنيات:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma (SQLite), NextAuth.js, OpenRouter (DeepSeek), Framer Motion, Stripe
**الحالة:** V2 — features كاملة مع Build ناجح (25 صفحة، 0 أخطاء)

#### المميزات الحالية:
- تسجيل الدخول (بريد إلكتروني + Google)
- Onboarding ذكي (6 خطوات)
- Dashboard مع مؤشرات الأداء
- Content Studio (توليد المحتوى بـ 8 أنواع × 8 نبرات)
- سجل المحتوى (مقسم إلى صفحات)
- Business Profile
- Brand Voice
- CRM جهات اتصال
- المهام (TODO)
- قوالب ردود العملاء
- نظام الخطط: Free / Starter / Pro / Business
- تتبع الاستخدام الشهري
- صفحة أسعار عامة
- واجهة عربية كاملة (RTL)

### 2. Clinic Appointment Booking System
**المسار:** `/backend/` + `/frontend/` + `/whatsapp_bot/`
**الوصف:** نظام حجز مواعيد طبية متعدد العيادات مع تكامل واتساب وذكاء اصطناعي.
**الحالة:** مشروع ثانوي — غير نشط حالياً.

## القرارات المعمارية
- ENJAZ هو المشروع النشط حاليًا
- الواجهة RTL بالكامل (عربي)
- SaaS مع خطط اشتراك (Free → Business)
- AI عبر OpenRouter (DeepSeek Chat)
- الشكل العام أبيض نظيف
- الأولوية: Onboarding → Dashboard → Content Studio
