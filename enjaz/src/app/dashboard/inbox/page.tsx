import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { decryptCustomerText } from "@/lib/customer-data";
import { PageTransition } from "@/components/ui/animations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function InboxPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const items = await prisma.businessInboxItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Inbox العملاء</h1>
          <p className="text-muted-foreground mt-1">كل ما يصل من واتساب يظهر هنا مع مسودة الرد الذكي</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>آخر الرسائل</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">لا توجد رسائل بعد.</p>
            ) : items.map((item) => (
              <div key={item.id} className="rounded-xl border border-border p-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">{item.customerName || "عميل واتساب"}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">{decryptCustomerText(item.customerPhone) || "Unknown"}</p>
                  </div>
                  <Badge variant={item.status === "resolved" ? "success" : item.status === "needs_review" ? "warning" : "default"}>
                    {item.status}
                  </Badge>
                </div>
                <div className="rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">{item.message}</div>
                {item.aiReplyDraft && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm whitespace-pre-wrap">
                    {item.aiReplyDraft}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
