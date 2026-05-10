import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { aiComplete } from "@/lib/ai";
import { logger } from "@/lib/logger";
import { getGenerationLimit } from "@/lib/constants";
import { buildMarketingPrompt, ENJAZ_SYSTEM_PROMPT } from "@/lib/ai-prompts";
import { canUseFeature } from "@/lib/constants";
import { getEffectivePlan } from "@/lib/subscription-core";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const body = await req.json();
    const action = body.action || "generate";

    if (action === "generate") {
      if (!body.contentType || !body.tone) {
        return NextResponse.json({ error: "نوع المحتوى والنبرة مطلوبان" }, { status: 400 });
      }

      const user = await prisma.user.findUnique({
        where: { email: session.user.email! },
        include: { subscription: true },
      });

      if (!user) {
        return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
      }

      const plan = getEffectivePlan(user.subscription);
      const limit = getGenerationLimit(plan);

      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

      const usage = await prisma.usage.findUnique({
        where: { userId_month: { userId: user.id, month: monthKey } },
      });

      if (usage && usage.count >= limit) {
        return NextResponse.json({
          error: `لقد استنفدت حدك الشهري (${limit} توليدات). رقّ خطتك لمزيد من التوليدات.`,
        }, { status: 429 });
      }
    }

    if (action === "generate" || action === "regenerate") {
      const [user, brandProfile] = await Promise.all([
        prisma.user.findUnique({
          where: { id: session.user.id },
          include: { subscription: true },
        }),
        prisma.brandVoice.findFirst({
          where: { userId: session.user.id },
        }),
      ]);

      const plan = getEffectivePlan(user?.subscription);
      const prompt = buildMarketingPrompt({
        action,
        body,
        brandProfile: canUseFeature(plan, "brandVoice") ? brandProfile : null,
      });

      const result = await aiComplete({
        messages: [
          { role: "system", content: ENJAZ_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      });

      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

      await prisma.usage.upsert({
        where: { userId_month: { userId: session.user.id, month: monthKey } },
        update: { count: { increment: 1 } },
        create: { userId: session.user.id, month: monthKey, count: 1, limit: getGenerationLimit("free") },
      });

      await prisma.generation.create({
        data: {
          userId: session.user.id,
          contentType: body.contentType || "unknown",
          platform: body.platform || null,
          objective: body.objective || null,
          contentLength: body.contentLength || null,
          tone: body.tone || "professional",
          prompt,
          content: result.content,
          tokensUsed: result.totalTokens,
          model: result.model,
        },
      });

      logger.info("Content generated", { userId: session.user.id, contentType: body.contentType, model: result.model });

      return NextResponse.json({ content: result.content });
    }

    if (["improve", "shorten", "persuade", "egyptian", "khaleeji", "convert_to_reel", "convert_to_ad", "convert_to_whatsapp"].includes(action)) {
      const brandProfile = await prisma.brandVoice.findFirst({
        where: { userId: session.user.id },
      });
      const prompt = buildMarketingPrompt({
        action,
        body,
        brandProfile,
      });

      const result = await aiComplete({
        messages: [
          { role: "system", content: ENJAZ_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      });

      logger.info("Content action performed", { userId: session.user.id, action });

      return NextResponse.json({ content: result.content });
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch (err: any) {
    logger.error("Generate API error", { error: String(err) });

    if (err?.status === 429) {
      return NextResponse.json({ error: "حد الاستخدام مؤقتاً. حاول لاحقاً." }, { status: 429 });
    }

    return NextResponse.json({ error: "حدث خطأ أثناء توليد المحتوى" }, { status: 500 });
  }
}
