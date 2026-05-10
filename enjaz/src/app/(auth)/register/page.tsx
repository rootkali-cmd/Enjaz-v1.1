"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { UserPlus, ArrowLeft } from "lucide-react";
import { logger } from "@/lib/logger";
import { PageTransition } from "@/components/ui/animations";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const name = form.get("name") as string;
    const email = form.get("email") as string;
    const password = form.get("password") as string;
    const confirmPassword = form.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "حدث خطأ أثناء التسجيل");
        setLoading(false);
        return;
      }

      // Auto-login after registration, then go to onboarding
      await signIn("credentials", { email, password, redirect: false });

      router.push("/onboarding");
    } catch (err) {
      logger.error("Registration error", { error: String(err) });
      setError("حدث خطأ في الاتصال");
      setLoading(false);
    }
  }

  return (
    <PageTransition>
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-primary text-sm mb-4 hover:underline">
              <ArrowLeft className="w-4 h-4" /> العودة للرئيسية
            </Link>
            <CardTitle className="text-2xl">إنشاء حساب</CardTitle>
            <CardDescription>أخبرنا عن مشروعك لنبدأ رحلتك</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input id="name" name="name" label="الاسم" placeholder="الاسم كاملاً" required />
              <Input id="email" name="email" type="email" label="البريد الإلكتروني" placeholder="example@email.com" required />
              <Input id="password" name="password" type="password" label="كلمة المرور" placeholder="••••••••" required />
              <Input id="confirmPassword" name="confirmPassword" type="password" label="تأكيد كلمة المرور" placeholder="••••••••" required />
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button type="submit" className="w-full" loading={loading}>
                <UserPlus className="w-4 h-4" /> إنشاء حساب
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              لديك حساب بالفعل؟ <Link href="/login" className="text-primary hover:underline font-medium">تسجيل الدخول</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
