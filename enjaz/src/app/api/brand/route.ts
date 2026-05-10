import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { decryptCustomerText, encryptCustomerText } from "@/lib/customer-data";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const brand = await prisma.brandVoice.findFirst({
      where: { userId: session.user.id },
    });
    const automation = await prisma.whatsAppAutomation.findUnique({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      brand: brand ? {
        ...brand,
        whatsappNumber: decryptCustomerText(brand.whatsappNumber),
      } : null,
      automation,
    });
  } catch (err) {
    logger.error("Brand GET error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const body = await req.json();
    const automationPayload = {
      enabled: Boolean(body.automationEnabled),
      assistantTone: body.assistantTone || null,
      fallbackMessage: body.fallbackMessage || null,
      notifyOwner: Boolean(body.notifyOwner),
    };

    const existing = await prisma.brandVoice.findFirst({
      where: { userId: session.user.id },
    });

    let brand;
    if (existing) {
      brand = await prisma.brandVoice.update({
        where: { id: existing.id },
        data: {
          description: body.description || null,
          keywords: body.keywords || null,
          bannedWords: body.bannedWords || null,
          tone: body.tone || null,
          dialect: body.dialect || null,
          customerCalling: body.customerCalling || null,
          preferredCta: body.preferredCta || null,
          brandColors: body.brandColors || null,
          socialLinks: body.socialLinks || null,
          whatsappNumber: encryptCustomerText(body.whatsappNumber || null),
          businessId: body.businessId || null,
        },
      });
    } else {
      brand = await prisma.brandVoice.create({
        data: {
          userId: session.user.id,
          description: body.description || null,
          keywords: body.keywords || null,
          bannedWords: body.bannedWords || null,
          tone: body.tone || null,
          dialect: body.dialect || null,
          customerCalling: body.customerCalling || null,
          preferredCta: body.preferredCta || null,
          brandColors: body.brandColors || null,
          socialLinks: body.socialLinks || null,
          whatsappNumber: encryptCustomerText(body.whatsappNumber || null),
          businessId: body.businessId || null,
        },
      });
    }

    await prisma.whatsAppAutomation.upsert({
      where: { userId: session.user.id },
      update: {
        ...automationPayload,
        businessId: body.businessId || null,
      },
      create: {
        userId: session.user.id,
        ...automationPayload,
        businessId: body.businessId || null,
      },
    });

    logger.info("Brand voice saved", { userId: session.user.id });

    return NextResponse.json({
      brand: {
        ...brand,
        whatsappNumber: decryptCustomerText(brand.whatsappNumber),
      },
    });
  } catch (err) {
    logger.error("Brand POST error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
