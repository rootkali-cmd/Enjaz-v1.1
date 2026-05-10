import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { encryptCustomerText } from "@/lib/customer-data";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";

async function sendTelegramMessage(text: string, photoBase64?: string) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    logger.warn("Telegram not configured", { token: !!TELEGRAM_BOT_TOKEN, chatId: !!TELEGRAM_CHAT_ID });
    return;
  }

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        parse_mode: "HTML",
      }),
    });

    if (photoBase64) {
      const photoUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`;
      const base64Data = photoBase64.split(",")[1];
      const mimeType = photoBase64.split(";")[0].split(":")[1];
      const binary = atob(base64Data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });

      const formData = new FormData();
      formData.append("chat_id", TELEGRAM_CHAT_ID);
      formData.append("photo", blob, "transfer.jpg");

      await fetch(photoUrl, {
        method: "POST",
        body: formData,
      });
    }
  } catch (err) {
    logger.error("Telegram send error", { error: String(err) });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const body = await req.json();
    const { planId, amount, phone, transferPhoto, customerName } = body;

    if (!planId || !amount || !phone) {
      return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
    });

    if (!user) {
      return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
    }

    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        plan: planId,
        amount: Number(amount),
        provider: "manual",
        providerStatus: "awaiting_review",
        customerName: customerName || user.name || null,
        phone: encryptCustomerText(phone) || "",
        transferPhoto: transferPhoto || null,
      },
    });

    const message = `🔔 <b>طلب دفع جديد - ENJAZ</b>\n\n` +
      `👤 العميل: ${customerName || user.name || "غير محدد"}\n` +
      `📧 الإيميل: ${user.email}\n` +
      `📱 الهاتف: ${phone}\n` +
      `💳 الباقة: ${planId}\n` +
      `💰 المبلغ: $${amount}\n` +
      `🕐 الوقت: ${new Date().toLocaleString("ar-SA")}\n` +
      `🆔 Order ID: ${payment.id}`;

    await sendTelegramMessage(message, transferPhoto);

    logger.info("Payment created", { paymentId: payment.id, planId, amount });

    return NextResponse.json({ success: true, paymentId: payment.id });
  } catch (err: any) {
    logger.error("Payment API error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ أثناء حفظ الطلب" }, { status: 500 });
  }
}
