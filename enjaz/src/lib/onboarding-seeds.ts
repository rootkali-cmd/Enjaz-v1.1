function goalLabel(goal?: string) {
  if (goal === "sales") return "زيادة المبيعات";
  if (goal === "followers") return "زيادة المتابعين";
  if (goal === "whatsapp") return "زيادة رسائل واتساب";
  if (goal === "bookings") return "زيادة الحجوزات";
  if (goal === "visits") return "زيادة الزيارات";
  return "نمو المشروع";
}

function detectDialect(country?: string) {
  if (!country) return "professional";
  if (country === "مصر") return "egyptian";
  if (["السعودية", "الإمارات", "الكويت", "قطر", "عمان", "البحرين"].includes(country)) return "khaleeji";
  return "professional";
}

export function buildOnboardingSeeds(input: {
  businessName: string;
  businessType: string;
  country?: string;
  audience?: string;
  product?: string;
  goal?: string;
  tone?: string;
}) {
  const cta = input.goal === "bookings" ? "احجز الآن" : input.goal === "whatsapp" ? "راسلنا على واتساب" : "اطلب الآن";
  const dialect = detectDialect(input.country);

  return {
    brandVoice: {
      description: `${input.businessName} يعمل في مجال ${input.businessType} ويستهدف ${input.audience || "العملاء المناسبين"}.`,
      tone: input.tone || "friendly",
      dialect,
      customerCalling: dialect === "khaleeji" ? "أهلنا" : dialect === "egyptian" ? "أستاذنا" : "عميلنا العزيز",
      preferredCta: cta,
      keywords: `${input.product || "الخدمة"}, ثقة, نتيجة, جودة`,
      bannedWords: "رخيص, أي كلام",
    },
    replies: [
      { title: "رد على السعر", category: "price", content: `أهلًا بك، السعر يختلف حسب التفاصيل المطلوبة في ${input.product || "الخدمة"}، لكن نقدر نرشح لك الأنسب فورًا. ${cta}` },
      { title: "رد على التوفر", category: "availability", content: `متاح بإذن الله، وإذا حابب نرتب لك التفاصيل الآن نقدر نبدأ مباشرة. ${cta}` },
      { title: "رد على التأجيل", category: "later", content: `أكيد، خذ وقتك بكل راحة. وإذا أحببت نرسل لك ملخصًا سريعًا يساعدك في القرار، نحن جاهزون.` },
    ],
    generations: [
      {
        contentType: "weekly_plan",
        tone: input.tone || "friendly",
        content: `خطة أسبوعية مبدئية لـ ${input.businessName} بهدف ${goalLabel(input.goal)}:\n1. محتوى تعريفي.\n2. قصة ثقة أو نتيجة.\n3. عرض مباشر.\n4. رد على اعتراض شائع.\n5. محتوى تفاعلي.\n6. ريلز قصير.\n7. دعوة للإجراء.`,
      },
      {
        contentType: "content_ideas",
        tone: input.tone || "friendly",
        content: `3 أفكار أولية لـ ${input.businessName}:\n- فكرة توضح قيمة ${input.product || "الخدمة"}.\n- فكرة ترد على سؤال متكرر من ${input.audience || "الجمهور"}.\n- فكرة عرض سريع يحفز على ${goalLabel(input.goal)}.`,
      },
      {
        contentType: "ad",
        tone: input.tone || "friendly",
        content: `إعلان مبدئي لـ ${input.businessName}:\nلو تبحث عن ${input.product || "خدمة"} بنتيجة أوضح وثقة أكبر، نحن جهزنا لك تجربة أسهل وأسرع. ${cta}`,
      },
    ],
  };
}
