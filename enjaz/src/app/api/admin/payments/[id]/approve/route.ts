import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { verifyAdminToken } from "@/lib/admin-auth";
import { activateSubscription } from "@/lib/subscription-service";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = req.headers.get("authorization");
    if (!verifyAdminToken(auth)) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    const { id } = await params;

    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) {
      return NextResponse.json({ error: "الدفع غير موجود" }, { status: 404 });
    }

    if (payment.status !== "pending") {
      return NextResponse.json({ error: "الدفع تمت مراجعته" }, { status: 400 });
    }

    await prisma.payment.update({
      where: { id },
      data: { status: "approved", reviewedAt: new Date() },
    });

    await activateSubscription(payment.userId, payment.plan, "manual");

    logger.info("Payment approved via admin", { paymentId: id, plan: payment.plan });

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error("Admin approve error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
