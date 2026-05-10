import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/features/auth";
import { prisma } from "@/lib/prisma";
import { aiComplete } from "@/lib/ai";
import { logger } from "@/lib/logger";
import { canUseFeature, getVideoAdLimit } from "@/lib/constants";
import { getEffectivePlan } from "@/lib/subscription-core";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      include: { subscription: true },
    });

    if (!user) {
      return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
    }

    const plan = getEffectivePlan(user.subscription);

    if (!canUseFeature(plan, "videoAdScript")) {
      return NextResponse.json({
        error: "هذه الميزة متاحة فقط لخطة Pro أو Business. رقّ خطتك.",
      }, { status: 403 });
    }

    const limit = getVideoAdLimit(plan);
    if (limit !== -1) {
      const usageCount = await prisma.generation.count({
        where: { userId: user.id, contentType: "video_ad_script" },
      });
      if (usageCount >= limit) {
        return NextResponse.json({
          error: `استنفدت جميع توليدات Video Ad (${limit}). رقّ خطتك لمزيد.`,
        }, { status: 429 });
      }
    }

    const body = await req.json();
    const { productService, targetAudience, platform, objective, tone, duration } = body;

    const systemPrompt = `أنت خبير في كتابة سكريبتات إعلانات الفيديو الاحترافية.
اكتب بشكل عملي وقابل للتنفيذ وابتعد عن العموميات والعبارات الفارغة.
مهمتك هي توليد محتوى متكامل لإعلان فيديو قصير يحتوي على:

1. سكريبت الإعلان الكامل (الكلام اللي هيتقال في الفيديو)
2. Prompt للتصوير (إرشادات مفصلة للمصور)
3. Shot List (قائمة اللقطات المطلوبة)
4. Voiceover (نص التعليق الصوتي)
5. Caption (النص اللي هيظهر على الشاشة)
6. Hashtags مناسبة

يجب أن يكون كل شيء بالعربية احترافي وجذاب وواقعي وسهل التنفيذ.`;

    const userPrompt = `اكتب سكريبت إعلان فيديو متكامل.

المنتج/الخدمة: ${productService || "غير محدد"}
الجمهور المستهدف: ${targetAudience || "غير محدد"}
المنصة: ${platform || "غير محدد"}
الهدف: ${objective || "غير محدد"}
النبرة: ${tone || "احترافية"}
مدة الفيديو: ${duration || "30"} ثانية

المنتج: ${productService}
الجمهور: ${targetAudience}
المنصة: ${platform}
الهدف: ${objective}
النبرة: ${tone}
المدة: ${duration} ثانية

أريد الناتج في هذا الشكل بالضبط:

==سكريبت الإعلان==
(اكتب السكريبت كامل هنا)

==Prompt للفيديو==
(وصف تفصيلي للمصور عن كل لقطة - الإضاءة، الحركة، الزاوية، الألوان)

==Shot List==
(رقم كل لقطة - وصفها - مدتها)

==Voiceover==
(نص التعليق الصوتي اللي هيتقال)

==Caption==
(النص اللي هيظهر على الشاشة أثناء الفيديو)

==Hashtags==
(هاشتاقات مناسبة)

ملاحظة: إذا كانت الخطة starter أو free أخرج فقط السكريبت و Prompt و Shot List.
إذا كانت الخطة pro أخرج كل شيء بدون Voiceover.
إذا كانت الخطة business أخرج كل شيء كاملاً.`;

    const result = await aiComplete({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = result.content;
    const scriptMatch = content.split("==سكريبت الإعلان==")[1]?.split("==")[0]?.trim() || "";
    const promptMatch = content.split("==Prompt للفيديو==")[1]?.split("==")[0]?.trim() || "";
    const shotListMatch = content.split("==Shot List==")[1]?.split("==")[0]?.trim() || "";
    const voiceoverMatch = content.split("==Voiceover==")[1]?.split("==")[0]?.trim() || "";
    const captionMatch = content.split("==Caption==")[1]?.split("==")[0]?.trim() || "";
    const hashtagsMatch = content.split("==Hashtags==")[1]?.trim() || "";

    const script = scriptMatch || promptMatch || content;
    const prompt = promptMatch || "Prompt غير متوفر";
    const shotList = shotListMatch || "Shot list غير متوفر";
    const voiceover = canUseFeature(plan, "voiceover") ? (voiceoverMatch || "Voiceover غير متوفر") : "متاح في خطة Business فقط";
    const caption = canUseFeature(plan, "caption") ? (captionMatch || "Caption غير متوفر") : "متاح في خطة Pro أو Business";
    const hashtags = canUseFeature(plan, "hashtags") ? (hashtagsMatch || "Hashtags غير متوفر") : "متاح في خطة Pro أو Business";

    await prisma.generation.create({
      data: {
        userId: user.id,
        contentType: "video_ad_script",
        platform: platform || null,
        objective: objective || null,
        tone: tone || "professional",
        contentLength: duration ? `${duration}s` : null,
        prompt: userPrompt.substring(0, 1000),
        content: content.substring(0, 500),
        tokensUsed: result.totalTokens,
        model: result.model,
      },
    });

    logger.info("Video ad generated", { userId: user.id, plan, contentType: "video_ad_script" });

    return NextResponse.json({ script, prompt, shotList, voiceover, caption, hashtags });
  } catch (err: any) {
    logger.error("Video ad API error", { error: String(err) });
    return NextResponse.json({ error: "حدث خطأ أثناء التوليد" }, { status: 500 });
  }
}
