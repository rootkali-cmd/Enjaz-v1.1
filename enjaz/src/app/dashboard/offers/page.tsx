"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Copy, RefreshCw, Tag, MessageCircle, Film, Megaphone } from "lucide-react";

const OFFER_GOALS = [
  { value: "sales", label: "زيادة المبيعات" },
  { value: "clearance", label: "تصريف المخزون" },
  { value: "awareness", label: "جذب عملاء جدد" },
  { value: "loyalty", label: "ولاء العملاء" },
  { value: "seasonal", label: "مناسبة موسمية" },
] as const;

type OfferSet = {
  ideas: { title: string; desc: string }[];
  post: string;
  whatsapp: string;
  ad: string;
  story: string;
  cta: string;
};

export default function OffersPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OfferSet | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const form = new FormData(e.currentTarget);
    const product = form.get("product") as string;
    const price = form.get("price") as string;
    const goal = form.get("goal") as string;

    await new Promise(r => setTimeout(r, 1200));

    setResult({
      ideas: [
        { title: `عرض تمهيدي: ${product}`, desc: `خصم خاص لأول 20 عميل على ${product} بسعر ${price}` },
        { title: `عرض الكمية: ${product}`, desc: `اشتر 2 واحصل على الثالث مجاناً` },
        { title: `عرض موسمي`, desc: `عرض ${goal === "seasonal" ? "الموسم" : "الشهر"} على ${product}` },
        { title: `باقة مزدوجة`, desc: `احصل على ${product} + هدية مجانية` },
        { title: `عرض VIP`, desc: `عرض حصري للعملاء الجدد: ${product} بسعر ${price}` },
      ],
      post: `🔥 عرض خاص لفترة محدودة!\n\nاحصل على ${product} بسعر ${price} فقط!\nالعرض ساري حتى نفاد الكمية.\n\n⏰ اطلب الآن واستفد من الخصم!\n\n#عرض #خصم #${product}`,
      whatsapp: `مرحباً! 🌟\nعرض خاص لعملائنا الكرام:\n${product} بسعر ${price} فقط!\nلفترة محدودة ⏰\nللطلب والاستفسار، تواصل معنا الآن 👇`,
      ad: `🔥 ${product} بسعر ${price}! 🔥\n\nعرض حصري لأول 50 عميل! لا تفوت الفرصة.\nاطلب الآن واستفد من التوصيل المجاني.\n\nللمزيد: اضغط على الرابط أدناه ⬇️`,
      story: `🔥 عرض اليوم! ${product} بسعر ${price} فقط! لفترة محدودة... ارسل للطلب 📩`,
      cta: "اطلب الآن | احجز العرض | تواصل معنا",
    });
    setLoading(false);
  }

  async function copyText(text: string) {
    await navigator.clipboard.writeText(text);
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">مولّد العروض</h1>
        <p className="text-muted-foreground mt-1">أنشئ عروض تسويقية احترافية في ثوانٍ</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>بيانات العرض</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input id="product" name="product" label="المنتج أو الخدمة" placeholder="مثل: وجبة عائلية" required />
              <Input id="price" name="price" label="السعر" placeholder="مثل: 99 ريال" required />
            </div>
            <Select id="goal" name="goal" label="الهدف من العرض" options={OFFER_GOALS} placeholder="اختر الهدف" required />
          </CardContent>
        </Card>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <Button type="submit" className="w-full" size="lg" loading={loading}>
          <Tag className="w-5 h-5" /> توليد العروض
        </Button>
      </form>

      {result && (
        <div className="space-y-6 animate-fade-in">
          <Card>
            <CardHeader>
              <CardTitle>أفكار العروض</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {result.ideas.map((idea, i) => (
                  <div key={i} className="p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                    <p className="font-semibold mb-1">{idea.title}</p>
                    <p className="text-sm text-muted-foreground">{idea.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-primary" />
                  <CardTitle>بوست</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => copyText(result.post)}><Copy className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted whitespace-pre-wrap text-sm">{result.post}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-green-600" />
                  <CardTitle>رسالة واتساب</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => copyText(result.whatsapp)}><Copy className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted whitespace-pre-wrap text-sm">{result.whatsapp}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Film className="w-5 h-5 text-purple-600" />
                  <CardTitle>إعلان ممول</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => copyText(result.ad)}><Copy className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-muted whitespace-pre-wrap text-sm">{result.ad}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <CardTitle>ستوري + CTA</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => copyText(result.story)}><Copy className="w-4 h-4" /></Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-4 rounded-lg bg-muted whitespace-pre-wrap text-sm">{result.story}</div>
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-sm text-primary font-medium">
                  CTA: {result.cta}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
