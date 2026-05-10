import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, TrendingUp, Target, Calendar, Lightbulb, ListTodo, ArrowLeft, Sparkles, MessageSquare, ShoppingBag, Megaphone } from "lucide-react";
import Link from "next/link";
import { APP_MODULES } from "@/lib/app-structure";

const toneLabels: Record<string, string> = {
  professional: "احترافية", friendly: "ودية", egyptian: "مصرية", khaleeji: "خليجية",
  youth: "شبابية", luxury: "فاخرة", simple: "بسيطة", bold: "جريئة",
};

const typeLabels: Record<string, string> = {
  facebook_post: "بوست فيسبوك", instagram_caption: "كابشن إنستجرام",
  reel_script: "ريلز", ad: "إعلان ممول", weekly_plan: "خطة أسبوعية",
  content_ideas: "أفكار محتوى", customer_reply: "رد عميل", product_description: "وصف منتج",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    include: { businesses: true, subscription: true },
  });

  const [totalGenerations, recentGenerations, todayGenerations, totalContacts, activeContacts, pendingTasks, doneTasks, replyCount, inboxCount] = await Promise.all([
    prisma.generation.count({ where: { userId: user!.id } }),
    prisma.generation.findMany({
      where: { userId: user!.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.generation.count({
      where: {
        userId: user!.id,
        createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    }),
    prisma.contact.count({ where: { userId: user!.id } }),
    prisma.contact.count({ where: { userId: user!.id, status: "active" } }),
    prisma.task.count({ where: { userId: user!.id, status: { not: "done" } } }),
    prisma.task.count({ where: { userId: user!.id, status: "done" } }),
    prisma.customerReply.count({ where: { userId: user!.id } }),
    prisma.businessInboxItem.count({ where: { userId: user!.id } }),
  ]);

  const business = user?.businesses[0];
  const goal = business?.goal || null;
  const goalLabel: Record<string, string> = {
    sales: "زيادة المبيعات", followers: "زيادة المتابعين", whatsapp: "رسائل واتساب",
    bookings: "الحجوزات", visits: "زيارات المحل",
  };

  const kpiCards = [
    { label: "توليدات اليوم", value: todayGenerations, icon: Sparkles, color: "from-blue-500 to-blue-600", href: "/dashboard/history" },
    { label: "إجمالي التوليدات", value: totalGenerations, icon: FileText, color: "from-emerald-500 to-emerald-600", href: "/dashboard/history" },
    { label: "جهات الاتصال", value: totalContacts, sub: `${activeContacts} نشط`, icon: MessageSquare, color: "from-violet-500 to-violet-600", href: "/dashboard/contacts" },
    { label: "المهام", value: pendingTasks, sub: `${doneTasks} تمت`, icon: ListTodo, color: "from-amber-500 to-amber-600", href: "/dashboard/tasks" },
  ];

  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const weeklyPlanSeed = recentGenerations.find((item) => item.contentType === "weekly_plan");
  const weeklyIdeas = weeklyPlanSeed
    ? weeklyPlanSeed.content.split("\n").filter(Boolean).slice(0, 7).map((line, index) => ({
        day: `اليوم ${index + 1}`,
        idea: line.replace(/^\d+\.\s*/, ""),
      }))
    : [
        { day: "اليوم 1", idea: "منشور تعريف بالمشروع" },
        { day: "اليوم 2", idea: "محتوى تعليمي أو نصائح" },
        { day: "اليوم 3", idea: "عرض أو خصم" },
      ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">مرحباً، {user?.name || "عزيزي"}</h1>
          <p className="text-muted-foreground mt-1">{today}</p>
        </div>
        <Link href="/dashboard/create">
          <Button><Sparkles className="w-4 h-4" /> محتوى جديد</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => (
          <Link key={k.label} href={k.href}>
            <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer overflow-hidden">
              <div className={`h-1 bg-gradient-to-r ${k.color}`} />
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${k.color} flex items-center justify-center text-white`}>
                    <k.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{k.label}</p>
                    <p className="text-xl font-bold">{k.value}</p>
                    {k.sub && <p className="text-xs text-muted-foreground">{k.sub}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {APP_MODULES.map((module) => (
          <Card key={module.id}>
            <CardContent className="pt-5">
              <p className="font-semibold mb-1">{module.title}</p>
              <p className="text-sm text-muted-foreground mb-3">{module.desc}</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {module.items.slice(0, 3).map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <CardTitle>خطة الأسبوع</CardTitle>
              </div>
              <Link href="/dashboard/create" className="text-sm text-primary hover:underline flex items-center gap-1">
                توليد خطة <ArrowLeft className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {weeklyIdeas.map((w) => (
                <div key={w.day} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <span className="text-xs font-medium text-primary min-w-[50px]">{w.day}</span>
                  <div className="h-1.5 w-1.5 rounded-full bg-primary/40" />
                  <span className="text-sm text-muted-foreground">{w.idea}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {goal && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-accent" />
                  <CardTitle>هدف الشهر</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20">
                  <p className="text-lg font-bold text-accent">{goalLabel[goal] || goal}</p>
                  <p className="text-xs text-muted-foreground mt-1">كل المحتوى يتجه لتحقيق هذا الهدف</p>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <CardTitle>اقتراح ذكي</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-sm font-medium text-amber-800">
                  {pendingTasks > 0
                    ? "عندك مهام pending — أنجزها أولاً"
                    : totalGenerations === 0
                    ? "ابدأ بتوليد أول محتوى لمشروعك"
                    : inboxCount > 0
                    ? "راجع Inbox العملاء وشاهد أين تحتاج الأتمتة تدخلًا"
                    : replyCount === 0
                    ? "أضف 3 ردود جاهزة للأسئلة المتكررة لتسريع واتساب"
                    : "جهز عرض نهاية الأسبوع"}
                </p>
              </div>
              <Link href="/dashboard/create" className="block mt-3">
                <Button variant="outline" className="w-full" size="sm"><Sparkles className="w-4 h-4" /> نفّذ الاقتراح</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <CardTitle>آخر المحتوى</CardTitle>
              </div>
              <Link href="/dashboard/history" className="text-sm text-primary hover:underline flex items-center gap-1">
                عرض الكل <ArrowLeft className="w-3 h-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentGenerations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">لم تقم بتوليد أي محتوى بعد</p>
                <Link href="/dashboard/create"><Button>ابدأ التوليد</Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentGenerations.map((g) => (
                  <div key={g.id} className="p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded">
                          {typeLabels[g.contentType] || g.contentType}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {toneLabels[g.tone] || g.tone}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(g.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{g.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-amber-500" />
              <CardTitle>مهام اليوم</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {pendingTasks === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">لا توجد مهام pending</p>
                <Link href="/dashboard/tasks"><Button variant="outline">إضافة مهمة</Button></Link>
              </div>
            ) : (
              <div className="space-y-2">
                {Array.from({ length: Math.min(pendingTasks, 5) }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <div className="w-4 h-4 rounded border-2 border-muted-foreground/30" />
                    <span className="text-sm text-muted-foreground">مهمة {i + 1}</span>
                  </div>
                ))}
                <Link href="/dashboard/tasks" className="block text-sm text-primary hover:underline mt-2 text-center">
                  عرض الكل
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
