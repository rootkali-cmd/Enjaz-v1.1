import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { logger } from "@/lib/logger";
import { getDatabaseSetupMessage, hasPlaceholderDatabaseUrl } from "@/lib/database-status";
import { LayoutDashboard, FileText, History, Building2, Users, ListTodo, LogOut, Sparkles, Palette, MessageSquare, CalendarDays, Tag, Megaphone, Target, TrendingUp, Video, CreditCard, Inbox, Database, AlertTriangle } from "lucide-react";

const sidebarLinks = [
  { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/dashboard/create", label: "إنشاء محتوى", icon: FileText },
  { href: "/dashboard/calendar", label: "تقويم المحتوى", icon: CalendarDays },
  { href: "/dashboard/history", label: "السجل", icon: History },
  { href: "/dashboard/offers", label: "مولّد العروض", icon: Tag },
  { href: "/dashboard/ads", label: "مساعد الإعلانات", icon: Megaphone },
  { href: "/dashboard/leads", label: "العملاء المحتملين", icon: Target },
  { href: "/dashboard/growth", label: "أفكار نمو", icon: TrendingUp },
  { href: "/dashboard/video-ads", label: "Video Ad Studio", icon: Video },
  { href: "/dashboard/brand", label: "هوية البراند", icon: Palette },
  { href: "/dashboard/billing", label: "الباقات", icon: CreditCard },
  { href: "/dashboard/replies", label: "العملاء والردود", icon: MessageSquare },
  { href: "/dashboard/inbox", label: "Inbox العملاء", icon: Inbox },
  { href: "/dashboard/contacts", label: "جهات الاتصال", icon: Users },
  { href: "/dashboard/tasks", label: "المهام", icon: ListTodo },
  { href: "/dashboard/business", label: "مشروعي", icon: Building2 },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      include: { subscription: true },
    });

    if (user && !user.onboardingComplete) redirect("/onboarding");

    const [totalGenerations, totalContacts, pendingTasks] = await Promise.all([
      prisma.generation.count({ where: { userId: user!.id } }),
      prisma.contact.count({ where: { userId: user!.id } }),
      prisma.task.count({ where: { userId: user!.id, status: { not: "done" } } }),
    ]);

    return (
      <div className="h-screen flex bg-muted overflow-hidden">
        <aside className="hidden md:flex w-64 flex-col border-l border-border bg-white shrink-0">
          <div className="p-6 border-b border-border shrink-0">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              <span className="text-lg font-bold">ENJAZ</span>
            </Link>
          </div>
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {sidebarLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <link.icon className="w-4 h-4 shrink-0" />
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-border shrink-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-sm font-semibold text-primary">
                  {user?.name?.charAt(0) || "U"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {totalGenerations} توليدة | {totalContacts} جهة | {pendingTasks} مهام
                </p>
              </div>
            </div>
            <Link
              href="/api/auth/signout"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              تسجيل خروج
            </Link>
          </div>
        </aside>
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-white flex items-center px-6 gap-4 shrink-0">
            <div className="flex-1" />
            <Link
              href="/dashboard/create"
              className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark transition-colors"
            >
              + محتوى جديد
            </Link>
          </header>
          <main className="flex-1 p-6 overflow-y-auto">{children}</main>
        </div>
      </div>
    );
  } catch (error) {
    logger.error("Dashboard layout database error", {
      error: error instanceof Error ? error.message : String(error),
      placeholderUrl: hasPlaceholderDatabaseUrl(),
    });

    return (
      <div className="min-h-screen bg-muted p-6 flex items-center justify-center">
        <Card className="max-w-2xl w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <Database className="w-6 h-6 text-amber-700" />
              </div>
              <div>
                <CardTitle>قاعدة البيانات غير جاهزة</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  التطبيق لم يتمكن من الاتصال بـ Supabase، لذلك أوقفنا الانهيار وعرضنا التشخيص بدل Runtime Error.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{getDatabaseSetupMessage(error)}</span>
            </div>
            <div className="rounded-lg bg-slate-950 p-4 text-xs text-slate-200 whitespace-pre-wrap" dir="ltr">
SUPABASE_URL=https://&lt;project-ref&gt;.supabase.co
SUPABASE_SERVICE_ROLE_KEY=&lt;your-service-role-key&gt;
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-dark transition-colors"
              >
                أعد المحاولة
              </Link>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-lg border-2 border-border px-4 text-sm font-medium hover:bg-white transition-colors"
              >
                العودة لتسجيل الدخول
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
}
