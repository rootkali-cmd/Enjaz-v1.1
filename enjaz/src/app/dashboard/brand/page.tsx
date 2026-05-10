"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { TONES } from "@/lib/constants";
import { Save, Volume2 } from "lucide-react";
import { logger } from "@/lib/logger";
import { PageTransition } from "@/components/ui/animations";

const DIALECTS = [
  { value: "professional", label: "فصحى احترافية" },
  { value: "egyptian", label: "مصرية" },
  { value: "khaleeji", label: "خليجية" },
  { value: "levantine", label: "شامية" },
  { value: "maghrebi", label: "مغربية" },
] as const;

export default function BrandPage() {
  const [brand, setBrand] = useState<any>(null);
  const [automation, setAutomation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/brand");
        const data = await res.json();
        if (data.brand) setBrand(data.brand);
        if (data.automation) setAutomation(data.automation);
      } catch (err) {
        logger.error("Load brand error", { error: String(err) });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/brand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: form.get("description"),
          keywords: form.get("keywords"),
          bannedWords: form.get("bannedWords"),
          tone: form.get("tone"),
          dialect: form.get("dialect"),
          customerCalling: form.get("customerCalling"),
          preferredCta: form.get("preferredCta"),
          brandColors: form.get("brandColors"),
          socialLinks: form.get("socialLinks"),
          whatsappNumber: form.get("whatsappNumber"),
          automationEnabled: form.get("automationEnabled") === "on",
          assistantTone: form.get("assistantTone"),
          fallbackMessage: form.get("fallbackMessage"),
          notifyOwner: form.get("notifyOwner") === "on",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ");
        return;
      }
      setBrand(data.brand);
      setAutomation({
        enabled: form.get("automationEnabled") === "on",
        assistantTone: form.get("assistantTone"),
        fallbackMessage: form.get("fallbackMessage"),
        notifyOwner: form.get("notifyOwner") === "on",
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      logger.error("Save brand error", { error: String(err) });
      setError("حدث خطأ");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">جاري التحميل...</div>;
  }

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">هوية البراند</h1>
          <p className="text-muted-foreground mt-1">حدد صوت براندك عشان كل المحتوى يطلع متناسق وشبهك</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-primary" />
                صوت البراند
              </CardTitle>
              <CardDescription>
                أي محتوى يتولّد هيلتزم بالهوية اللي تحددها هنا
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea id="description" name="description" label="وصف المشروع" placeholder="وصف مختصر لمشروعك..." defaultValue={brand?.description || ""} />
              <Textarea id="keywords" name="keywords" label="الكلمات المفضلة (نستخدمها في المحتوى)" placeholder="مثل: فاخر، أصلي، ضمان، توصيل مجاني" defaultValue={brand?.keywords || ""} />
              <Textarea id="bannedWords" name="bannedWords" label="الكلمات الممنوعة (لا نستخدمها أبداً)" placeholder="مثل: رخيص، تقليد، الخ" defaultValue={brand?.bannedWords || ""} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select id="tone" name="tone" label="نبرة البراند" options={TONES} placeholder="اختر النبرة" defaultValue={brand?.tone || ""} />
                <Select id="dialect" name="dialect" label="اللهجة" options={DIALECTS} placeholder="اختر اللهجة" defaultValue={brand?.dialect || ""} />
              </div>
              <Input id="customerCalling" name="customerCalling" label="طريقة النداء على العميل" placeholder="مثل: حبيبي، عزيزي، صديقي، عميلنا" defaultValue={brand?.customerCalling || ""} />
              <Input id="preferredCta" name="preferredCta" label="زر الدعوة لاتخاذ إجراء (CTA) المفضل" placeholder="مثل: احجز دلوقتي، اطلب الآن، تواصل معنا" defaultValue={brand?.preferredCta || ""} />
              <Input id="brandColors" name="brandColors" label="ألوان البراند" placeholder="مثل: أزرق + أبيض + ذهبي" defaultValue={brand?.brandColors || ""} />
              <Input id="socialLinks" name="socialLinks" label="روابط السوشيال ميديا" placeholder="رابط الفيسبوك، إنستجرام، تيك توك" defaultValue={brand?.socialLinks || ""} />
              <Input id="whatsappNumber" name="whatsappNumber" label="رقم واتساب" placeholder="+966501234567" defaultValue={brand?.whatsappNumber || ""} />
              <div className="rounded-xl border border-border p-4 space-y-4 bg-muted/30">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">أتمتة واتساب بالذكاء الاصطناعي</p>
                    <p className="text-sm text-muted-foreground">فعّل الردود التلقائية وحفظ الرسائل داخل لوحة المشروع</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="automationEnabled" defaultChecked={automation?.enabled || false} />
                    تفعيل
                  </label>
                </div>
                <Input id="assistantTone" name="assistantTone" label="أسلوب الرد التلقائي" placeholder="ودي، واثق، سريع، استشاري" defaultValue={automation?.assistantTone || ""} />
                <Textarea id="fallbackMessage" name="fallbackMessage" label="CTA أو رسالة fallback" placeholder="مثل: ارسل لنا كلمة حجز وسنرتب لك كل التفاصيل" defaultValue={automation?.fallbackMessage || ""} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="notifyOwner" defaultChecked={automation?.notifyOwner ?? true} />
                  تنبيه صاحب البيزنس مع كل رسالة
                </label>
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}
              {success && <p className="text-sm text-accent">تم حفظ هوية البراند ✅</p>}

              <Button type="submit" className="w-full" loading={saving}>
                <Save className="w-4 h-4" /> حفظ هوية البراند
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </PageTransition>
  );
}
