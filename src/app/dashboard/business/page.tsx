"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BUSINESS_TYPES, TONES } from "@/lib/constants";
import { Save, Building2 } from "lucide-react";
import { logger } from "@/lib/logger";

export default function BusinessPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [business, setBusiness] = useState<any>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/business");
        const data = await res.json();
        if (data.business) setBusiness(data.business);
      } catch (err) {
        logger.error("Load business error", { error: String(err) });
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
      const res = await fetch("/api/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.get("type"),
          name: form.get("name"),
          description: form.get("description"),
          targetAudience: form.get("targetAudience"),
          dialect: form.get("dialect"),
          productService: form.get("productService"),
          currentOffers: form.get("currentOffers"),
          city: form.get("city"),
          country: form.get("country"),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ");
        return;
      }
      setBusiness(data.business);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      logger.error("Save business error", { error: String(err) });
      setError("حدث خطأ في الاتصال");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">جاري التحميل...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">بيانات مشروعي</h1>
        <p className="text-muted-foreground mt-1">احفظ بيانات مشروعك مرة واحدة لتظهر تلقائياً عند إنشاء المحتوى</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              معلومات المشروع
            </CardTitle>
            <CardDescription>
              {business ? "عدّل بيانات مشروعك" : "أدخل بيانات مشروعك لأول مرة"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="name"
                name="name"
                label="اسم المشروع"
                placeholder="مثل: مطعم أرض الشام"
                defaultValue={business?.name || ""}
                required
              />
              <Select
                id="type"
                name="type"
                label="نوع المشروع"
                options={BUSINESS_TYPES}
                placeholder="اختر النوع"
                defaultValue={business?.type || ""}
                required
              />
            </div>
            <Textarea
              id="description"
              name="description"
              label="وصف المشروع"
              placeholder="صف مشروعك بإيجاز..."
              defaultValue={business?.description || ""}
            />
            <Input
              id="targetAudience"
              name="targetAudience"
              label="الجمهور المستهدف"
              placeholder="مثل: شباب وبنات 18-35 سنة"
              defaultValue={business?.targetAudience || ""}
            />
            <Select
              id="dialect"
              name="dialect"
              label="اللهجة المفضلة"
              options={TONES}
              placeholder="اختر اللهجة"
              defaultValue={business?.dialect || "professional"}
            />
            <Input
              id="productService"
              name="productService"
              label="المنتج أو الخدمة"
              placeholder="ماذا تقدم؟"
              defaultValue={business?.productService || ""}
            />
            <Input
              id="currentOffers"
              name="currentOffers"
              label="العروض الحالية"
              placeholder="مثل: خصم 20% على الطلب الأول"
              defaultValue={business?.currentOffers || ""}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="city"
                name="city"
                label="المدينة"
                placeholder="مثل: الرياض"
                defaultValue={business?.city || ""}
              />
              <Input
                id="country"
                name="country"
                label="الدولة"
                placeholder="مثل: السعودية"
                defaultValue={business?.country || ""}
              />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}
            {success && <p className="text-sm text-accent">تم حفظ البيانات بنجاح</p>}

            <Button type="submit" className="w-full" loading={saving}>
              <Save className="w-4 h-4" />
              حفظ البيانات
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
