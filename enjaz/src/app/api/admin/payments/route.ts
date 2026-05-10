import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { verifyAdminToken } from "@/lib/admin-auth";
import { decryptCustomerText } from "@/lib/customer-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get("authorization");
    if (!verifyAdminToken(auth)) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const [payments, pending, approved, rejected] = await Promise.all([
      prisma.payment.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.payment.count({ where: { status: "pending" } }),
      prisma.payment.count({ where: { status: "approved" } }),
      prisma.payment.count({ where: { status: "rejected" } }),
    ]);

    const totalRevenue = payments
      .filter((p) => p.status === "approved")
      .reduce((sum, p) => sum + p.amount, 0);

    logger.info("Admin fetched payments", { count: payments.length });

    return NextResponse.json({
      payments: payments.map((p) => ({
        id: p.id, userId: p.userId, plan: p.plan, amount: p.amount,
        phone: decryptCustomerText(p.phone) || "", status: p.status, createdAt: p.createdAt.toISOString(),
        transferPhoto: p.transferPhoto,
        user: { name: p.user.name, email: p.user.email },
      })),
      stats: { pending, approved, rejected, total: payments.length, totalRevenue },
    });
  } catch (err) {
    logger.error("Admin payments fetch error", { error: String(err) });
    return NextResponse.json({ error: "خطأ في السيرفر" }, { status: 500 });
  }
}
