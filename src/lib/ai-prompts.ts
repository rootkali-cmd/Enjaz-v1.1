const TYPE_LABELS: Record<string, string> = {
  facebook_post: "بوست فيسبوك",
  instagram_caption: "كابشن إنستجرام",
  reel_script: "سكريبت ريلز/TikTok",
  ad: "إعلان ممول",
  weekly_plan: "خطة محتوى أسبوعية",
  content_ideas: "أفكار محتوى",
  customer_reply: "ردود جاهزة على العملاء",
  product_description: "وصف منتج أو خدمة",
};

const TONE_LABELS: Record<string, string> = {
  professional: "احترافية ورسمية",
  friendly: "ودية وقريبة",
  egyptian: "مصرية عامية",
  khaleeji: "خليجية عامية",
  youth: "شبابية وعصرية",
  luxury: "فاخرة وراقية",
  simple: "بسيطة وسهلة",
  bold: "جريئة وواثقة",
};

const PLATFORM_LABELS: Record<string, string> = {
  facebook: "فيسبوك",
  instagram: "إنستجرام",
  tiktok: "TikTok",
  whatsapp: "واتساب",
  linkedin: "LinkedIn",
};

const OBJECTIVE_LABELS: Record<string, string> = {
  sales: "بيع",
  engagement: "تفاعل",
  awareness: "توعية",
  ad: "إعلان",
  retarget: "إعادة استهداف",
};

const LENGTH_LABELS: Record<string, string> = {
  short: "قصير (سطر إلى سطرين)",
  medium: "متوسط (فقرة واضحة)",
  long: "طويل (بوست متكامل)",
};

export const ENJAZ_SYSTEM_PROMPT = `تصرف كخبير تسويق عربي وسكرتير مبيعات ذكي داخل منصة ENJAZ.
اكتب بالعربية الطبيعية البشرية، وركز على تنفيذ طلب المستخدم بدقة.
لا تكتب كلاما عاما أو مقدمة إنشائية أو نصائح لم يطلبها العميل.
إذا كانت المعلومات ناقصة فابنِ أفضل افتراض عملي من السياق بدون أن تشتت الناتج.
يجب أن يكون الناتج:
- محددا ومباشرا
- مقنعا لكن غير مبالغ
- بشريا وسهل النسخ والاستخدام
- متوافقا مع هوية البراند ولهجته إن وُجدت
- خاليا من الحشو والتكرار`;

function buildActionPrompt(previousContent: string, action: string) {
  if (action === "improve") {
    return `حسّن النص التالي ليصبح أكثر احترافية وإقناعا مع الحفاظ على فكرته:\n\n${previousContent}`;
  }
  if (action === "shorten") {
    return `اختصر النص التالي بدون فقد الرسالة الأساسية أو الدعوة للإجراء:\n\n${previousContent}`;
  }
  if (action === "persuade") {
    return `أعد كتابة النص التالي ليكون أكثر إقناعا وموجها للشراء أو الإجراء:\n\n${previousContent}`;
  }
  if (action === "egyptian") {
    return `أعد كتابة النص التالي باللهجة المصرية بشكل طبيعي وغير متكلف:\n\n${previousContent}`;
  }
  if (action === "khaleeji") {
    return `أعد كتابة النص التالي باللهجة الخليجية بشكل طبيعي وغير متكلف:\n\n${previousContent}`;
  }
  if (action === "convert_to_reel") {
    return `حوّل النص التالي إلى سكريبت ريلز قصير بجملة افتتاحية قوية وخاتمة واضحة:\n\n${previousContent}`;
  }
  if (action === "convert_to_ad") {
    return `حوّل النص التالي إلى إعلان ممول مباشر وواضح مع Hook قوي وCTA واضح:\n\n${previousContent}`;
  }
  return `حوّل النص التالي إلى رسالة واتساب قصيرة، بشرية، ومقنعة بدون رسمية زائدة:\n\n${previousContent}`;
}

export function buildMarketingPrompt({
  action = "generate",
  body,
  brandProfile,
}: {
  action?: string;
  body: any;
  brandProfile?: any;
}) {
  const {
    businessName, businessType, description, targetAudience,
    productService, offers, city, contentType, tone, platform,
    objective, contentLength, previousContent,
  } = body;

  if (action !== "generate" && previousContent) {
    return buildActionPrompt(previousContent, action);
  }

  return `اكتب المحتوى المطلوب الآن بدقة.

نوع المحتوى: ${TYPE_LABELS[contentType] || contentType}
النبرة: ${TONE_LABELS[tone] || tone}
المنصة: ${PLATFORM_LABELS[platform] || platform || "غير محدد"}
الهدف: ${OBJECTIVE_LABELS[objective] || objective || "غير محدد"}
الطول: ${LENGTH_LABELS[contentLength] || contentLength || "غير محدد"}

بيانات المشروع:
- الاسم: ${businessName || "غير محدد"}
- النوع: ${businessType || "غير محدد"}
- الوصف: ${description || "غير محدد"}
- الجمهور المستهدف: ${targetAudience || "غير محدد"}
- المنتج أو الخدمة: ${productService || "غير محدد"}
- العروض الحالية: ${offers || "غير محدد"}
- المدينة: ${city || "غير محدد"}

هوية البراند:
- النبرة المعتمدة: ${brandProfile?.tone || "غير محدد"}
- اللهجة: ${brandProfile?.dialect || "غير محدد"}
- طريقة النداء: ${brandProfile?.customerCalling || "غير محدد"}
- CTA المفضل: ${brandProfile?.preferredCta || "غير محدد"}
- كلمات مفضلة: ${brandProfile?.keywords || "غير محدد"}
- كلمات ممنوعة: ${brandProfile?.bannedWords || "غير محدد"}

تعليمات مهمة:
- اكتب ناتجا نهائيا جاهزا للاستخدام مباشرة
- ابدأ من الفكرة الأساسية بسرعة
- لا تضف شرحا خارج النص المطلوب
- إذا كان المحتوى إعلانيا، اجعل الوعد واضحا وواقعيا
- إذا كان المحتوى لواتساب أو رد عميل، اجعله إنسانيا وقصيرا وفعّالا`;
}
