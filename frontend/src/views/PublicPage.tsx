import {
  Bot,
  CalendarCheck,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users
} from "lucide-react";

export type PublicPageName =
  | "about"
  | "features"
  | "pricing"
  | "faq"
  | "contact"
  | "privacy"
  | "terms";

type AuthMode = "login" | "bootstrap";

const publicNav: { id: PublicPageName; label: string }[] = [
  { id: "about", label: "عن المنصة" },
  { id: "features", label: "المميزات" },
  { id: "pricing", label: "الباقات" },
  { id: "faq", label: "الأسئلة" },
  { id: "contact", label: "تواصل" }
];

const pageTitles: Record<PublicPageName, { eyebrow: string; title: string; subtitle: string }> = {
  about: {
    eyebrow: "About",
    title: "منصة تشغيل ذكية للعيادات الطبية",
    subtitle:
      "نبني نظامًا يساعد العيادات على استقبال المرضى، تنظيم المواعيد، وتقليل الضغط على فريق الاستقبال."
  },
  features: {
    eyebrow: "Features",
    title: "كل أدوات الحجز والتواصل في مكان واحد",
    subtitle:
      "لوحة إدارة، واتساب، AI، تذكيرات، وجداول أطباء مصممة لتقليل الأخطاء وتسريع التشغيل اليومي."
  },
  pricing: {
    eyebrow: "Pricing",
    title: "باقات واضحة تبدأ مجانًا",
    subtitle:
      "ابدأ يدويًا، ثم فعّل AI أقوى وحدود استخدام أعلى عندما تكبر العيادة أو يزيد ضغط الحجز."
  },
  faq: {
    eyebrow: "FAQ",
    title: "أسئلة شائعة قبل البدء",
    subtitle:
      "إجابات مباشرة عن واتساب، الذكاء الاصطناعي، أمان البيانات، والتشغيل داخل العيادات."
  },
  contact: {
    eyebrow: "Contact",
    title: "تواصل معنا",
    subtitle:
      "لو عندك عيادة أو سلسلة عيادات وتريد تشغيل الحجز الذكي، ابعت لنا تفاصيلك وسنرجع لك."
  },
  privacy: {
    eyebrow: "Privacy",
    title: "سياسة الخصوصية",
    subtitle:
      "ملخص عملي لطريقة تعامل المنصة مع بيانات العيادات والمرضى داخل نظام الحجز."
  },
  terms: {
    eyebrow: "Terms",
    title: "شروط الاستخدام",
    subtitle:
      "القواعد الأساسية لاستخدام المنصة، الاشتراكات، التكاملات، وحدود المسؤولية."
  }
};

