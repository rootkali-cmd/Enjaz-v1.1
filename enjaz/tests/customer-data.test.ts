import { describe, expect, it } from "vitest";
import { decryptCustomerText, encryptCustomerText } from "../src/lib/customer-data";

describe("customer data encryption", () => {
  it("encrypts and decrypts customer data without losing the original value", () => {
    const encrypted = encryptCustomerText("01012345678", "test-secret-key");

    expect(encrypted).not.toBe("01012345678");
    expect(encrypted.startsWith("enc:v1:")).toBe(true);
    expect(decryptCustomerText(encrypted, "test-secret-key")).toBe("01012345678");
  });

  it("returns plain text as-is for legacy values", () => {
    expect(decryptCustomerText("legacy@example.com", "test-secret-key")).toBe("legacy@example.com");
  });
});
