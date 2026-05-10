"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Sparkles, ChevronLeft } from "lucide-react";
import { BUSINESS_TYPES, GOALS, TONES } from "@/lib/constants";
import { logger } from "@/lib/logger";
import { getUserFriendlyErrorMessage } from "@/lib/api-errors";

const steps = [
  { id: "businessName", title: "إيه اسم مشروعك؟", desc: "هنكتبه في المحتوى اللي بنولّده" },
  { id: "businessType", title: "نوع مشروعك إيه؟", desc: "عشان نضبط المحتوى على مجالك" },
  { id: "country", title: "في دولة إيه؟", desc: "عشان نضبط اللهجة والمصطلحات" },
  { id: "audience", title: "مين جمهورك المستهدف؟", desc: "مثال: شباب 18-35 سنة، ربات بيوت، الخ" },
  { id: "product", title: "إيه أهم منتج أو خدمة؟", desc: "اللي عايز تركز عليه الفترة الجاية" },
  { id: "tone", title: "تحب صوت البراند يكون عامل إزاي؟", desc: "ودي، احترافي، شبابي أو أقرب للهجتك" },
  { id: "goal", title: "هدفك الشهر ده إيه؟", desc: "عشان نوجه المحتوى يحققلك الهدف" },
] as const;

export default function OnboardingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "",
    country: "",
    audience: "",
    product: "",
    tone: "friendly",
    goal: "",
  });
  const [successMessage, setSuccessMessage] = useState("");

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-primary mb-4">
            <Sparkles className="w-6 h-6 animate-spin" />
            <span className="text-xl font-bold">ENJAZ</span>
          </div>
          <p className="text-muted-foreground">جاري تحميل حسابك...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  function updateField(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function nextStep() {
    const field = steps[currentStep].id;
    if (!(formData as any)[field]) return;
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      submitOnboarding();
    }
  }

  function prevStep() {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  }

  async function submitOnboarding() {
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || getUserFriendlyErrorMessage("onboarding"));
        return;
      }

      setSuccessMessage(data.message || "تم تجهيز مشروعك بنجاح.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      logger.error("Onboarding error", { error: String(err) });
      setError(getUserFriendlyErrorMessage("onboarding"));
    } finally {
      setLoading(false);
    }
  }

  const step = steps[currentStep];
  const fieldValue = (formData as any)[step.id];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="w-full max-w-lg animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-primary mb-4">
            <Sparkles className="w-6 h-6" />
            <span className="text-xl font-bold">ENJAZ</span>
          </div>
          <div className="flex items-center justify-center gap-2 mb-6">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i <= currentStep ? "bg-primary w-8" : "bg-border w-4"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">خطوة {currentStep + 1} من {steps.length}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{step.title}</CardTitle>
            <CardDescription>{step.desc}</CardDescription>
          </CardHeader>
          <CardContent>
            {step.id === "businessName" && (
              <Input
                value={fieldValue}
                onChange={(e) => updateField("businessName", e.target.value)}
                placeholder="مثل: مطعم أرض الشام"
                autoFocus
              />
            )}
            {step.id === "businessType" && (
              <Select
                value={fieldValue}
                onChange={(e) => updateField("businessType", e.target.value)}
                options={BUSINESS_TYPES}
                placeholder="اختر نوع المشروع"
              />
            )}
            {step.id === "country" && (
              <Input
                value={fieldValue}
                onChange={(e) => updateField("country", e.target.value)}
                placeholder="مثل: السعودية، مصر، الإمارات"
                autoFocus
              />
            )}
            {step.id === "audience" && (
              <Input
                value={fieldValue}
                onChange={(e) => updateField("audience", e.target.value)}
                placeholder="مثال: شباب 18-35 سنة في الرياض"
                autoFocus
              />
            )}
            {step.id === "product" && (
              <Input
                value={fieldValue}
                onChange={(e) => updateField("product", e.target.value)}
                placeholder="مثل: وجبات عائلية، بيع عقارات، جلسات ليزر"
                autoFocus
              />
            )}
            {step.id === "goal" && (
              <Select
                value={fieldValue}
                onChange={(e) => updateField("goal", e.target.value)}
                options={GOALS}
                placeholder="اختر هدفك هذا الشهر"
              />
            )}
            {step.id === "tone" && (
              <Select
                value={fieldValue}
                onChange={(e) => updateField("tone", e.target.value)}
                options={TONES}
                placeholder="اختر النبرة"
              />
            )}

            {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
            {successMessage && <p className="text-sm text-accent mt-4">{successMessage}</p>}

            <div className="flex items-center justify-between mt-6">
              <Button variant="ghost" onClick={prevStep} disabled={currentStep === 0}>
                السابق
              </Button>
              <Button onClick={nextStep} loading={loading} disabled={!fieldValue}>
                {currentStep === steps.length - 1 ? "ابدأ رحلتك 🚀" : "التالي"}
                {currentStep < steps.length - 1 && <ChevronLeft className="w-4 h-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
