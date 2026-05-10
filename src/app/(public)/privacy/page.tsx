import { Sparkles } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            <Sparkles className="w-4 h-4" />
            سياسة الخصوصية
          </div>
          <h1 className="text-4xl font-bold mb-4">سياسة الخصوصية</h1>
        </div>
        <div className="prose prose-lg mx-auto space-y-6 text-muted-foreground">
          <p>آخر تحديث: {new Date().getFullYear()}</p>
          <p>
            نحن في ENJAZ نلتزم بحماية خصوصيتك. توضح هذه السياسة كيفية جمع واستخدام وحماية
            معلوماتك الشخصية عند استخدام منصتنا.
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-8">المعلومات التي نجمعها</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>معلومات الحساب: الاسم، البريد الإلكتروني، كلمة المرور (مشغرة)</li>
            <li>بيانات المشروع: اسم النشاط التجاري، الوصف، النوع</li>
            <li>المحتوى المُنشأ: النصوص التي يتم توليدها عبر المنصة</li>
            <li>معلومات الاستخدام: عدد مرات التوليد، الصفحات التي تزورها</li>
          </ul>
          <h2 className="text-xl font-semibold text-foreground mt-8">كيف نستخدم معلوماتك</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>تقديم خدمة توليد المحتوى التسويقي</li>
            <li>تحسين جودة المحتوى المُنشأ</li>
            <li>التواصل معك بخصوص حسابك</li>
            <li>إرسال تحديثات حول المنصة (بموافقتك)</li>
          </ul>
          <h2 className="text-xl font-semibold text-foreground mt-8">حماية بياناتك</h2>
          <p>
            نستخدم أحدث تقنيات التشفير لحماية بياناتك. كلمات المرور مشغرة باستخدام bcrypt،
            وجميع الاتصالات مشفرة عبر HTTPS.
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-8">جهات خارجية</h2>
          <p>
            لا نشارك معلوماتك مع أطراف ثالثة إلا للضرورة القصوى (مثل معالجة الدفع عبر Stripe).
            لا نبيع بياناتك أبداً.
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-8">اتصل بنا</h2>
          <p>
            لأي استفسار حول سياسة الخصوصية، تواصل معنا على: info@enjaz.ai
          </p>
        </div>
      </div>
    </div>
  );
}
