import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";

const ADMIN_SECRET = process.env.ADMIN_SECRET || "enjaz-super-secret-key";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "enjaz-admin-2026";

export async function POST(req: NextRequest) {
  try {
    const { username, password, secret } = await req.json();

    if (secret !== ADMIN_SECRET) {
      logger.warn("Admin login attempt: invalid secret", { ip: req.headers.get("x-forwarded-for") });
      return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
    }

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      logger.warn("Admin login attempt: wrong credentials", { username });
      return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 401 });
    }

    const sessionToken = Buffer.from(`${ADMIN_USERNAME}:${Date.now()}:${ADMIN_SECRET}`).toString("base64");

    logger.info("Admin logged in", { username });

    return NextResponse.json({ token: sessionToken, username: ADMIN_USERNAME });
  } catch (err) {
    logger.error("Admin login error", { error: String(err) });
    return NextResponse.json({ error: "خطأ في السيرفر" }, { status: 500 });
  }
}