import { describe, expect, it } from "vitest";
import { buildMarketingPrompt, ENJAZ_SYSTEM_PROMPT } from "../src/lib/ai-prompts";

describe("ai prompts", () => {
  it("pushes the model toward precise and human output instead of generic filler", () => {
    expect(ENJAZ_SYSTEM_PROMPT).toContain("لا تكتب كلاما عاما");
    expect(ENJAZ_SYSTEM_PROMPT).toContain("تصرف كخبير تسويق");
  });

  it("injects business and brand context into the generation prompt", () => {
    const prompt = buildMarketingPrompt({
      action: "generate",
      body: {
        businessName: "إنجاز كلينك",
        businessType: "clinic",
        description: "عيادة جلدية",
        targetAudience: "نساء 25-40",
        productService: "جلسات نضارة",
        offers: "خصم 20%",
        city: "الرياض",
        contentType: "ad",
        tone: "friendly",
        platform: "instagram",
        objective: "sales",
        contentLength: "medium",
      },
      brandProfile: {
        tone: "friendly",
        dialect: "khaleeji",
        customerCalling: "أهلنا",
        preferredCta: "احجزي الآن",
        keywords: "ثقة، عناية، نتيجة",
        bannedWords: "رخيص",
      },
    });

    expect(prompt).toContain("إنجاز كلينك");
    expect(prompt).toContain("احجزي الآن");
    expect(prompt).toContain("رخيص");
  });
});
