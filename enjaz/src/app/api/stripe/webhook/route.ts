import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { activateSubscription, suspendSubscriptionByStripeId } from "@/lib/subscription-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const sig = req.headers.get("stripe-signature") || "";

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      logger.warn("Stripe webhook secret not configured");
      return NextResponse.json({ error: "not configured" }, { status: 501 });
    }

    const Stripe = await import("stripe").then((m) => m.default || m);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
    let event: any;

    try {
      event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      logger.error("Stripe webhook signature error", { error: String(err) });
      return NextResponse.json({ error: "invalid signature" }, { status: 400 });
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan || "starter";

        if (userId) {
          await activateSubscription(userId, plan, "stripe", {
            stripeCustomerId: session.customer ?? "",
            stripeSubscriptionId: session.subscription ?? "",
          });
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object;
        const subId = invoice.subscription;
        if (subId) {
          await suspendSubscriptionByStripeId(subId, "stripe_payment_failed");
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    logger.error("Stripe webhook error", { error: String(err) });
    return NextResponse.json({ error: "webhook error" }, { status: 500 });
  }
}
