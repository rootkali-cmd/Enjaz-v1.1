import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { verifyPayPalWebhookSignature } from "@/lib/paypal";
import { activateSubscription, suspendSubscriptionByPayPalSubscriptionId, suspendSubscriptionByUserId } from "@/lib/subscription-service";
import { getWebhookSubscriptionAction } from "@/lib/subscription-core";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const isValid = await verifyPayPalWebhookSignature(req.headers, body);

    if (!isValid) {
      logger.warn("Invalid PayPal webhook signature");
      return NextResponse.json({ error: "invalid signature" }, { status: 400 });
    }

    const eventType = body.event_type || "";
    const action = getWebhookSubscriptionAction(eventType);
    const resource = body.resource || {};

    if (action === "activate") {
      const referenceId = resource.custom_id || resource.invoice_id;
      const payment = referenceId ? await prisma.payment.findFirst({ where: { id: referenceId } }) : null;

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: "approved",
            providerStatus: eventType,
            paidAt: new Date(),
            reviewedAt: new Date(),
            externalOrderId: resource.supplementary_data?.related_ids?.order_id || payment.externalOrderId,
          },
        });

        await activateSubscription(payment.userId, payment.plan, "paypal", {
          paypalOrderId: resource.supplementary_data?.related_ids?.order_id || payment.externalOrderId || null,
          paypalSubscriptionId: resource.billing_agreement_id || resource.id || null,
        });
      }
    }

    if (action === "suspend") {
      if (resource.id && eventType.startsWith("BILLING.SUBSCRIPTION")) {
        await suspendSubscriptionByPayPalSubscriptionId(resource.id, eventType);
      } else {
        const referenceId = resource.custom_id || resource.invoice_id;
        const payment = referenceId ? await prisma.payment.findFirst({ where: { id: referenceId } }) : null;

        if (payment) {
          await prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: "rejected",
              providerStatus: eventType,
              reviewedAt: new Date(),
            },
          });
          await suspendSubscriptionByUserId(payment.userId, eventType);
        }
      }
    }

    logger.info("PayPal webhook processed", { eventType, action });

    return NextResponse.json({ received: true });
  } catch (err) {
    logger.error("PayPal webhook error", { error: String(err) });
    return NextResponse.json({ error: "webhook error" }, { status: 500 });
  }
}
