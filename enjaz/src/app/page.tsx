"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, ChevronLeft, Check, LayoutDashboard, FileText, CalendarDays, Megaphone, MessageSquare, Palette, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PLANS } from "@/lib/constants";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/ui/animations";
import { APP_MODULES, DEMO_BUSINESS_OPTIONS, DEMO_CONTENT_OPTIONS } from "@/lib/app-structure";
import { logger } from "@/lib/logger";

const moduleIcons: Record<string, any> = {
  dashboard: LayoutDashboard,
  content_studio: FileText,
  content_calendar: CalendarDays,
  campaigns_offers: Megaphone,
  customers_replies: MessageSquare,
  brand_voice: Palette,
};

export default function LandingPage() {
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState("");
  const [demoResult, setDemoResult] = useState("");

  async function handleDemoSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDemoLoading(true);
    setDemoError("");
    setDemoResult("");

    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/demo-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessType: form.get("businessType"),
          contentType: form.get("contentType"),
          tone: form.get("tone"),
          productService: form.get("productService"),
          targetAudience: form.get("targetAudience"),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setDemoError(data.error || "تعذر إنشاء المثال الآن");
        return;
      }

      setDemoResult(data.content);
    } catch (err) {
      logger.error("Landing demo error", { error: String(err) });
      setDemoError("تعذر إنشاء المثال الآن");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold text-foreground">ENJAZ</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">الأسعار</Link>
              <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">من نحن</Link>
              <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">تواصل معنا</Link>
            </nav>
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-foreground hover:text-primary transition-colors">دخول</Link>
              <Link href="/register" className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark transition-colors">ابدأ مجاناً</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden py-20 lg:py-32">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-cyan-50" />
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="text-center max-w-4xl mx-auto"
            >
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6"
              >
                <Sparkles className="w-4 h-4" />
                منصة نمو ومحتوى وأمن بيانات في مكان واحد
              </motion.div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
                سوّق مشروعك، نظّم أفكارك، ورد على عملائك{" "}
                <span className="text-primary">في مكان واحد</span>
              </h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto"
              >
                ENJAZ يقدم نظامًا واحدًا لإدارة التسويق: من استوديو المحتوى والتقويم إلى العروض والردود وبيانات العملاء، 
                مع تشفير البيانات الحساسة كميزة ثقة واضحة لبراندك.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="mt-8 flex items-center justify-center gap-4 flex-wrap"
              >
                <Link href="/register">
                  <Button size="lg" className="animate-pulse-glow">
                    ابدأ مجاناً <ChevronLeft className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button variant="outline" size="lg">شاهد الأسعار</Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold">وحدات واضحة بدل أدوات متناثرة</h2>
                <p className="mt-4 text-muted-foreground">كل جزء في ENJAZ يمثل مرحلة حقيقية من يومك التسويقي</p>
              </div>
            </Reveal>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {APP_MODULES.map((item) => {
                const Icon = moduleIcons[item.id] || Sparkles;
                return (
                <StaggerItem key={item.id}>
                  <Card className="h-full group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{item.desc}</p>
                      <ul className="space-y-2">
                        {item.items.map((subItem) => (
                          <li key={subItem} className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-accent shrink-0" />
                            {subItem}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </StaggerItem>
              )})}
            </StaggerContainer>
          </div>
        </section>

        <section className="py-20 bg-muted">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold">جرّب مثالًا حقيقيًا قبل التسجيل</h2>
                <p className="mt-4 text-muted-foreground">اختبر جودة المخرجات خلال ثوانٍ قبل إنشاء الحساب</p>
              </div>
            </Reveal>
            <div className="grid lg:grid-cols-2 gap-6 items-start">
              <Card>
                <CardContent className="pt-6">
                  <form onSubmit={handleDemoSubmit} className="space-y-4">
                    <Select id="businessType" name="businessType" label="نوع النشاط" options={DEMO_BUSINESS_OPTIONS as any} placeholder="اختر نشاطك" required />
                    <Select id="contentType" name="contentType" label="نوع المحتوى" options={DEMO_CONTENT_OPTIONS as any} placeholder="اختر نوع المحتوى" required />
                    <Select id="tone" name="tone" label="النبرة" options={[{ value: "friendly", label: "ودية" }, { value: "professional", label: "احترافية" }, { value: "khaleeji", label: "خليجية" }]} placeholder="اختر النبرة" required />
                    <Input id="productService" name="productService" label="المنتج أو الخدمة" placeholder="مثال: جلسات ليزر، حلويات، تصميم داخلي" />
                    <Input id="targetAudience" name="targetAudience" label="الجمهور" placeholder="مثال: سيدات 25-40، عائلات، متاجر صغيرة" />
                    {demoError && <p className="text-sm text-red-500">{demoError}</p>}
                    <Button type="submit" className="w-full" loading={demoLoading}>
                      {demoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      جرّب الآن
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="min-h-[380px]">
                <CardContent className="pt-6">
                  {demoResult ? (
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{demoResult}</div>
                  ) : (
                    <div className="h-full rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground flex items-center justify-center text-center">
                      اختر نشاطك ونوع المحتوى والنبرة، وسنعرض لك مثالًا حقيقيًا من داخل النظام.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold">اختر الخطة المناسبة لمشروعك</h2>
                <p className="mt-4 text-muted-foreground">خطة مجانية للبدء، وخطط مدفوعة للنمو والتوسع</p>
              </div>
            </Reveal>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {PLANS.map((plan) => (
                <StaggerItem key={plan.id}>
                  <div className={`rounded-xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg relative ${
                    plan.popular ? "border-primary bg-primary/5 shadow-lg" : "border-border bg-white"
                  }`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex rounded-full bg-primary px-3 py-1 text-xs font-medium text-white">
                        الأكثر شهرة
                      </div>
                    )}
                    <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                    <div className="mb-4">
                      <span className="text-3xl font-bold">{plan.priceLabel}</span>
                      {plan.price > 0 && <span className="text-muted-foreground text-sm">/شهرياً</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">
                      {plan.generations === -1 ? "غير محدود" : `${plan.generations}`} توليدة/شهر
                    </p>
                    <ul className="space-y-2 mb-6">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm"><Check className="w-4 h-4 text-accent shrink-0" />{f}</li>
                      ))}
                    </ul>
                    <Link href={plan.price === 0 ? "/register" : "/pricing"} className="block">
                      <Button variant={plan.popular ? "primary" : "outline"} className="w-full">
                        {plan.price === 0 ? "ابدأ مجاناً" : "اشترك الآن"}
                      </Button>
                    </Link>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-br from-primary to-primary-dark text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
          <Reveal>
            <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                جهّز محتوى تسويقي لمدة شهر كامل في دقائق
              </h2>
              <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
                لا تضيع وقتك في التفكير بماذا تنشر. اترك الأمر لـ ENJAZ وركز على تنمية مشروعك.
              </p>
              <Link href="/register">
                <Button size="lg" variant="primary" className="text-primary font-semibold">
                  ابدأ مجاناً الآن <ChevronLeft className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border bg-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-lg font-bold">ENJAZ</span>
              </div>
              <p className="text-sm text-muted-foreground">
                منصة ذكاء اصطناعي تساعد أصحاب المشاريع الصغيرة على صناعة محتوى تسويقي يومي باحتراف.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">الروابط</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/pricing" className="hover:text-foreground">الأسعار</Link></li>
                <li><Link href="/about" className="hover:text-foreground">من نحن</Link></li>
                <li><Link href="/contact" className="hover:text-foreground">تواصل معنا</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">قانوني</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy" className="hover:text-foreground">سياسة الخصوصية</Link></li>
                <li><Link href="/terms" className="hover:text-foreground">شروط الاستخدام</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">تواصل معنا</h4>
              <p className="text-sm text-muted-foreground">info@enjaz.ai</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} ENJAZ. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </div>
  );
}
