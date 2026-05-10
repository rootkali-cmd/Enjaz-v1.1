export const BUSINESS_TYPES = [
  { value: "restaurant", label: "مطعم" },
  { value: "cafe", label: "كافيه" },
  { value: "clinic", label: "عيادة" },
  { value: "gym", label: "جيم" },
  { value: "store", label: "متجر" },
  { value: "course", label: "كورس" },
  { value: "real_estate", label: "عقارات" },
  { value: "services", label: "خدمات" },
  { value: "other", label: "آخر" },
] as const;

export const CONTENT_TYPES = [
  { value: "facebook_post", label: "بوست فيسبوك" },
  { value: "instagram_caption", label: "كابشن إنستجرام" },
  { value: "reel_script", label: "سكريبت ريلز/TikTok" },
  { value: "ad", label: "إعلان ممول" },
  { value: "weekly_plan", label: "خطة محتوى أسبوعية" },
  { value: "content_ideas", label: "أفكار محتوى" },
  { value: "customer_reply", label: "ردود جاهزة على العملاء" },
  { value: "product_description", label: "وصف منتج أو خدمة" },
] as const;

export const PLATFORMS = [
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "linkedin", label: "LinkedIn" },
] as const;

export const OBJECTIVES = [
  { value: "sales", label: "بيع" },
  { value: "engagement", label: "تفاعل" },
  { value: "awareness", label: "توعية" },
  { value: "ad", label: "إعلان" },
  { value: "retarget", label: "إعادة استهداف" },
] as const;

export const GOALS = [
  { value: "sales", label: "مبيعات" },
  { value: "followers", label: "متابعين" },
  { value: "whatsapp", label: "رسائل واتساب" },
  { value: "bookings", label: "حجوزات" },
  { value: "visits", label: "زيارات للمحل" },
] as const;

export const REPLY_CATEGORIES = [
  { value: "price", label: "السعر كام؟" },
  { value: "delivery", label: "في توصيل؟" },
  { value: "availability", label: "متاح؟" },
  { value: "location", label: "العنوان فين؟" },
  { value: "booking", label: "إزاي أحجز؟" },
  { value: "expensive", label: "غالي" },
  { value: "later", label: "هفكر وأرجعلك" },
  { value: "discount", label: "هل فيه خصم؟" },
  { value: "comparison", label: "مقارنة بالمنافسين" },
] as const;

export const TONES = [
  { value: "professional", label: "احترافية" },
  { value: "friendly", label: "ودية" },
  { value: "egyptian", label: "مصرية" },
  { value: "khaleeji", label: "خليجية" },
  { value: "youth", label: "شبابية" },
  { value: "luxury", label: "فاخرة" },
  { value: "simple", label: "بسيطة" },
  { value: "bold", label: "جريئة" },
] as const;

export const CONTENT_LENGTHS = [
  { value: "short", label: "قصير (سطر-سطرين)" },
  { value: "medium", label: "متوسط (فقرة)" },
  { value: "long", label: "طويل (بوست متكامل)" },
] as const;

