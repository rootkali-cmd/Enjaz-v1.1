import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { capturePayPalOrder } from "@/lib/paypal";
import { activateSubscription } from "@/lib/subscription-service";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const { orderId, planId } = await req.json();
    if (!orderId || !planId) {
      return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });

    if (!user) {
      return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
    }

    const existingPayment = await prisma.payment.findFirst({
      where: {
        userId: user.id,
        externalOrderId: orderId,
      },
    });

    if (existingPayment?.status === "approved") {
      return NextResponse.json({ success: true, alreadyCaptured: true });
    }

    const capture = await capturePayPalOrder(orderId);
    const captureId = capture.purchase_units?.[0]?.payments?.captures?.[0]?.id || null;
    const status = capture.status || "COMPLETED";

    await prisma.payment.updateMany({
      where: {
        userId: user.id,
        externalOrderId: orderId,
      },
      data: {
        status: status === "COMPLETED" ? "approved" : "pending",
        providerStatus: status,
        reviewedAt: status === "COMPLETED" ? new Date() : null,
        paidAt: status === "COMPLETED" ? new Date() : null,
        reviewedBy: captureId,
      },
    });

    if (status === "COMPLETED") {
      await activateSubscription(user.id, planId, "paypal", {
        paypalOrderId: orderId,
      });
    }

    logger.info("PayPal capture completed", { userId: user.id, planId, orderId, status });

    return NextResponse.json({ success: true, status });
  } catch (err) {
    logger.error("PayPal capture error", { error: String(err) });
    return NextResponse.json({ error: "تعذر تأكيد الدفع" }, { status: 500 });
  }
}
