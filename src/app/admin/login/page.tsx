"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Shield, Loader2, AlertTriangle, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, secret }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "غير مصرح");
        return;
      }

      sessionStorage.setItem("adminToken", data.token);
      router.push("/admin");
    } catch {
      setError("خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-white">لوحة تحكم الأدمن</h1>
          <p className="text-slate-400 mt-2">ENJAZ Control Panel</p>
        </div>

        <Card className="backdrop-blur-sm bg-white/5 border-white/10">
          <CardContent className="py-8 px-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="relative">
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="w-4 h-4 text-slate-400" />
                  <label className="text-sm font-medium text-slate-300">كلمة السر السرية</label>
                </div>
                <Input
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="أدخل الكلمة السرية"
                  required
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-12"
                  dir="ltr"
                />
              </div>

              <Input
                label="اسم المستخدم"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
                dir="ltr"
                className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-12"
              />

              <Input
                label="كلمة المرور"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                dir="ltr"
                className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-12"
              />

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-12" loading={loading} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    جاري الدخول...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    دخول لوحة التحكم
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-slate-500 text-xs mt-6">
          🔒 محمي بكلمات سرية متعددة — الوصول مقيد
        </p>
      </div>
    </div>
  );
}