export const PLANS = [
  {
    id: "free",
    name: "مجاني",
    price: 0,
    priceLabel: "مجاناً",
    generations: 10,
    popular: false,
    bestFor: "لمن يريد التجربة الأولى قبل الالتزام",
    features: [
      "10 توليدات شهرياً",
      "Content Studio أساسي",
      "8 أنواع محتوى",
      "تشفير أساسي لبيانات العملاء",
      "بدون Brand Voice",
      "بدون تقويم محتوى",
      "بدون CRM",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    price: 5,
    priceLabel: "$5",
    generations: 100,
    popular: false,
    bestFor: "مناسب لمشروع واحد يريد محتوى يومي سريع",
    features: [
      "100 توليدة شهرياً",
      "Content Studio كامل",
      "حفظ مشروع واحد",
      "سجل المحتوى",
      "تحسين وتقصير النصوص",
      "دفع PayPal",
      "صياغة AI أدق وأقرب للبشر",
      "تشفير أقوى لبيانات العملاء",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 15,
    priceLabel: "$15",
    generations: 500,
    popular: true,
    bestFor: "مناسب لمن يريد التقويم وهوية البراند وحملات أكثر",
    features: [
      "500 توليدة شهرياً",
      "تقويم المحتوى الشهري",
      "Brand Voice كامل",
      "ردود العملاء (قوالب)",
      "مولّد العروض",
      "خطة أسبوعية",
      "خاصية الإقناع",
      "صندوق وارد عملاء داخل المنصة",
      "حماية بيانات العملاء كميزة تنافسية",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 49,
    priceLabel: "$49",
    generations: -1,
    popular: false,
    bestFor: "مناسب لمن يدير فريقاً أو CRM أو أتمتة واتساب",
    features: [
      "توليد غير محدود",
      "أكثر من مشروع",
      "Mini CRM كامل",
      "مساعد الإعلانات",
      "تقارير وتحليلات",
      "أتمتة واتساب بالذكاء الاصطناعي",
      "كل رسائل العملاء داخل لوحة المشروع",
      "إيقاف تلقائي للميزات عند تعثر الدفع",
      "معيار أمني أعلى للبيانات الحساسة",
      "تصدير PDF",
      "دعم فني مخصص",
    ],
  },
] as const;

export const PLAN_FEATURES = {
  free: {
    videoAdScript: false,
    videoAdPrompt: false,
    shotList: false,
    voiceover: false,
    caption: false,
    hashtags: false,
    brandVoice: false,
    contentCalendar: false,
    crm: false,
    adsAssistant: false,
    pdfExport: false,
    reports: false,
    customerDataEncryption: true,
    humanAiReplies: false,
    paypalCheckout: false,
    businessInbox: false,
    whatsappAutomation: false,
    cyberSecurityBadge: false,
    adScriptLimit: 0,
    adScriptGenerations: 0,
  },
  starter: {
    videoAdScript: false,
    videoAdPrompt: false,
    shotList: false,
    voiceover: false,
    caption: false,
    hashtags: false,
    brandVoice: false,
    contentCalendar: false,
    crm: false,
    adsAssistant: false,
    pdfExport: false,
    reports: false,
    customerDataEncryption: true,
    humanAiReplies: true,
    paypalCheckout: true,
    businessInbox: false,
    whatsappAutomation: false,
    cyberSecurityBadge: true,
    adScriptLimit: 0,
    adScriptGenerations: 0,
  },
  pro: {
    videoAdScript: true,
    videoAdPrompt: true,
    shotList: true,
    voiceover: false,
    caption: true,
    hashtags: true,
    brandVoice: true,
    contentCalendar: true,
    crm: false,
    adsAssistant: false,
    pdfExport: false,
    reports: false,
    customerDataEncryption: true,
    humanAiReplies: true,
    paypalCheckout: true,
    businessInbox: true,
    whatsappAutomation: false,
    cyberSecurityBadge: true,
    adScriptLimit: 20,
    adScriptGenerations: 20,
  },
  business: {
    videoAdScript: true,
    videoAdPrompt: true,
    shotList: true,
    voiceover: true,
    caption: true,
    hashtags: true,
    brandVoice: true,
    contentCalendar: true,
    crm: true,
    adsAssistant: true,
    pdfExport: true,
    reports: true,
    customerDataEncryption: true,
    humanAiReplies: true,
    paypalCheckout: true,
    businessInbox: true,
    whatsappAutomation: true,
    cyberSecurityBadge: true,
    adScriptLimit: -1,
    adScriptGenerations: -1,
  },
} as const;

export function getGenerationLimit(plan: string): number {
  const p = PLANS.find((x) => x.id === plan);
  if (!p) return 10;
  if (p.generations === -1) return Infinity;
  return p.generations;
}

export function getPlanFeatures(plan: string) {
  return PLAN_FEATURES[plan as keyof typeof PLAN_FEATURES] || PLAN_FEATURES.free;
}

export function canUseFeature(plan: string, feature: keyof typeof PLAN_FEATURES.free): boolean {
  const features = getPlanFeatures(plan);
  return Boolean(features[feature]);
}

export function getVideoAdLimit(plan: string): number {
  const f = getPlanFeatures(plan);
  return f.adScriptLimit;
}

export function getPlanPrice(plan: string): number {
  const selectedPlan = PLANS.find((item) => item.id === plan);
  return selectedPlan?.price || 0;
}
