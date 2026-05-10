import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    return NextResponse.json({ business });
  } catch (err) {
    logger.error("Business GET error", { error: String(err) });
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

    if (!body.name || !body.type) {
      return NextResponse.json({ error: "الاسم والنوع مطلوبان" }, { status: 400 });
    }

    const existing = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });

    let business;
    if (existing) {
      business = await prisma.business.update({
        where: { id: existing.id },
        data: {
          type: body.type,
          name: body.name,
          description: body.description || null,
          targetAudience: body.targetAudience || null,
          dialect: body.dialect || "professional",
          productService: body.productService || null,
          currentOffers: body.currentOffers || null,
          city: body.city || null,
          country: body.country || null,
        },
      });
    } else {
      business = await prisma.business.create({
        data: {
          userId: session.user.id,
          type: body.type,
          name: body.name,
          description: body.description || null,
          targetAudience: body.targetAudience || null,
          dialect: body.dialect || "professional",
          productService: body.productService || null,
          currentOffers: body.currentOffers || null,
          city: body.city || null,
          country: body.country || null,
        },
      });
    }

    logger.info("Business saved", { userId: session.user.id, businessId: business.id });

    return NextResponse.json({ business });
  } catch (err) {
    logger.error("Business POST error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
