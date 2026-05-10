"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Sparkles, Copy, RefreshCw, AlertTriangle } from "lucide-react";

const BUDGET_RANGES = [
  { value: "low", label: "أقل من $500" },
  { value: "medium", label: "$500 - $2000" },
  { value: "high", label: "$2000 - $5000" },
  { value: "enterprise", label: "أكثر من $5000" },
] as const;

const INDUSTRIES = [
  { value: "restaurant", label: "مطعم" },
  { value: "cafe", label: "كافيه" },
  { value: "clinic", label: "عيادة" },
  { value: "store", label: "متجر" },
  { value: "services", label: "خدمات" },
  { value: "other", label: "آخر" },
] as const;

type AdResult = {
  hooks: string[];
  primaryText: string;
  headline: string;
  description: string;
  cta: string;
  mediaIdeas: string[];
  suggestedAudience: string;
  budgetTip: string;
};

export default function AdsPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AdResult | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const product = form.get("product") as string;
    const industry = form.get("industry") as string;
    const audience = form.get("audience") as string;
    const budget = form.get("budget") as string;

    await new Promise(r => setTimeout(r, 1000));

    setResult({
      hooks: [
        `🔥 هل تعلم أن ${product} يمكن أن يغير طريقة حياتك؟`,
        `⚠️ لا تشتري ${product} قبل أن تقرأ هذا!`,
        `💰 خصم حصري: ${product} بسعر لا يُقارن!`,
        `👀 ٩ من أصل ١٠ عملاء يفضلون ${product} — هل جربته؟`,
        `🎯 استهدف النجاح مع ${product} اليوم`,
      ],
      primaryText: `اكتشف ${product} — الحل الأمثل ${industry === "restaurant" ? "لعشاق الطعام" : industry === "clinic" ? "لصحتك وجمالك" : industry === "store" ? "لتسوقك المثالي" : "لاحتياجاتك"}. جربه الآن واستفد من العرض الحصري!`,
      headline: `${product} — الجودة التي تستحقها`,
      description: `${product} هو الخيار المثالي ${audience || "لكل من يبحث عن التميز"}. تم تصميمه بأعلى معايير الجودة لتجربة لا تُنسى. اطلب الآن واستفد من التوصيل المجاني!`,
      cta: "اطلب الآن | احجز موعدك | تسوق اليوم",
      mediaIdeas: [
        `صورة عالية الجودة للمنتج مع خلفية بسيطة`,
        `فيديو قصير (15-30 ثانية) يشرح فوائد ${product}`,
        `صورة قبل/بعد لنتائج استخدام ${product}`,
        "تصميم إنفوجرافيك يقارن المميزات",
        "فيديو شهادة عميل سعيد",
      ],
      suggestedAudience: audience
        ? `${audience} + مهتمون بمنتجات مشابهة + فئة عمرية 25-55 سنة`
        : `مهتمون بـ ${product || "هذا المجال"} + فئة عمرية 25-55 سنة`,
      budgetTip: budget === "low"
        ? "ركّز على استهداف ضيق جداً بعمر 3-5 أيام لتحقيق أفضل عائد"
        : budget === "medium"
        ? "قسّم الميزانية على 3 حملات مختلفة واختبر الأداء"
        : budget === "high"
        ? "استخدم إعلانات ديناميكية مع A/B testing مستمر"
        : "فريق إعلانات متخصص مع ميزانية مرنة للتوسع",
    });
    setLoading(false);
  }

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">مساعد الإعلانات</h1>
        <p className="text-muted-foreground mt-1">أنشئ إعلانات احترافية لفيسبوك وإنستجرام</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>بيانات الإعلان</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input id="product" name="product" label="المنتج أو الخدمة" placeholder="مثال: دورة تدريبية" required />
              <Select id="industry" name="industry" label="المجال" options={INDUSTRIES} placeholder="اختر المجال" required />
            </div>
            <Input id="audience" name="audience" label="الجمهور المستهدف" placeholder="مثال: شباب 25-40 سنة مهتمون بالتكنولوجيا" />
            <Select id="budget" name="budget" label="الميزانية التقريبية" options={BUDGET_RANGES} placeholder="اختر الميزانية" required />
          </CardContent>
        </Card>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          <Sparkles className="w-5 h-5" /> توليد الإعلان
        </Button>
      </form>

      {result && (
        <div className="space-y-6 animate-fade-in">
          <Card>
            <CardHeader>
              <CardTitle>5 Hooks مقترحة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {result.hooks.map((h, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <span className="text-xs font-bold text-primary min-w-[24px]">#{i + 1}</span>
                    <p className="text-sm flex-1">{h}</p>
                    <Button variant="ghost" size="sm" onClick={() => copyText(h)}><Copy className="w-4 h-4" /></Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Primary Text</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted text-sm mb-3">{result.primaryText}</div>
                <Button variant="outline" size="sm" onClick={() => copyText(result.primaryText)}><Copy className="w-4 h-4" /> نسخ</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Headline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted text-sm mb-3 font-semibold">{result.headline}</div>
                <Button variant="outline" size="sm" onClick={() => copyText(result.headline)}><Copy className="w-4 h-4" /> نسخ</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted text-sm mb-3">{result.description}</div>
                <Button variant="outline" size="sm" onClick={() => copyText(result.description)}><Copy className="w-4 h-4" /> نسخ</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>CTA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-primary font-medium text-sm mb-3">{result.cta}</div>
                <Button variant="outline" size="sm" onClick={() => copyText(result.cta)}><Copy className="w-4 h-4" /> نسخ</Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>أفكار صور وفيديو</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                {result.mediaIdeas.map((idea, i) => (
                  <li key={i}>{idea}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>الجمهور المقترح</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{result.suggestedAudience}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  <CardTitle>نصيحة الميزانية</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{result.budgetTip}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
