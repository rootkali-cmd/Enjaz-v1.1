import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { createPayPalOrder } from "@/lib/paypal";
import { getPlanPrice, PLANS } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const { planId } = await req.json();
    const plan = PLANS.find((item) => item.id === planId);
    const amount = getPlanPrice(planId);

    if (!plan || !amount) {
      return NextResponse.json({ error: "الخطة غير صالحة" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });

    if (!user) {
      return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
    }

    const returnUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/dashboard/payment?plan=${planId}&paypal=success`;
    const cancelUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/dashboard/payment?plan=${planId}&paypal=cancel`;

    const draftPayment = await prisma.payment.create({
      data: {
        userId: user.id,
        plan: planId,
        amount,
        provider: "paypal",
        providerStatus: "order_created",
        customerName: user.name || null,
        phone: "",
      },
    });

    const order = await createPayPalOrder({
      orderId: draftPayment.id,
      planName: plan.name,
      amount,
      customerName: user.name || undefined,
      customerEmail: user.email,
      returnUrl,
      cancelUrl,
    });

    const approvalUrl = order.links?.find((link: any) => link.rel === "approve")?.href;

    await prisma.payment.update({
      where: { id: draftPayment.id },
      data: {
        externalOrderId: order.id,
        providerStatus: order.status || "created",
      },
    });

    logger.info("PayPal order created", { userId: user.id, planId, orderId: order.id });

    return NextResponse.json({
      orderId: order.id,
      approvalUrl,
    });
  } catch (err) {
    logger.error("PayPal create order error", { error: String(err) });
    return NextResponse.json({ error: "تعذر إنشاء طلب PayPal" }, { status: 500 });
  }
}
