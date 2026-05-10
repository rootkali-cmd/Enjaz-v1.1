export function getUserFriendlyErrorMessage(scope: "onboarding" | "general", message?: string) {
  if (message) return message;

  if (scope === "onboarding") {
    return "تعذر إكمال تهيئة مشروعك الآن. حاول مرة أخرى بعد لحظات، وإذا تكرر الأمر فحدّث الصفحة وسنحافظ على تقدمك.";
  }

  return "حدث خطأ داخلي غير متوقع. حاول مرة أخرى بعد قليل.";
}
