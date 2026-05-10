import { logger } from "@/lib/logger";

const ADMIN_SECRET = process.env.ADMIN_SECRET || "";

export function verifyAdminToken(authHeader: string | null): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  try {
    const token = authHeader.slice(7);
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return false;
    return parts[2] === ADMIN_SECRET;
  } catch {
    return false;
  }
}
