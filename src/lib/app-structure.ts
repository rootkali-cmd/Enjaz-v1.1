export const APP_MODULES = [
  {
    id: "dashboard",
    title: "لوحة التحكم",
    desc: "تجمع يومك التسويقي في شاشة واحدة",
    items: ["محتوى اليوم", "مهام اليوم", "آخر التوليدات", "اقتراحات نمو ذكية"],
  },
  {
    id: "content_studio",
    title: "استوديو المحتوى",
    desc: "لإنشاء النصوص والحملات بسرعة",
    items: ["بوستات وكابشن", "أفكار محتوى", "تحسين وتقصير", "تحويل إلى ريلز أو إعلان"],
  },
  {
    id: "content_calendar",
    title: "تقويم المحتوى",
    desc: "خطة نشر أسبوعية وشهرية قابلة للتنفيذ",
    items: ["خطة الأسبوع", "خطة الشهر", "توليد مباشر لكل يوم"],
  },
  {
    id: "campaigns_offers",
    title: "الحملات والعروض",
    desc: "للعروض الموسمية والإعلانات والعروض التحفيزية",
    items: ["مساعد الإعلانات", "العروض التسويقية", "حملات موسمية", "CTA وجمهور مقترح"],
  },
  {
    id: "customers_replies",
    title: "العملاء والردود",
    desc: "كل تفاعل العميل في وحدة واحدة",
    items: ["قوالب الردود", "Mini CRM", "واتساب و Inbox العملاء", "متابعة العملاء المحتملين"],
  },
  {
    id: "brand_voice",
    title: "هوية البراند",
    desc: "لتوحيد الصوت والنبرة والرسالة",
    items: ["اللهجة والنبرة", "الكلمات المفضلة", "CTA المفضل", "روابط السوشيال"],
  },
] as const;

export const DEMO_CONTENT_OPTIONS = [
  { value: "instagram_caption", label: "كابشن إنستجرام" },
  { value: "ad", label: "إعلان للحملة" },
  { value: "customer_reply", label: "رد عميل" },
] as const;

export const DEMO_BUSINESS_OPTIONS = [
  { value: "restaurant", label: "مطعم" },
  { value: "clinic", label: "عيادة" },
  { value: "store", label: "متجر" },
  { value: "services", label: "خدمات" },
] as const;
