import { describe, expect, it } from "vitest";
import { buildActiveSubscriptionData, getWebhookSubscriptionAction } from "../src/lib/subscription-core";

describe("subscription core", () => {
  it("maps successful payment events to activation", () => {
    expect(getWebhookSubscriptionAction("PAYMENT.CAPTURE.COMPLETED")).toBe("activate");
    expect(getWebhookSubscriptionAction("checkout.session.completed")).toBe("activate");
  });

  it("maps failed payment events to suspension", () => {
    expect(getWebhookSubscriptionAction("PAYMENT.CAPTURE.DENIED")).toBe("suspend");
    expect(getWebhookSubscriptionAction("invoice.payment_failed")).toBe("suspend");
  });

  it("builds an active subscription payload with provider metadata", () => {
    const result = buildActiveSubscriptionData("business", "paypal", {
      paypalOrderId: "ORDER-1",
      paypalSubscriptionId: "SUB-1",
    });

    expect(result.plan).toBe("business");
    expect(result.status).toBe("active");
    expect(result.provider).toBe("paypal");
    expect(result.paypalOrderId).toBe("ORDER-1");
  });
});
