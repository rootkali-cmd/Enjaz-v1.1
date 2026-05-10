export function hasPlaceholderDatabaseUrl() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";

  return (
    !url ||
    !key ||
    url.includes("YOUR_SUPABASE_PROJECT") ||
    key.includes("YOUR_SUPABASE_SERVICE_ROLE_KEY") ||
    key.includes("YOUR_SUPABASE_ANON_KEY")
  );
}

export function getDatabaseSetupMessage(error?: unknown) {
  const text = error instanceof Error ? error.message : String(error || "");

  if (hasPlaceholderDatabaseUrl()) {
    return "اتصال Supabase API غير مكتمل. أضف SUPABASE_URL وSUPABASE_SERVICE_ROLE_KEY الحقيقيين داخل .env.local ثم أعد تشغيل التطبيق.";
  }

  if (text.includes("Supabase API credentials are missing")) {
    return "بيانات Supabase API غير موجودة. جهّز SUPABASE_URL وSUPABASE_SERVICE_ROLE_KEY داخل .env.local.";
  }

  if (text.includes("Supabase API request failed (401)") || text.includes("Supabase API request failed (403)")) {
    return "تم رفض الوصول إلى Supabase API. راجع صحة الـ service role key وصلاحياتها.";
  }

  if (text.includes("Tenant or user not found")) {
    return "بيانات Supabase الحالية غير صحيحة أو تخص مشروعًا غير موجود. راجع SUPABASE_URL والـ service role key.";
  }

  if (text.includes("fetch failed") || text.includes("ENOTFOUND")) {
    return "تعذر الوصول إلى Supabase API الآن. تأكد من اتصال الشبكة وصحة SUPABASE_URL.";
  }

  return "قاعدة البيانات غير متاحة حاليًا. راجع إعدادات Supabase في .env.local ثم أعد المحاولة.";
}
