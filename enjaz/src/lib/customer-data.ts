import crypto from "crypto";

const ENCRYPTION_PREFIX = "enc:v1:";

function normalizeSecret(secret?: string) {
  const baseSecret = secret || process.env.CUSTOMER_DATA_ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET || "";
  if (!baseSecret) return "";
  return crypto.createHash("sha256").update(baseSecret).digest();
}

export function encryptCustomerText(value?: string | null, secret?: string) {
  if (!value) return value || null;

  const key = normalizeSecret(secret);
  if (!key) return value;

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${ENCRYPTION_PREFIX}${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptCustomerText(value?: string | null, secret?: string) {
  if (!value) return value || null;
  if (!value.startsWith(ENCRYPTION_PREFIX)) return value;

  const key = normalizeSecret(secret);
  if (!key) return value;

  const payload = value.slice(ENCRYPTION_PREFIX.length).split(":");
  if (payload.length !== 3) return value;

  const [ivPart, tagPart, encryptedPart] = payload;
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivPart, "base64"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedPart, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
