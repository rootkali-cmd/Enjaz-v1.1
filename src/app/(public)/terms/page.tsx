import { Sparkles } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-4">
            <Sparkles className="w-4 h-4" />
            شروط الاستخدام
          </div>
          <h1 className="text-4xl font-bold mb-4">شروط الاستخدام</h1>
        </div>
        <div className="prose prose-lg mx-auto space-y-6 text-muted-foreground">
          <p>آخر تحديث: {new Date().getFullYear()}</p>
          <p>
            باستخدامك لمنصة ENJAZ، فإنك توافق على هذه الشروط. يرجى قراءتها بعناية.
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-8">الحساب</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>يجب أن تكون عمرك 18 سنة أو أكثر لاستخدام المنصة</li>
            <li>أنت مسؤول عن الحفاظ على سرية حسابك</li>
            <li>يُمنع إنشاء أكثر من حساب للشخص الواحد في الخطة المجانية</li>
          </ul>
          <h2 className="text-xl font-semibold text-foreground mt-8">الاستخدام المقبول</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>يُمنع استخدام المنصة لتوليد محتوى غير قانوني أو مضلل</li>
            <li>المحتوى المُنشأ عبر المنصة ملك لك ويمكنك استخدامه بحرية</li>
            <li>لا نتحمل مسؤولية دقة المحتوى المُنشأ بالكامل - راجعه قبل النشر</li>
          </ul>
          <h2 className="text-xl font-semibold text-foreground mt-8">الدفع والفوترة</h2>
          <ul className="list-disc pr-6 space-y-2">
            <li>الخطط المدفوعة تتجدد تلقائياً كل شهر</li>
            <li>يمكنك إلغاء اشتراكك في أي وقت</li>
            <li>لا نقدم استرداداً للرسوم المدفوعة جزئياً</li>
          </ul>
          <h2 className="text-xl font-semibold text-foreground mt-8">حدود المسؤولية</h2>
          <p>
            نقدم المنصة &ldquo;كما هي&rdquo; دون أي ضمانات. لا نتحمل مسؤولية أي أضرار مباشرة أو غير مباشرة
            ناتجة عن استخدام المنصة.
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-8">تغيير الشروط</h2>
          <p>
            قد نقوم بتحديث هذه الشروط من وقت لآخر. سنخطرك بالتغييرات الجوهرية عبر البريد الإلكتروني.
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-8">اتصل بنا</h2>
          <p>
            لأي استفسار حول الشروط، تواصل معنا على: info@enjaz.ai
          </p>
        </div>
      </div>
    </div>
  );
}
