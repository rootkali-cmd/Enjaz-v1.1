"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Lightbulb, ShoppingBag, Users, Target, TrendingUp, MessageCircle } from "lucide-react";

const BUSINESS_TYPES_FILTER = [
  { value: "restaurant", label: "مطعم" },
  { value: "cafe", label: "كافيه" },
  { value: "clinic", label: "عيادة" },
  { value: "gym", label: "جيم" },
  { value: "store", label: "متجر" },
  { value: "course", label: "كورس" },
  { value: "real_estate", label: "عقارات" },
  { value: "services", label: "خدمات" },
] as const;

type GrowthResult = {
  contentIdeas: string[];
  seasonalOffers: string[];
  customerQuestions: string[];
  reelIdeas: string[];
  campaignIdeas: string[];
  partnerships: string[];
};

export default function GrowthPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GrowthResult | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const businessType = form.get("businessType") as string;
    const city = form.get("city") as string;

    await new Promise(r => setTimeout(r, 1000));

    const typeLabels: Record<string, string> = {
      restaurant: "المطعم", cafe: "الكافيه", clinic: "العيادة",
      gym: "الجيم", store: "المتجر", course: "الكورس",
      real_estate: "العقارات", services: "الخدمات",
    };
    const label = typeLabels[businessType] || "مشروعك";

    setResult({
      contentIdeas: [
        `قصة نجاح عميل مع ${label}`,
        `٣ نصائح ذهبية لاختيار أفضل ${label === "المطعم" ? "مطعم" : label}`,
        `جولة افتراضية داخل ${label}`,
        `مقارنة: ${label} قبل وبعد التطوير`,
        `أسئلة شائعة عن ${label}`,
      ],
      seasonalOffers: [
        `عرض العيد: خصم ٢٠٪ على جميع الخدمات`,
        `عرض نهاية الأسبوع: ${label} بسعر خاص`,
        `عرض أول الصيف: باقة مزدوجة`,
        `عرض العودة للمدارس`,
        `عرض الشتاء: مشروبات ساخنة مجاناً`,
      ],
      customerQuestions: [
        "كم سعر الخدمة؟",
        "هل يوجد توصيل؟",
        "ما هي أوقات العمل؟",
        "هل يوجد مواعيد متاحة اليوم؟",
        "هل تقبلون بطاقات الائتمان؟",
      ],
      reelIdeas: [
        `فيديو سريع عن ${label} في ١٥ ثانية`,
        `تحدي: شوف قد إيه ${label} سريع`,
        `وراء الكواليس في ${label}`,
        `٣ أسباب تخلي ${label} الأفضل`,
        `عميل سعيد يحكي تجربته مع ${label}`,
      ],
      campaignIdeas: [
        `حملة "اكتشف ${label}" — فيديو + بوست + ستوري`,
        `حملة تذوق مجاني في ${label}`,
        `حملة مسابقة: اربح جلسة مجانية`,
        `حملة خصم للعملاء الجدد`,
        `حملة "صوّر منتجك واربح"`,
      ],
      partnerships: [
        `تعاون مع مؤثرين محليين في ${city || "مدينتك"}`,
        `شراكة مع مقاهي ومطاعم محلية`,
        `التعاون مع منصة توصيل محلية`,
        `رعاية فعالية محلية في ${city || "المدينة"}`,
        `تبادل إعلانات مع مشاريع محلية`,
      ],
    });
    setLoading(false);
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">أفكار نمو</h1>
        <p className="text-muted-foreground mt-1">اقتراحات ذكية لتطوير مشروعك وزيادة وصولك</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>بيانات المشروع</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select id="businessType" name="businessType" label="نوع المشروع" options={BUSINESS_TYPES_FILTER} placeholder="اختر النوع" required />
              <Input id="city" name="city" label="المدينة" placeholder="مثل: الرياض، جدة" required />
            </div>
          </CardContent>
        </Card>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          <Lightbulb className="w-5 h-5" /> توليد الأفكار
        </Button>
      </form>

      {result && (
        <div className="space-y-6 animate-fade-in">
          <Section icon={Lightbulb} title="أفكار محتوى" items={result.contentIdeas} color="text-blue-600" bg="bg-blue-50" />
          <Section icon={ShoppingBag} title="عروض موسمية" items={result.seasonalOffers} color="text-green-600" bg="bg-green-50" />
          <Section icon={MessageCircle} title="أسئلة العملاء المتوقعة" items={result.customerQuestions} color="text-orange-600" bg="bg-orange-50" />
          <Section icon={TrendingUp} title="أفكار ريلز" items={result.reelIdeas} color="text-purple-600" bg="bg-purple-50" />
          <Section icon={Target} title="أفكار حملات" items={result.campaignIdeas} color="text-amber-600" bg="bg-amber-50" />
          <Section icon={Users} title="شراكات محلية" items={result.partnerships} color="text-cyan-600" bg="bg-cyan-50" />
        </div>
      )}
    </div>
  );
}

function Section({ icon: Icon, title, items, color, bg }: {
  icon: any; title: string; items: string[]; color: string; bg: string;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${color}`} />
          <CardTitle>{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${bg} bg-opacity-50`}>
              <span className={`text-xs font-bold ${color} min-w-[24px] mt-0.5`}>{i + 1}</span>
              <p className="text-sm">{item}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
