"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, Loader2, LogOut, Users, CreditCard, TrendingUp, BarChart3, Image, AlertTriangle, RefreshCw } from "lucide-react";

interface Payment {
  id: string;
  userId: string;
  plan: string;
  amount: number;
  phone: string;
  status: string;
  createdAt: string;
  transferPhoto: string | null;
  user: { name: string | null; email: string };
}

interface Stats {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
  totalRevenue: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<Stats>({ pending: 0, approved: 0, rejected: 0, total: 0, totalRevenue: 0 });
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");

  useEffect(() => {
    const token = sessionStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
    } else {
      fetchPayments();
    }
  }, []);

  async function fetchPayments() {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("adminToken");
      const res = await fetch("/api/admin/payments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        sessionStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      setPayments(data.payments);
      setStats(data.stats);
    } catch {
      setError("خطأ في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(id: string, action: "approve" | "reject") {
    setActionLoading(id + action);
    setError("");
    try {
      const token = sessionStorage.getItem("adminToken");
      const res = await fetch(`/api/admin/payments/${id}/${action}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "حدث خطأ");
        return;
      }
      await fetchPayments();
    } catch {
      setError("خطأ في الاتصال");
    } finally {
      setActionLoading(null);
    }
  }

  function logout() {
    sessionStorage.removeItem("adminToken");
    router.push("/admin/login");
  }

  const filtered = filter === "all" ? payments : payments.filter((p) => p.status === filter);
  const statusLabels: Record<string, string> = { pending: "قيد المراجعة", approved: "تم التفعيل", rejected: "مرفوض" };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-primary" />
            </div>
            <h1 className="text-lg font-bold">ENJAZ Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => fetchPayments()} className="text-slate-400 hover:text-white">
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={logout} className="text-slate-400 hover:text-red-400">
              <LogOut className="w-4 h-4" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "معلق", value: stats.pending, color: "text-amber-400", icon: Clock, border: "border-amber-500/30" },
            { label: "مُفعل", value: stats.approved, color: "text-emerald-400", icon: CheckCircle, border: "border-emerald-500/30" },
            { label: "مرفوض", value: stats.rejected, color: "text-red-400", icon: XCircle, border: "border-red-500/30" },
            { label: "الإجمالي", value: stats.total, color: "text-blue-400", icon: BarChart3, border: "border-blue-500/30" },
            { label: "الإيرادات", value: `$${stats.totalRevenue}`, color: "text-violet-400", icon: TrendingUp, border: "border-violet-500/30" },
          ].map((s) => (
            <div key={s.label} className={`bg-slate-900 border ${s.border} rounded-xl p-4 text-center`}>
              <s.icon className={`w-5 h-5 mx-auto mb-2 ${s.color}`} />
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {(["pending", "approved", "rejected", "all"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "primary" : "ghost"}
              size="sm"
              onClick={() => setFilter(f)}
              className="text-xs"
            >
              {statusLabels[f] || "الكل"}
            </Button>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
            <AlertTriangle className="w-4 h-4" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="py-16 text-center text-slate-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-emerald-500" />
              <p>لا توجد طلبات</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((p) => (
              <div key={p.id} className={`rounded-xl border p-5 ${p.status === "pending" ? "bg-amber-950/20 border-amber-500/20" : "bg-slate-900 border-slate-800"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-lg">{p.user.name || p.user.email}</h3>
                      <Badge variant={p.status === "approved" ? "success" : p.status === "rejected" ? "danger" : "warning"}>
                        {statusLabels[p.status]}
                      </Badge>
                      {p.transferPhoto && (
                        <Badge variant="default">
                          <Image className="w-3 h-3 ml-1" />
                          صورة مرفقة
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="bg-slate-800/50 rounded-lg p-3">
                        <p className="text-slate-500 text-xs mb-1">الباقة</p>
                        <p className="font-semibold">{p.plan}</p>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-3">
                        <p className="text-slate-500 text-xs mb-1">المبلغ</p>
                        <p className="font-semibold text-emerald-400">${p.amount}</p>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-3">
                        <p className="text-slate-500 text-xs mb-1">الفودافون</p>
                        <p className="font-semibold dir-ltr text-right">{p.phone}</p>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-3">
                        <p className="text-slate-500 text-xs mb-1">التاريخ</p>
                        <p className="font-semibold text-xs">{new Date(p.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                    {p.transferPhoto && (
                      <div className="mt-3">
                        <a href={p.transferPhoto} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1">
                          <Image className="w-3 h-3" />
                          عرض صورة التحويل
                        </a>
                      </div>
                    )}
                    <p className="text-xs text-slate-600 mt-2 font-mono">{p.id}</p>
                  </div>
                  {p.status === "pending" && (
                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 whitespace-nowrap"
                        onClick={() => handleAction(p.id, "approve")}
                        disabled={actionLoading === p.id + "approve"}
                      >
                        {actionLoading === p.id + "approve" ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        تفعيل
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleAction(p.id, "reject")}
                        disabled={actionLoading === p.id + "reject"}
                      >
                        {actionLoading === p.id + "reject" ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        رفض
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
