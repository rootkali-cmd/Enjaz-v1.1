import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { buildOnboardingSeeds } from "@/lib/onboarding-seeds";
import { getUserFriendlyErrorMessage } from "@/lib/api-errors";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    if (!userId) {
      logger.error("Onboarding: session.user.id is missing", { session });
      return NextResponse.json({ error: "حدث خطأ في المصادقة" }, { status: 401 });
    }

    const body = await req.json();
    const { businessName, businessType, country, audience, product, goal, tone } = body;

    if (!businessName || !businessType) {
      return NextResponse.json({ error: "اسم المشروع ونوعه مطلوبان" }, { status: 400 });
    }

    const seeds = buildOnboardingSeeds({
      businessName,
      businessType,
      country,
      audience,
      product,
      goal,
      tone,
    });

    await prisma.$transaction(async (tx: typeof prisma) => {
      const existingBusiness = await tx.business.findFirst({
        where: { userId },
      });

      const business = existingBusiness
        ? await tx.business.update({
            where: { id: existingBusiness.id },
            data: {
              name: businessName,
              type: businessType,
              country: country || null,
              targetAudience: audience || null,
              productService: product || null,
              goal: goal || null,
              dialect: seeds.brandVoice.dialect || "professional",
            },
          })
        : await tx.business.create({
            data: {
              userId,
              name: businessName,
              type: businessType,
              country: country || null,
              targetAudience: audience || null,
              productService: product || null,
              goal: goal || null,
              dialect: seeds.brandVoice.dialect || "professional",
            },
          });

      const existingBrand = await tx.brandVoice.findFirst({
        where: { userId },
      });

      if (existingBrand) {
        await tx.brandVoice.update({
          where: { id: existingBrand.id },
          data: {
            ...seeds.brandVoice,
            businessId: business.id,
          },
        });
      } else {
        await tx.brandVoice.create({
          data: {
            userId,
            businessId: business.id,
            ...seeds.brandVoice,
          },
        });
      }

      const existingGenerations = await tx.generation.count({
        where: { userId },
      });

      if (existingGenerations === 0) {
        await tx.generation.createMany({
          data: seeds.generations.map((item) => ({
            userId,
            businessId: business.id,
            contentType: item.contentType,
            tone: item.tone,
            prompt: "onboarding_seed",
            content: item.content,
            model: "seed",
          })),
        });
      }

      const existingReplies = await tx.customerReply.count({
        where: { userId },
      });

      if (existingReplies === 0) {
        await tx.customerReply.createMany({
          data: seeds.replies.map((item) => ({
            userId,
            businessId: business.id,
            title: item.title,
            content: item.content,
            category: item.category,
          })),
        });
      }

      await tx.user.update({
        where: { id: userId },
        data: { onboardingComplete: true },
      });
    });

    logger.info("Onboarding completed", { userId, businessName });

    return NextResponse.json({
      success: true,
      message: "تم تجهيز مشروعك وإنشاء محتوى أولي لتبدأ بسرعة.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack : undefined;
    logger.error("Onboarding API error", { error: message, stack });
    return NextResponse.json({ error: getUserFriendlyErrorMessage("onboarding") }, { status: 500 });
  }
}
