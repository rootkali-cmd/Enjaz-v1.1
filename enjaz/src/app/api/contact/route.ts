import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { encryptCustomerText } from "@/lib/customer-data";

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "جميع الحقول مطلوبة" }, { status: 400 });
    }

    await prisma.contactMessage.create({
      data: {
        name,
        email: encryptCustomerText(email) || "",
        message: encryptCustomerText(message) || "",
      },
    });

    logger.info("Contact message received", { email, name });

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error("Contact API error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
