import { describe, expect, it } from "vitest";
import { APP_MODULES, DEMO_CONTENT_OPTIONS } from "../src/lib/app-structure";

describe("app structure", () => {
  it("presents the platform as clear modules instead of scattered tools", () => {
    expect(APP_MODULES.map((item) => item.id)).toEqual([
      "dashboard",
      "content_studio",
      "content_calendar",
      "campaigns_offers",
      "customers_replies",
      "brand_voice",
    ]);
  });

  it("keeps customer replies and WhatsApp under one customer module", () => {
    const customersModule = APP_MODULES.find((item) => item.id === "customers_replies");

    expect(customersModule?.items).toContain("قوالب الردود");
    expect(customersModule?.items).toContain("واتساب و Inbox العملاء");
  });

  it("keeps ad creation under one unified helper", () => {
    const campaignsModule = APP_MODULES.find((item) => item.id === "campaigns_offers");

    expect(campaignsModule?.items).toContain("مساعد الإعلانات");
    expect(campaignsModule?.items).not.toContain("إعلان ممول");
    expect(campaignsModule?.items).not.toContain("إعلانات ممولة");
  });

  it("offers a concise public demo selection", () => {
    expect(DEMO_CONTENT_OPTIONS.length).toBeGreaterThanOrEqual(3);
  });
});
