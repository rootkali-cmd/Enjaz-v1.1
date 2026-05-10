"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Sparkles, ArrowLeft, Clock, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Plan {
  id: string;
  name: string;
  price: number;
  priceLabel: string;
  generations: number;
  popular: boolean;
  features: readonly string[];
}

interface PlanFeatures {
  [key: string]: {
    videoAdScript: boolean;
    videoAdPrompt: boolean;
    shotList: boolean;
    voiceover: boolean;
    caption: boolean;
    hashtags: boolean;
    brandVoice: boolean;
    contentCalendar: boolean;
    crm: boolean;
    adsAssistant: boolean;
    pdfExport: boolean;
    reports: boolean;
    customerDataEncryption: boolean;
    humanAiReplies: boolean;
    paypalCheckout: boolean;
    businessInbox: boolean;
    whatsappAutomation: boolean;
    cyberSecurityBadge: boolean;
    adScriptLimit: number;
    adScriptGenerations: number;
  };
}

interface RecentPayment {
  id: string;
  plan: string;
  amount: number;
  status: string;
  createdAt: string;
}

interface Props {
  plans: readonly Plan[];
  featureLabels: Record<string, string>;
  currentPlan: string;
  planFeatures: PlanFeatures;
  pendingPayments: number;
  recentPayments: RecentPayment[];
}

const planOrder = ["free", "starter", "pro", "business"];

export default function BillingClient({ plans, featureLabels, currentPlan, planFeatures, pendingPayments, recentPayments }: Props) {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  function selectPlan(planId: string) {
    if (planId === currentPlan) return;
    if (planId === "free") return;
    setSelectedPlan(planId);
    router.push(`/dashboard/payment?plan=${planId}`);
  }

  const featureKeys = [
    "videoAdScript", "videoAdPrompt", "shotList", "voiceover", "caption",
    "hashtags", "brandVoice", "contentCalendar", "crm", "adsAssistant", "pdfExport", "reports",
    "customerDataEncryption", "humanAiReplies", "paypalCheckout", "businessInbox", "whatsappAutomation", "cyberSecurityBadge",
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">الباقات والأسعار</h1>
        <p className="text-muted-foreground mt-1">اختر الباقة المناسبة لمشروعك</p>
      </div>

      {pendingPayments > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-600" />
            <div>
              <p className="font-medium text-amber-800">لديك {pendingPayments} طلب دفع قيد المراجعة</p>
              <p className="text-sm text-amber-600">سيتم تفعيل الباقة فور مراجعة الطلب</p>
            </div>
          </div>
          <Link href="/admin">
            <Button variant="outline" size="sm">عرض الطلبات</Button>
          </Link>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {planOrder.map((planId) => {
          const plan = plans.find((p) => p.id === planId);
          if (!plan) return null;
          const features = planFeatures[planId] || planFeatures.free;
          const isCurrent = planId === currentPlan;
          const isPopular = plan.popular;

          return (
            <motion.div
              key={planId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative rounded-xl border-2 ${isPopular ? "border-primary shadow-lg" : "border-border"} bg-white overflow-hidden`}
            >
              {isPopular && (
                <div className="bg-primary text-white text-center text-xs font-bold py-1.5">
                  <Sparkles className="w-3 h-3 inline-block ml-1" />
                  الأكثر طلباً
                </div>
              )}
              <div className="p-6">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold text-primary">{plan.price}</span>
                    {plan.price > 0 && <span className="text-muted-foreground text-sm"> $ / شهر</span>}
                  </div>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={isCurrent ? "outline" : isPopular ? "primary" : "secondary"}
                  disabled={isCurrent || planId === "free"}
                  onClick={() => selectPlan(planId)}
                >
                  {isCurrent ? "الباقة الحالية" : planId === "free" ? "مجاني" : "اشتراك"}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>مقارنة الباقات</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-right py-3 px-4 font-medium">الميزة</th>
                {planOrder.map((id) => {
                  const plan = plans.find((p) => p.id === id);
                  return (
                    <th key={id} className="text-center py-3 px-4 font-medium whitespace-nowrap">
                      {plan?.name || id}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {featureKeys.map((key) => (
                <tr key={key} className="border-b border-border hover:bg-muted/30">
                  <td className="py-3 px-4">{featureLabels[key] || key}</td>
                  {planOrder.map((planId) => {
                    const features = planFeatures[planId] || planFeatures.free;
                    const feat = features as Record<string, boolean | number>;
                    const val = feat[key];
                    const numVal = key === "adScriptLimit" ? feat.adScriptLimit : null;
                    return (
                      <td key={planId} className="text-center py-3 px-4">
                        {typeof val === "boolean" ? (
                          val ? (
                            <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-red-400 mx-auto" />
                          )
                        ) : (
                          <span className="text-xs">{numVal === -1 ? "∞" : numVal}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {recentPayments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>طلبات الدفع الأخيرة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-3">
                    {p.status === "pending" && <Clock className="w-4 h-4 text-amber-500" />}
                    {p.status === "approved" && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                    {p.status === "rejected" && <XCircle className="w-4 h-4 text-red-500" />}
                    <div>
                      <p className="font-medium text-sm">{p.plan}</p>
                      <p className="text-xs text-muted-foreground">{new Date(p.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">${p.amount}</span>
                    <Badge variant={p.status === "approved" ? "success" : p.status === "rejected" ? "danger" : "warning"}>
                      {p.status === "pending" ? "قيد المراجعة" : p.status === "approved" ? "تم التفعيل" : "مرفوض"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
