import { describe, expect, it } from "vitest";
import { getUserFriendlyErrorMessage } from "../src/lib/api-errors";

describe("api errors", () => {
  it("returns a user-friendly onboarding message for unknown failures", () => {
    expect(getUserFriendlyErrorMessage("onboarding")).toContain("تعذر إكمال تهيئة مشروعك");
  });

  it("keeps explicit business messages when they exist", () => {
    expect(getUserFriendlyErrorMessage("onboarding", "اسم المشروع مطلوب")).toBe("اسم المشروع مطلوب");
  });
});
