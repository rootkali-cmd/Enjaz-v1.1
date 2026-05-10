import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PLANS, PLAN_FEATURES } from "@/lib/constants";
import BillingClient from "./BillingClient";
import { getEffectivePlan } from "@/lib/subscription-core";

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    include: { subscription: true },
  });

  const currentPlan = getEffectivePlan(user?.subscription);
  const pendingPayments = await prisma.payment.count({
    where: { userId: user!.id, status: "pending" },
  });

  const allPayments = await prisma.payment.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const featureLabels: Record<string, string> = {
    videoAdScript: "Video Ad Script Studio",
    videoAdPrompt: "Prompt للفيديو",
    shotList: "Shot List",
    voiceover: "Voiceover",
    caption: "Caption",
    hashtags: "Hashtags",
    brandVoice: "Brand Voice",
    contentCalendar: "تقويم المحتوى",
    crm: "Mini CRM",
    adsAssistant: "مساعد الإعلانات",
    pdfExport: "تصدير PDF",
    reports: "تقارير وتحليلات",
    customerDataEncryption: "تشفير بيانات العملاء",
    humanAiReplies: "ردود AI بشرية ودقيقة",
    paypalCheckout: "بوابة PayPal",
    businessInbox: "Inbox العملاء",
    whatsappAutomation: "أتمتة واتساب",
    cyberSecurityBadge: "ميزة الأمن السيبراني",
    adScriptLimit: "توليدات Video Ad",
  };

  return (
    <BillingClient
      plans={PLANS}
      featureLabels={featureLabels}
      currentPlan={currentPlan}
      planFeatures={PLAN_FEATURES}
      pendingPayments={pendingPayments}
      recentPayments={allPayments.map((p) => ({
        id: p.id,
        plan: p.plan,
        amount: p.amount,
        status: p.status,
        createdAt: p.createdAt.toISOString(),
      }))}
    />
  );
}
