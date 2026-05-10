"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BUSINESS_TYPES, CONTENT_TYPES, TONES, PLATFORMS, OBJECTIVES, CONTENT_LENGTHS } from "@/lib/constants";
import { Copy, RefreshCw, Sparkles, Scissors, Zap, MessageSquare, Film, Megaphone, MessageCircle, Loader2 } from "lucide-react";
import { logger } from "@/lib/logger";
import { PageTransition, StaggerContainer, StaggerItem, ScaleOnHover } from "@/components/ui/animations";

interface Props {
  businessName: string;
  businessType: string;
  description: string;
  targetAudience: string;
  productService: string;
  city: string;
  country: string;
  plan: string;
}

export default function CreateClient({
  businessName: initialBusinessName,
  businessType: initialBusinessType,
  description: initialDescription,
  targetAudience: initialTargetAudience,
  productService: initialProductService,
  city: initialCity,
  country: initialCountry,
  plan,
}: Props) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleGenerate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: form.get("businessName"),
          businessType: form.get("businessType"),
          description: form.get("description"),
          targetAudience: form.get("targetAudience"),
          productService: form.get("productService"),
          offers: form.get("offers"),
          city: form.get("city"),
          country: form.get("country"),
          contentType: form.get("contentType"),
          tone: form.get("tone"),
          platform: form.get("platform"),
          objective: form.get("objective"),
          contentLength: form.get("contentLength"),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ");
        return;
      }
      setResult(data.content);
    } catch (err) {
      logger.error("Generate error", { error: String(err) });
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: string) {
    if (!result) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, previousContent: result }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ");
        return;
      }
      setResult(data.content);
    } catch (err) {
      logger.error("Action error", { error: String(err) });
      setError("حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  async function copyContent() {
    if (!result) return;
    await navigator.clipboard.writeText(result);
  }

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Content Studio</h1>
            <p className="text-muted-foreground mt-1">أنشئ محتوى تسويقي احترافي بالذكاء الاصطناعي</p>
          </div>
          <Badge variant="success" className="text-xs">
            {plan === "free" ? "مجاني" : plan === "starter" ? "Starter" : plan === "pro" ? "Pro" : "Business"}
          </Badge>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>معلومات مشروعك</CardTitle>
              <CardDescription>البيانات من الـ onboarding مع إمكانية التعديل</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <StaggerContainer>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StaggerItem>
                    <Input
                      id="businessName"
                      name="businessName"
                      label="اسم المشروع"
                      defaultValue={initialBusinessName}
                      placeholder="مثل: مطعم أرض الشام"
                      required
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <Select
                      id="businessType"
                      name="businessType"
                      label="نوع المشروع"
                      options={BUSINESS_TYPES}
                      placeholder="اختر النوع"
                      defaultValue={initialBusinessType}
                      required
                    />
                  </StaggerItem>
                </div>
                <StaggerItem>
                  <Input
                    id="productService"
                    name="productService"
                    label="المنتج أو الخدمة"
                    defaultValue={initialProductService}
                    placeholder="مثل: وجبات عائلية، جلسات ليزر"
                  />
                </StaggerItem>
                <StaggerItem>
                  <Textarea
                    id="description"
                    name="description"
                    label="وصف المشروع"
                    defaultValue={initialDescription}
                    placeholder="صف مشروعك في سطرين..."
                    rows={2}
                  />
                </StaggerItem>
                <StaggerItem>
                  <Input
                    id="targetAudience"
                    name="targetAudience"
                    label="الجمهور المستهدف"
                    defaultValue={initialTargetAudience}
                    placeholder="مثل: شباب 18-35 سنة في الرياض"
                  />
                </StaggerItem>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <StaggerItem>
                    <Input
                      id="city"
                      name="city"
                      label="المدينة"
                      defaultValue={initialCity}
                      placeholder="مثل: الرياض"
                    />
                  </StaggerItem>
                  <StaggerItem>
                    <Input
                      id="country"
                      name="country"
                      label="الدولة"
                      defaultValue={initialCountry}
                      placeholder="مثل: السعودية"
                    />
                  </StaggerItem>
                </div>
                <StaggerItem>
                  <Input
                    id="offers"
                    name="offers"
                    label="العروض الحالية (اختياري)"
                    placeholder="مثل: خصم 20% على الوجبات"
                  />
                </StaggerItem>
              </StaggerContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>نوع المحتوى والإعدادات</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  id="contentType"
                  name="contentType"
                  label="نوع المحتوى"
                  options={CONTENT_TYPES}
                  placeholder="اختر نوع المحتوى"
                  required
                />
                <Select
                  id="tone"
                  name="tone"
                  label="نبرة الكتابة"
                  options={TONES}
                  placeholder="اختر النبرة"
                  required
                />
                <Select
                  id="platform"
                  name="platform"
                  label="المنصة"
                  options={PLATFORMS}
                  placeholder="اختر المنصة"
                />
                <Select
                  id="objective"
                  name="objective"
                  label="الهدف"
                  options={OBJECTIVES}
                  placeholder="اختر الهدف"
                />
                <Select
                  id="contentLength"
                  name="contentLength"
                  label="طول النص"
                  options={CONTENT_LENGTHS}
                  placeholder="اختر الطول"
                  className="sm:col-span-2"
                />
              </div>
            </CardContent>
          </Card>

          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-lg bg-red-50 text-red-600 text-sm">
              {error}
            </motion.div>
          )}

          <ScaleOnHover>
            <Button type="submit" className="w-full" size="lg" loading={loading} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري التوليد...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  توليد المحتوى بالذكاء الاصطناعي
                </>
              )}
            </Button>
          </ScaleOnHover>
        </form>

        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>المحتوى المُنشأ ✨</CardTitle>
                  <Button variant="ghost" size="sm" onClick={copyContent}>
                    <Copy className="w-4 h-4" /> نسخ
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/20 whitespace-pre-wrap text-sm leading-relaxed mb-4">
                  {result}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleAction("regenerate")}>
                    <RefreshCw className="w-4 h-4" /> إعادة توليد
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("improve")}>
                    <Zap className="w-4 h-4" /> تحسين
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("shorten")}>
                    <Scissors className="w-4 h-4" /> تقصير
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("persuade")}>
                    <MessageSquare className="w-4 h-4" /> إقناع
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground self-center ml-2">تحويل:</span>
                  <Button variant="outline" size="sm" onClick={() => handleAction("egyptian")}>
                    🇪🇬 مصري
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("khaleeji")}>
                    🇸🇦 خليجي
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("convert_to_reel")}>
                    <Film className="w-4 h-4" /> ريلز
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("convert_to_ad")}>
                    <Megaphone className="w-4 h-4" /> إعلان
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleAction("convert_to_whatsapp")}>
                    <MessageCircle className="w-4 h-4" /> واتساب
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
}