import { beforeEach, describe, expect, it } from "vitest";
import { buildSupabaseWhereParams, getSupabaseApiConfig } from "../src/lib/supabase-rest";

describe("supabase-rest", () => {
  beforeEach(() => {
    process.env.SUPABASE_URL = "https://demo-project.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
  });

  it("builds query params for supported where operators", () => {
    const params = buildSupabaseWhereParams({
      userId: "user_123",
      status: { not: "done" },
      createdAt: { gte: new Date("2026-05-01T00:00:00.000Z") },
      externalOrderId: { startsWith: "PAY-" },
      businessId: null,
    });

    expect(params.get("userId")).toBe("eq.user_123");
    expect(params.get("status")).toBe("neq.done");
    expect(params.get("createdAt")).toBe("gte.2026-05-01T00:00:00.000Z");
    expect(params.get("externalOrderId")).toBe("like.PAY-%");
    expect(params.get("businessId")).toBe("is.null");
  });

  it("prefers server API credentials", () => {
    expect(getSupabaseApiConfig()).toEqual({
      baseUrl: "https://demo-project.supabase.co/rest/v1",
      apiKey: "service-role-key",
    });
  });
});
