import { NextRequest, NextResponse } from "next/server";
import { aiComplete } from "@/lib/ai";
import { ENJAZ_SYSTEM_PROMPT, buildMarketingPrompt } from "@/lib/ai-prompts";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.businessType || !body.contentType || !body.tone) {
      return NextResponse.json({ error: "اختر نوع النشاط ونوع المحتوى واللهجة أولاً" }, { status: 400 });
    }

    const prompt = buildMarketingPrompt({
      action: "generate",
      body: {
        businessName: "مشروعك",
        businessType: body.businessType,
        description: body.description || "نشاط محلي يريد محتوى مقنع وسريع",
        targetAudience: body.targetAudience || "عملاء محليون يبحثون عن الجودة",
        productService: body.productService || "الخدمة الأساسية",
        offers: body.offers || "عرض افتتاحي",
        city: body.city || "مدينتك",
        contentType: body.contentType,
        tone: body.tone,
        platform: body.platform || "instagram",
        objective: body.objective || "sales",
        contentLength: body.contentLength || "medium",
      },
    });

    const result = await aiComplete({
      max_tokens: 220,
      temperature: 0.6,
      messages: [
        { role: "system", content: ENJAZ_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    });

    logger.info("Public demo generated", { businessType: body.businessType, contentType: body.contentType });

    return NextResponse.json({ content: result.content });
  } catch (err) {
    logger.error("Demo content error", { error: String(err) });
    return NextResponse.json({ error: "تعذر إنشاء المثال الآن. جرّب مرة أخرى بعد قليل." }, { status: 500 });
  }
}
