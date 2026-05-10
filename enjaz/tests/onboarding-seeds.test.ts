import { describe, expect, it } from "vitest";
import { buildOnboardingSeeds } from "../src/lib/onboarding-seeds";

describe("onboarding seeds", () => {
  it("creates immediate value after onboarding", () => {
    const seeds = buildOnboardingSeeds({
      businessName: "عيادة إنجاز",
      businessType: "clinic",
      country: "السعودية",
      audience: "نساء 25-40",
      product: "جلسات نضارة",
      goal: "sales",
      tone: "friendly",
    });

    expect(seeds.replies).toHaveLength(3);
    expect(seeds.generations).toHaveLength(3);
    expect(seeds.brandVoice.preferredCta).toBeTruthy();
  });
});
