"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { LogIn, ArrowLeft, CalendarDays, MessageSquare, Megaphone, ShieldCheck } from "lucide-react";
import { PageTransition } from "@/components/ui/animations";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: form.get("email") as string,
      password: form.get("password") as string,
      redirect: false,
    });

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <PageTransition>
      <div className="grid lg:grid-cols-2 gap-6 items-stretch">
        <div className="hidden lg:flex rounded-3xl bg-slate-950 text-white p-10 flex-col justify-between overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.28),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(6,182,212,0.18),transparent_30%)]" />
          <div className="relative space-y-4">
            <p className="text-sm text-blue-200">العودة إلى لوحة تسويق واحدة بدل عشر أدوات متناثرة</p>
            <h2 className="text-4xl font-bold leading-tight">ادخل وأكمل يومك التسويقي من نفس المكان</h2>
            <p className="text-slate-300 leading-relaxed">
              المحتوى اليومي، التقويم، العروض، الردود، وبيانات العملاء في مسار عمل واحد واضح.
            </p>
          </div>
          <div className="relative grid gap-4">
            {[
              { icon: CalendarDays, title: "تقويم محتوى جاهز", desc: "خطة أسبوعية ومحتوى أولي فور الدخول" },
              { icon: MessageSquare, title: "العملاء والردود", desc: "قوالب الردود وواتساب وInbox في وحدة واحدة" },
              { icon: Megaphone, title: "مساعد الإعلانات", desc: "نصوص إعلان وعروض وحملات بدون تكرار أدوات" },
              { icon: ShieldCheck, title: "أمان بيانات العملاء", desc: "تشفير للبيانات الحساسة كميزة ثقة لبراندك" },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start gap-3">
                  <item.icon className="w-5 h-5 text-blue-300 mt-0.5" />
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-slate-300">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Card className="max-w-md w-full mx-auto">
          <CardHeader className="text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-primary text-sm mb-4 hover:underline">
              <ArrowLeft className="w-4 h-4" />
              العودة للرئيسية
            </Link>
            <CardTitle className="text-2xl">تسجيل الدخول</CardTitle>
            <CardDescription>أهلاً بك مرة أخرى في ENJAZ</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="email"
                name="email"
                type="email"
                label="البريد الإلكتروني"
                placeholder="example@email.com"
                required
                error={error}
              />
              <Input
                id="password"
                name="password"
                type="password"
                label="كلمة المرور"
                placeholder="••••••••"
                required
              />
              <Button type="submit" className="w-full" loading={loading}>
                <LogIn className="w-4 h-4" />
                دخول
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-muted-foreground">أو</span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              الدخول بحساب Google
            </Button>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              ليس لديك حساب؟{" "}
              <Link href="/register" className="text-primary hover:underline font-medium">
                إنشاء حساب
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
