import { prisma } from "@/lib/prisma";
import { buildActiveSubscriptionData, buildSuspendedSubscriptionData, SubscriptionProvider } from "@/lib/subscription-core";
import { logger } from "@/lib/logger";

export async function activateSubscription(
  userId: string,
  plan: string,
  provider: SubscriptionProvider,
  meta?: {
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string | null;
    paypalOrderId?: string | null;
    paypalSubscriptionId?: string | null;
  },
) {
  const data = buildActiveSubscriptionData(plan, provider, meta);

  const subscription = await prisma.subscription.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      ...data,
    },
  });

  logger.info("Subscription activated", { userId, plan, provider });

  return subscription;
}

export async function suspendSubscriptionByUserId(userId: string, reason: string) {
  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (!existing) return null;

  const subscription = await prisma.subscription.update({
    where: { userId },
    data: buildSuspendedSubscriptionData(reason),
  });

  logger.warn("Subscription suspended", { userId, reason });

  return subscription;
}

export async function suspendSubscriptionByStripeId(stripeSubscriptionId: string, reason: string) {
  const existing = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId },
  });

  if (!existing) return null;
  return suspendSubscriptionByUserId(existing.userId, reason);
}

export async function suspendSubscriptionByPayPalSubscriptionId(paypalSubscriptionId: string, reason: string) {
  const existing = await prisma.subscription.findUnique({
    where: { paypalSubscriptionId },
  });

  if (!existing) return null;
  return suspendSubscriptionByUserId(existing.userId, reason);
}
