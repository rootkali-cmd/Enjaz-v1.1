import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export default async function HistoryPage({
  searchParams: searchParamsPromise,
}: {
  searchParams: Promise<{ page?: string; type?: string }>;
}) {
  const sp = await searchParamsPromise;
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const page = parseInt(sp.page || "1");
  const typeFilter = sp.type || "";
  const limit = 20;
  const skip = (page - 1) * limit;

  const where: any = { userId: session.user.id };
  if (typeFilter) where.contentType = typeFilter;

  const [generations, total] = await Promise.all([
    prisma.generation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: { business: { select: { name: true } } },
    }),
    prisma.generation.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const contentTypeLabels: Record<string, string> = {
    facebook_post: "بوست فيسبوك",
    instagram_caption: "كابشن إنستجرام",
    reel_script: "سكريبت ريلز",
    ad: "إعلان ممول",
    weekly_plan: "خطة أسبوعية",
    content_ideas: "أفكار محتوى",
    customer_reply: "ردود جاهزة",
    product_description: "وصف منتج",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">سجل المحتوى</h1>
        <p className="text-muted-foreground mt-1">كل المحتوى الذي قمت بتوليده سابقاً</p>
      </div>

      {generations.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-muted-foreground">لم تقم بتوليد أي محتوى بعد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {generations.map((g, i) => (
            <div key={g.id} className="animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge>{contentTypeLabels[g.contentType] || g.contentType}</Badge>
                    {g.business && (
                      <span className="text-xs text-muted-foreground">{g.business.name}</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(g.createdAt)}</span>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-4">{g.content}</p>
              </CardContent>
            </Card>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/dashboard/history?page=${p}${typeFilter ? `&type=${typeFilter}` : ""}`}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                p === page ? "bg-primary text-white" : "hover:bg-muted"
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
