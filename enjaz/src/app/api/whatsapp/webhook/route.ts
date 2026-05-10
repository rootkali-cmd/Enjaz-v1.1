import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { aiComplete } from "@/lib/ai";
import { ENJAZ_SYSTEM_PROMPT } from "@/lib/ai-prompts";
import { decryptCustomerText, encryptCustomerText } from "@/lib/customer-data";
import { canUseFeature } from "@/lib/constants";
import { getEffectivePlan } from "@/lib/subscription-core";

const WHATSAPP_VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || "";
const WHATSAPP_GRAPH_TOKEN = process.env.WHATSAPP_GRAPH_TOKEN || "";
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || "";

async function sendWhatsAppReply(to: string, text: string) {
  if (!WHATSAPP_GRAPH_TOKEN || !WHATSAPP_PHONE_NUMBER_ID) return false;

  const res = await fetch(`https://graph.facebook.com/v22.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${WHATSAPP_GRAPH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: text },
    }),
  });

  return res.ok;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(challenge || "", { status: 200 });
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const change = body.entry?.[0]?.changes?.[0]?.value;
    const message = change?.messages?.[0];
    const from = message?.from;
    const text = message?.text?.body;

    if (!from || !text) {
      return NextResponse.json({ ok: true });
    }

    const ownerPhone = change?.metadata?.display_phone_number;
    const allBrands = ownerPhone
      ? await prisma.brandVoice.findMany({
          where: { whatsappNumber: { not: null } },
        })
      : [];
    const brand = allBrands.find((item) => decryptCustomerText(item.whatsappNumber) === ownerPhone) || null;
    const userId = brand?.userId;

    if (!userId) {
      logger.warn("WhatsApp webhook without mapped business", { ownerPhone });
      return NextResponse.json({ ok: true });
    }

    const [user, automation] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: { subscription: true },
      }),
      prisma.whatsAppAutomation.findUnique({
        where: { userId },
      }),
    ]);

    const inboxItem = await prisma.businessInboxItem.create({
      data: {
        userId,
        businessId: brand?.businessId || null,
        channel: "whatsapp",
        customerName: change?.contacts?.[0]?.profile?.name || null,
        customerPhone: encryptCustomerText(from) || from,
        message: text,
        direction: "inbound",
        status: "open",
      },
    });

    const plan = getEffectivePlan(user?.subscription);
    const canAutomate = Boolean(automation?.enabled) && canUseFeature(plan, "whatsappAutomation");

    if (!canAutomate) {
      logger.info("WhatsApp message stored without automation", { inboxItemId: inboxItem.id, userId });
      return NextResponse.json({ ok: true });
    }

    const draft = await aiComplete({
      temperature: 0.5,
      max_tokens: 280,
      messages: [
        { role: "system", content: `${ENJAZ_SYSTEM_PROMPT}\nاكتب ردا قصيرا لعميل واتساب مع نية واضحة لإكمال البيع أو المساعدة.` },
        {
          role: "user",
          content: `بيانات البراند:
الاسم: ${brand?.description || "غير محدد"}
الأسلوب: ${brand?.tone || automation?.assistantTone || "friendly"}
طريقة النداء: ${brand?.customerCalling || "عميلنا العزيز"}
CTA: ${brand?.preferredCta || automation?.fallbackMessage || "راسلنا الآن"}

رسالة العميل:
${text}

اكتب الرد النهائي فقط.`,
        },
      ],
    });

    const sent = await sendWhatsAppReply(from, draft.content);

    await prisma.businessInboxItem.update({
      where: { id: inboxItem.id },
      data: {
        aiReplyDraft: draft.content,
        status: sent ? "resolved" : "needs_review",
        sentAt: sent ? new Date() : null,
      },
    });

    logger.info("WhatsApp automation processed", { inboxItemId: inboxItem.id, userId, sent });

    return NextResponse.json({ ok: true });
  } catch (err) {
    logger.error("WhatsApp webhook error", { error: String(err) });
    return NextResponse.json({ error: "webhook error" }, { status: 500 });
  }
}