function PublicHeader({
  page,
  onNavigate,
  onHome,
  onAuth
}: {
  page: PublicPageName;
  onNavigate: (page: PublicPageName) => void;
  onHome: () => void;
  onAuth: (mode: AuthMode) => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 px-5 py-3 backdrop-blur-xl lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <button onClick={onHome} className="flex items-center gap-3 text-right">
          <div className="grid h-10 w-10 place-items-center rounded-md bg-[#071312] text-teal-200">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-black text-ink">Clinic Booking</span>
        </button>
        <nav className="hidden items-center gap-5 text-sm font-black text-slate-500 lg:flex">
          {publicNav.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`transition hover:text-clinic-700 ${
                page === item.id ? "text-clinic-700" : ""
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onAuth("login")}
            className="hidden h-10 rounded-md border border-line bg-white px-4 text-sm font-black text-ink transition hover:bg-slate-50 sm:inline-flex sm:items-center"
          >
            دخول
          </button>
          <button
            onClick={() => onAuth("bootstrap")}
            className="inline-flex h-10 items-center rounded-md bg-clinic-700 px-4 text-sm font-black text-white transition hover:bg-clinic-600"
          >
            ابدأ مجانًا
          </button>
        </div>
      </div>
    </header>
  );
}

function PublicFooter({
  onNavigate,
  onHome
}: {
  onNavigate: (page: PublicPageName) => void;
  onHome: () => void;
}) {
  return (
    <footer className="border-t border-line bg-white px-5 py-10 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <button onClick={onHome} className="text-lg font-black text-ink">
            Clinic Booking
          </button>
          <p className="mt-3 max-w-sm text-sm font-medium leading-7 text-slate-500">
            منصة حجز وتشغيل ذكية للعيادات: واتساب، AI، تقويم، وتذكيرات تلقائية.
          </p>
        </div>
        <div>
          <p className="font-black text-ink">الموقع</p>
          <div className="mt-4 grid gap-3 text-sm font-bold text-slate-500">
            {publicNav.map((item) => (
              <button key={item.id} onClick={() => onNavigate(item.id)} className="w-fit hover:text-clinic-700">
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-black text-ink">القانوني</p>
          <div className="mt-4 grid gap-3 text-sm font-bold text-slate-500">
            <button onClick={() => onNavigate("privacy")} className="w-fit hover:text-clinic-700">
              سياسة الخصوصية
            </button>
            <button onClick={() => onNavigate("terms")} className="w-fit hover:text-clinic-700">
              شروط الاستخدام
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

function PublicHero({ page }: { page: PublicPageName }) {
  const title = pageTitles[page];
  return (
    <section className="relative overflow-hidden bg-[#071312] px-5 py-20 text-white lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(20,184,166,.23),transparent_34%),radial-gradient(circle_at_25%_70%,rgba(251,191,36,.18),transparent_30%)]" />
      <div className="relative mx-auto max-w-7xl">
        <p className="text-sm font-black uppercase tracking-[0.24em] text-teal-200">{title.eyebrow}</p>
        <h1 className="mt-5 max-w-4xl text-4xl font-black leading-tight md:text-6xl">{title.title}</h1>
        <p className="mt-6 max-w-2xl text-lg font-semibold leading-9 text-white/70">{title.subtitle}</p>
      </div>
    </section>
  );
}

function AboutPage() {
  return (
    <div className="grid gap-12">
      <section className="grid gap-4 lg:grid-cols-3">
        {[
          ["للأطباء", "تقويم واضح وسهل لإدارة أيام العمل والمواعيد."],
          ["للاستقبال", "تقليل المكالمات المتكررة وتحويل الرسائل لطلبات منظمة."],
          ["للمرضى", "تجربة حجز بسيطة عبر واتساب بدون انتظار طويل."]
        ].map(([title, text]) => (
          <article key={title} className="rounded-lg border border-line bg-white p-6 shadow-soft">
            <h2 className="text-xl font-black text-ink">{title}</h2>
            <p className="mt-3 text-sm font-medium leading-7 text-slate-600">{text}</p>
          </article>
        ))}
      </section>
      <section className="rounded-lg border border-line bg-white p-8 shadow-soft">
        <p className="text-sm font-black text-clinic-700">رؤيتنا</p>
        <h2 className="mt-3 text-3xl font-black text-ink">نظام تشغيل يومي، مش مجرد صفحة حجز</h2>
        <p className="mt-4 max-w-3xl text-base font-medium leading-8 text-slate-600">
          العيادة تحتاج نظام يعرف مواعيد الأطباء، يفهم رسائل المرضى، يحترم الإجازات، ويصعّد الحالات
          غير الواضحة للفريق. لذلك المنصة مبنية حول التشغيل الفعلي داخل العيادة، وليس نموذج حجز
          بسيط فقط.
        </p>
      </section>
    </div>
  );
}

function FeaturesPage() {
  const features = [
    { icon: MessageCircle, title: "واتساب ثنائي الاتجاه", text: "حجز، إلغاء، وإعادة جدولة عبر الرسائل." },
    { icon: Bot, title: "AI حسب الباقة", text: "موديلات أقوى وحدود استخدام أعلى للباقات المدفوعة." },
    { icon: CalendarCheck, title: "منع التضارب", text: "تحقق من جداول الأطباء والمواعيد الموجودة." },
    { icon: Clock3, title: "تذكيرات تلقائية", text: "رسائل قبل 24 ساعة وقبل ساعتين من الموعد." },
    { icon: Users, title: "إدارة متعددة العيادات", text: "أكثر من عيادة وفريق إداري في نفس النظام." },
    { icon: ShieldCheck, title: "تصعيد آمن", text: "لو ثقة الـ AI قلت، الطلب يروح للفريق مباشرة." }
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {features.map((feature) => {
        const Icon = feature.icon;
        return (
          <article key={feature.title} className="rounded-lg border border-line bg-white p-6 shadow-soft">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-clinic-50 text-clinic-700">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-black text-ink">{feature.title}</h2>
            <p className="mt-3 text-sm font-medium leading-7 text-slate-600">{feature.text}</p>
          </article>
        );
      })}
    </section>
  );
}

function PricingPage({ onAuth }: { onAuth: (mode: AuthMode) => void }) {
  const plans = [
    ["Free", "$0", "تشغيل يدوي للعيادات الصغيرة", ["طبيب واحد", "50 موعد شهريًا", "بدون AI تلقائي"]],
    ["Pro", "$29", "AI للحجز عبر واتساب", ["Llama 3.1 8B", "2,000 رسالة AI", "Google Calendar"]],
    ["Elite", "$79", "AI أقوى للعيادات الأكبر", ["Llama 3.3 70B", "12,000 رسالة AI", "حد أطباء أعلى"]]
  ];

  return (
    <section className="grid gap-4 lg:grid-cols-3">
      {plans.map(([name, price, subtitle, features]) => (
        <article key={name as string} className="rounded-lg border border-line bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-ink">{name}</h2>
            {name === "Pro" && <span className="rounded-full bg-clinic-50 px-3 py-1 text-xs font-black text-clinic-700">Popular</span>}
          </div>
          <p className="mt-6 text-5xl font-black text-ink">{price}</p>
          <p className="mt-3 text-sm font-bold text-slate-500">{subtitle}</p>
          <ul className="mt-6 grid gap-3 text-sm font-semibold text-slate-700">
            {(features as string[]).map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-clinic-700" aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <button
            onClick={() => onAuth("bootstrap")}
            className="mt-7 inline-flex h-11 w-full items-center justify-center rounded-md bg-clinic-700 text-sm font-black text-white hover:bg-clinic-600"
          >
            ابدأ بهذه الباقة
          </button>
        </article>
      ))}
    </section>
  );
}

function FaqPage() {
  const faqs = [
    ["هل الباقة المجانية فيها AI؟", "لا. الباقة المجانية لتشغيل المواعيد يدويًا، ورسائل واتساب تتحول للفريق."],
    ["هل يمكن ربط Google Calendar؟", "نعم. كل طبيب يمكن ربطه بتقويمه لتجنب تضارب المواعيد."],
    ["ماذا يحدث لو AI غير متأكد؟", "يتم تصعيد الطلب للفريق بدل تنفيذ حجز غير دقيق."],
    ["هل النظام مناسب لأكثر من عيادة؟", "نعم. النظام مبني لإدارة أكثر من عيادة من لوحة واحدة."],
    ["هل الأسعار شهرية وسنوية؟", "نعم. صفحة Billing داخل الداشبورد تدعم الاختيار الشهري والسنوي."]
  ];

  return (
    <section className="grid gap-4">
      {faqs.map(([question, answer]) => (
        <article key={question} className="rounded-lg border border-line bg-white p-6 shadow-soft">
          <div className="flex items-start gap-3">
            <HelpCircle className="mt-1 h-5 w-5 shrink-0 text-clinic-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-black text-ink">{question}</h2>
              <p className="mt-2 text-sm font-medium leading-7 text-slate-600">{answer}</p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

function ContactPage() {
  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <form className="rounded-lg border border-line bg-white p-6 shadow-soft">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-bold text-slate-700">
            الاسم
            <input className="h-11 rounded-md border border-line px-3 outline-none focus:border-clinic-600" />
          </label>
          <label className="grid gap-1.5 text-sm font-bold text-slate-700">
            البريد الإلكتروني
            <input type="email" className="h-11 rounded-md border border-line px-3 outline-none focus:border-clinic-600" />
          </label>
        </div>
        <label className="mt-4 grid gap-1.5 text-sm font-bold text-slate-700">
          اسم العيادة
          <input className="h-11 rounded-md border border-line px-3 outline-none focus:border-clinic-600" />
        </label>
        <label className="mt-4 grid gap-1.5 text-sm font-bold text-slate-700">
          رسالتك
          <textarea className="min-h-36 rounded-md border border-line px-3 py-2 outline-none focus:border-clinic-600" />
        </label>
        <button type="button" className="mt-5 h-11 rounded-md bg-clinic-700 px-5 text-sm font-black text-white hover:bg-clinic-600">
          إرسال
        </button>
      </form>
      <aside className="grid gap-4">
        {[
          { icon: Mail, label: "Email", value: "support@clinicbooking.ai" },
          { icon: Phone, label: "Phone", value: "+20 100 000 0000" },
          { icon: MapPin, label: "Location", value: "Cairo, Egypt" }
        ].map((item) => {
          const ContactIcon = item.icon;
          return (
            <div key={item.label} className="rounded-lg border border-line bg-white p-5 shadow-soft">
              <ContactIcon className="h-5 w-5 text-clinic-700" aria-hidden="true" />
              <p className="mt-3 font-black text-ink">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">{item.value}</p>
            </div>
          );
        })}
      </aside>
    </section>
  );
}

function PolicyPage({ type }: { type: "privacy" | "terms" }) {
  const isPrivacy = type === "privacy";
  const sections = isPrivacy
    ? [
        ["البيانات التي نعالجها", "بيانات العيادة، الأطباء، المواعيد، وأرقام المرضى المطلوبة لتشغيل الحجز والتذكيرات."],
        ["استخدام البيانات", "نستخدم البيانات لتقديم الخدمة، تحسين التشغيل، إرسال التذكيرات، ومنع تضارب المواعيد."],
        ["التكاملات", "قد يتم إرسال بيانات محدودة إلى WhatsApp Business API وGoogle Calendar وموفر AI حسب إعداداتك."],
        ["التحكم", "مدير العيادة مسؤول عن ضبط الحسابات، حذف البيانات، وإدارة صلاحيات الفريق."]
      ]
    : [
        ["استخدام المنصة", "يجب استخدام المنصة لإدارة مواعيد عيادات حقيقية وبطريقة قانونية ومسؤولة."],
        ["الاشتراكات", "الباقات تحدد حدود AI والمميزات المتاحة، وقد تتغير بعد ربط بوابة الدفع."],
        ["الذكاء الاصطناعي", "نتائج AI مساعدة تشغيلية وليست نصيحة طبية، ويتم التصعيد للبشر عند انخفاض الثقة."],
        ["المسؤولية", "العيادة مسؤولة عن دقة بيانات الأطباء، ساعات العمل، والتواصل النهائي مع المرضى."]
      ];

  return (
    <section className="rounded-lg border border-line bg-white p-7 shadow-soft">
      <div className="grid gap-6">
        {sections.map(([title, text]) => (
          <div key={title}>
            <h2 className="text-xl font-black text-ink">{title}</h2>
            <p className="mt-2 text-sm font-medium leading-7 text-slate-600">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PublicPage({
  page,
  onNavigate,
  onHome,
  onAuth
}: {
  page: PublicPageName;
  onNavigate: (page: PublicPageName) => void;
  onHome: () => void;
  onAuth: (mode: AuthMode) => void;
}) {
  return (
    <div className="min-h-screen bg-[#f6f8f7]" dir="rtl">
      <PublicHeader page={page} onNavigate={onNavigate} onHome={onHome} onAuth={onAuth} />
      <PublicHero page={page} />
      <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        {page === "about" && <AboutPage />}
        {page === "features" && <FeaturesPage />}
        {page === "pricing" && <PricingPage onAuth={onAuth} />}
        {page === "faq" && <FaqPage />}
        {page === "contact" && <ContactPage />}
        {page === "privacy" && <PolicyPage type="privacy" />}
        {page === "terms" && <PolicyPage type="terms" />}
      </main>
      <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
        <div className="flex flex-col gap-4 rounded-lg bg-[#071312] p-6 text-white md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-black text-teal-200">Ready?</p>
            <h2 className="mt-2 text-2xl font-black">ابدأ عيادتك مجانًا ثم فعّل AI وقت ما تحتاج</h2>
          </div>
          <button
            onClick={() => onAuth("bootstrap")}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-5 text-sm font-black text-[#071312]"
          >
            إنشاء حساب
            <ChevronRight className="h-4 w-4 rotate-180" aria-hidden="true" />
          </button>
        </div>
      </section>
      <PublicFooter onNavigate={onNavigate} onHome={onHome} />
    </div>
  );
}
