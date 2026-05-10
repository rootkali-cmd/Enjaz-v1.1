export type SubscriptionProvider = "manual" | "stripe" | "paypal";
export type WebhookSubscriptionAction = "activate" | "suspend" | "ignore";

const ACTIVATE_EVENTS = new Set([
  "checkout.session.completed",
  "PAYMENT.CAPTURE.COMPLETED",
  "BILLING.SUBSCRIPTION.ACTIVATED",
]);

const SUSPEND_EVENTS = new Set([
  "invoice.payment_failed",
  "PAYMENT.CAPTURE.DENIED",
  "PAYMENT.CAPTURE.REFUNDED",
  "PAYMENT.CAPTURE.REVERSED",
  "BILLING.SUBSCRIPTION.SUSPENDED",
  "BILLING.SUBSCRIPTION.CANCELLED",
  "BILLING.SUBSCRIPTION.EXPIRED",
  "BILLING.SUBSCRIPTION.PAYMENT.FAILED",
]);

export function getWebhookSubscriptionAction(eventType: string): WebhookSubscriptionAction {
  if (ACTIVATE_EVENTS.has(eventType)) return "activate";
  if (SUSPEND_EVENTS.has(eventType)) return "suspend";
  return "ignore";
}

export function buildActiveSubscriptionData(
  plan: string,
  provider: SubscriptionProvider,
  meta?: {
    stripeCustomerId?: string | null;
    stripeSubscriptionId?: string | null;
    paypalOrderId?: string | null;
    paypalSubscriptionId?: string | null;
  },
) {
  const currentPeriodStart = new Date();
  const currentPeriodEnd = new Date(currentPeriodStart);
  currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

  return {
    plan,
    status: "active",
    provider,
    currentPeriodStart,
    currentPeriodEnd,
    suspendedReason: null,
    stripeCustomerId: meta?.stripeCustomerId || null,
    stripeSubscriptionId: meta?.stripeSubscriptionId || null,
    paypalOrderId: meta?.paypalOrderId || null,
    paypalSubscriptionId: meta?.paypalSubscriptionId || null,
  };
}

export function buildSuspendedSubscriptionData(reason: string) {
  return {
    status: "expired",
    currentPeriodEnd: new Date(),
    suspendedReason: reason,
  };
}

export function getEffectivePlan(subscription?: { plan?: string | null; status?: string | null } | null) {
  if (!subscription) return "free";
  return subscription.status === "active" ? (subscription.plan || "free") : "free";
}
