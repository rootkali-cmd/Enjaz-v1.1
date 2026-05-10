import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { activateSubscription } from "@/lib/subscription-service";
import { decryptCustomerText } from "@/lib/customer-data";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || "";

async function sendTelegramMessage(chatId: string, text: string) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
    const data = await res.json();
    logger.info("Telegram send", { chatId, ok: data.ok, description: data.description });
  } catch (err) {
    logger.error("Telegram send error", { error: String(err) });
  }
}

async function handleAction(paymentId: string, action: "approve" | "reject", chatId: string) {
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) {
    const found = await prisma.payment.findFirst({ where: { id: { startsWith: paymentId } } });
    if (!found) {
      await sendTelegramMessage(chatId, "❌ لم يتم العثور على طلب.");
      return;
    }
    await executeAction(found, action, chatId);
    return;
  }
  await executeAction(payment, action, chatId);
}

async function executeAction(payment: any, action: "approve" | "reject", chatId: string) {
  if (payment.status !== "pending") {
    await sendTelegramMessage(chatId, `⚠️ الطلب تمت مراجعته (${payment.status}).`);
    return;
  }

  if (action === "approve") {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "approved", reviewedAt: new Date() } });
    await activateSubscription(payment.userId, payment.plan, "manual");
    await sendTelegramMessage(chatId, `✅ تم تفعيل ${payment.plan} للعميل!\n🆔 ${payment.id.slice(0, 8)}`);
  } else {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "rejected", reviewedAt: new Date() } });
    await sendTelegramMessage(chatId, `❌ تم رفض الطلب.\n🆔 ${payment.id.slice(0, 8)}`);
  }
}

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get("x-telegram-bot-api-secret-token");
    if (secret !== TELEGRAM_WEBHOOK_SECRET) {
      logger.warn("Invalid telegram secret", { provided: !!secret });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const update = await req.json();
    const chatId = (update.message?.chat?.id || update.channel_post?.chat?.id)?.toString();

    if (!chatId) {
      return NextResponse.json({ ok: true });
    }

    const text = (update.message?.text || update.channel_post?.text || "").trim();
    if (!text) {
      return NextResponse.json({ ok: true });
    }

    logger.info("Telegram command", { text, chatId });

    if (text === "/start" || text === "/help") {
      await sendTelegramMessage(chatId, "📋 أوامر البوت:\n/pending - عرض الطلبات\n/approve <id> - تفعيل\n/reject <id> - رفض\n/stats - إحصائيات");
      return NextResponse.json({ ok: true });
    }

    if (text === "/pending") {
      const payments = await prisma.payment.findMany({
        where: { status: "pending" },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { user: { select: { name: true, email: true } } },
      });
      if (payments.length === 0) {
        await sendTelegramMessage(chatId, "✅ لا توجد طلبات معلقة.");
      } else {
        let msg = `📋 المعلقة (${payments.length}):\n\n`;
        for (const p of payments) {
          const date = new Date(p.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
          msg += `🆔 ${p.id.slice(0, 8)}\n👤 ${p.user.name || p.user.email}\n📱 ${decryptCustomerText(p.phone) || ""}\n💳 ${p.plan} - $${p.amount}\n🕐 ${date}\n────────────────\n`;
        }
        await sendTelegramMessage(chatId, msg);
      }
      return NextResponse.json({ ok: true });
    }

    if (text === "/stats") {
      const [pending, approved, rejected, total] = await Promise.all([
        prisma.payment.count({ where: { status: "pending" } }),
        prisma.payment.count({ where: { status: "approved" } }),
        prisma.payment.count({ where: { status: "rejected" } }),
        prisma.payment.count(),
      ]);
      await sendTelegramMessage(chatId, `📊:\n\n⏳ معلقة: ${pending}\n✅ مُفعلة: ${approved}\n❌ مرفوضة: ${rejected}\n📦 الإجمالي: ${total}`);
      return NextResponse.json({ ok: true });
    }

    const approveMatch = text.match(/^\/approve\s+(.+)/i);
    const rejectMatch = text.match(/^\/reject\s+(.+)/i);

    if (approveMatch || rejectMatch) {
      const id = (approveMatch || rejectMatch)[1].trim();
      await handleAction(id, approveMatch ? "approve" : "reject", chatId);
      return NextResponse.json({ ok: true });
    }

    await sendTelegramMessage(chatId, "❓ أمر غير معروف. أرسل /help.");
    return NextResponse.json({ ok: true });
  } catch (err) {
    logger.error("Telegram webhook error", { error: String(err) });
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
