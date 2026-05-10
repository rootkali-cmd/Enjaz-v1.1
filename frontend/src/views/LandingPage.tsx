import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  ChevronRight,
  Gauge,
  MessageCircle,
  Play,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Zap
} from "lucide-react";
import type { PublicPageName } from "./PublicPage";

type AuthMode = "login" | "bootstrap";

const journey = [
  {
    eyebrow: "01 Intake",
    title: "يفهم رسائل المرضى",
    text: "المريض يكتب على واتساب بطريقة طبيعية، والنظام يستخرج الخدمة، التاريخ، الوقت، والاسم.",
    metric: "92%",
    metricLabel: "طلبات مفهومة تلقائيًا"
  },
  {
    eyebrow: "02 Schedule",
    title: "يتأكد من التوفر",
    text: "يتحقق من جداول الأطباء، الإجازات، والمواعيد الموجودة قبل تأكيد أي حجز.",
    metric: "0",
    metricLabel: "تضارب مواعيد"
  },
  {
    eyebrow: "03 Confirm",
    title: "يرسل التأكيد والتذكير",
    text: "رسائل تأكيد فورية وتذكيرات قبل 24 ساعة وقبل ساعتين لتقليل الغياب.",
    metric: "2x",
    metricLabel: "تذكيرات تلقائية"
  },
  {
    eyebrow: "04 Monitor",
    title: "يعرض كل شيء للفريق",
    text: "لو ثقة الـ AI قلت، الطلب يتحول للفريق مع سياق واضح بدل ما يضيع المريض.",
    metric: "<80%",
    metricLabel: "تصعيد آمن للبشر"
  }
];

const planCards = [
  {
    name: "Free",
    price: "$0",
    cadence: "مجاني للأبد",
    yearly: "بدون بطاقة دفع",
    badge: "للبداية",
    description: "تشغيل يدوي وبداية منظمة لأول عيادة.",
    features: ["لوحة مواعيد", "طبيب واحد", "تصعيد واتساب للفريق"],
    highlight: false
  },
  {
    name: "Pro",
    price: "$29",
    cadence: "شهريًا",
    yearly: "$290 سنويًا",
    badge: "الأكثر اختيارًا",
    description: "AI للحجز عبر واتساب مع تذكيرات وتقويم.",
    features: ["Llama 3.1 8B", "2,000 رسالة AI", "Google Calendar"],
    highlight: true
  },
  {
    name: "Elite",
    price: "$79",
    cadence: "شهريًا",
    yearly: "$790 سنويًا",
    badge: "للعيادات الكبيرة",
    description: "AI أقوى للعيادات عالية الضغط.",
    features: ["Llama 3.3 70B", "12,000 رسالة AI", "تصعيد أذكى"],
    highlight: false
  }
];

const heroFlow = [
  { title: "WhatsApp", body: "I need a tooth cleaning next Tuesday", icon: MessageCircle },
  { title: "AI extraction", body: "service: cleaning · confidence: 91%", icon: Bot },
  { title: "Calendar", body: "Dr. Salma · 11:00 available", icon: CalendarCheck }
];

function ProductConsole({ activeStep }: { activeStep: number }) {
  const current = journey[activeStep];

  return (
    <div className="product-console reveal">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <span className="text-xs font-bold text-white/45">clinic.ai/live</span>
      </div>
      <div className="grid gap-4 p-4 lg:grid-cols-[1fr_260px]">
        <div className="grid gap-3">
          {journey.map((step, index) => (
            <div
              key={step.eyebrow}
              className={`console-row ${activeStep === index ? "console-row-active" : ""}`}
            >
              <span className="text-xs font-black text-white/45">{step.eyebrow}</span>
              <span className="font-black text-white">{step.title}</span>
              <span className="text-sm text-white/55">{step.metricLabel}</span>
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.06] p-4">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-teal-200/70">Active flow</p>
          <h3 className="mt-4 text-2xl font-black text-white">{current.metric}</h3>
          <p className="mt-2 text-sm leading-6 text-white/65">{current.text}</p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-teal-300 to-amber-300 transition-all duration-700"
              style={{ width: `${(activeStep + 1) * 25}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingPage({
  onAuth,
  onNavigate
}: {
  onAuth: (mode: AuthMode) => void;
  onNavigate: (page: PublicPageName) => void;
}) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));

    const countItems = Array.from(document.querySelectorAll<HTMLElement>("[data-count]"));
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target as HTMLElement;
          const finalValue = Number(target.dataset.count || "0");
          const suffix = target.dataset.suffix || "";
          const start = performance.now();
          const duration = 1300;
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            target.textContent = `${Math.round(finalValue * eased).toLocaleString()}${suffix}`;
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
          countObserver.unobserve(target);
        });
      },
      { threshold: 0.45 }
    );
    countItems.forEach((item) => countObserver.observe(item));

    return () => {
      revealObserver.disconnect();
      countObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-journey-step]"));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveStep(Number((visible.target as HTMLElement).dataset.journeyStep));
      },
      { threshold: [0.35, 0.55, 0.75] }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-ink" dir="rtl">
      <section className="simple-hero-bg relative overflow-hidden text-white">
        <div className="simple-hero-grid" />

        <header className="fixed left-1/2 top-4 z-40 w-[min(1120px,calc(100%-24px))] -translate-x-1/2 rounded-lg border border-white/15 bg-[#071312]/75 px-4 py-3 shadow-2xl shadow-black/25 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-white/10 text-teal-200">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-base font-black">Clinic Booking</span>
            </div>
            <nav className="hidden items-center gap-6 text-sm font-bold text-white/65 md:flex">
              <button onClick={() => onNavigate("about")} className="transition hover:text-white">عن المنصة</button>
              <button onClick={() => onNavigate("features")} className="transition hover:text-white">المميزات</button>
              <button onClick={() => onNavigate("pricing")} className="transition hover:text-white">الباقات</button>
              <button onClick={() => onNavigate("contact")} className="transition hover:text-white">تواصل</button>
            </nav>
            <button
              onClick={() => onAuth("login")}
              className="h-10 rounded-md border border-white/15 bg-white/10 px-4 text-sm font-black text-white transition hover:bg-white/15"
            >
              تسجيل الدخول
            </button>
          </div>
        </header>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 pt-32 md:gap-10 lg:min-h-[780px] lg:grid-cols-[minmax(0,620px)_minmax(360px,1fr)] lg:px-8 lg:pb-20 lg:pt-36">
          <div className="reveal hero-copy-panel">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-black text-[#d9fff8] backdrop-blur">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              نظام تشغيل ذكي للعيادات الحديثة
            </div>
            <h1 className="text-4xl font-black leading-[1.16] md:text-6xl">
              حجز طبي يعمل كأنه فريق كامل على واتساب
            </h1>
            <p className="mt-6 max-w-xl text-base font-semibold leading-8 text-white/75 md:text-lg">
              لوحة إدارة، مساعد AI، تقويم، تذكيرات، وباقات مدفوعة تفتح ذكاء أقوى حسب حجم العيادة.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => onAuth("bootstrap")}
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-md bg-white px-5 text-sm font-black text-[#071312] transition hover:bg-[#d7fff8]"
              >
                ابدأ مجانًا
                <ArrowRight className="h-4 w-4 rotate-180 transition group-hover:-translate-x-1" aria-hidden="true" />
              </button>
              <button className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/20 bg-white/10 px-5 text-sm font-black text-white transition hover:bg-white/15">
                <Play className="h-4 w-4" aria-hidden="true" />
                مشاهدة التجربة
              </button>
            </div>
          </div>

          <div className="reveal min-w-0 self-center">
            <div className="hero-product-card">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <span className="text-sm font-black text-white">Live clinic flow</span>
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-black text-emerald-200">
                  AI active
                </span>
              </div>
              <div className="grid gap-3 p-4">
                {heroFlow.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="hero-product-row">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white/10 text-teal-200">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-white">{item.title}</p>
                        <p className="mt-1 text-sm leading-6 text-white/55">{item.body}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="landing-body">
        <section className="border-b border-line bg-white">
          <div className="mx-auto grid max-w-7xl gap-3 px-5 py-6 md:grid-cols-4 lg:px-8">
            {["Dentists", "Dermatologists", "Pediatricians", "WhatsApp AI"].map((item) => (
              <div key={item} className="feature-strip-card reveal">
                <Zap className="h-4 w-4 text-clinic-700" aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="journey" className="landing-section">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[minmax(0,1fr)_440px] lg:px-8">
            <div>
              <p className="reveal section-kicker">Booking workflow</p>
              <h2 className="reveal mt-3 max-w-2xl text-4xl font-black leading-tight text-ink">
                من أول رسالة واتساب لحد ما الموعد يظهر في التقويم
              </h2>
              <div className="mt-8 grid gap-4">
                {journey.map((step, index) => (
                  <article
                    key={step.eyebrow}
                    data-journey-step={index}
                    className={`workflow-step reveal ${activeStep === index ? "workflow-step-active" : ""}`}
                  >
                    <div className="workflow-step-index">{String(index + 1).padStart(2, "0")}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-black text-clinic-700">{step.eyebrow}</p>
                      <h3 className="mt-2 text-2xl font-black leading-9 text-ink">{step.title}</h3>
                      <p className="mt-3 max-w-2xl text-sm font-semibold leading-7 text-slate-600">{step.text}</p>
                    </div>
                    <div className="workflow-step-metric">
                      <span>{step.metric}</span>
                      <small>{step.metricLabel}</small>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div className="lg:sticky lg:top-28 lg:self-start">
              <ProductConsole activeStep={activeStep} />
            </div>
          </div>
        </section>

        <section id="numbers" className="metrics-band">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
            <div className="reveal mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="section-kicker section-kicker-light">Reliable by design</p>
                <h2 className="mt-3 text-4xl font-black leading-tight text-white">أرقام واضحة للفريق والإدارة</h2>
              </div>
              <p className="max-w-xl text-sm font-semibold leading-7 text-white/65">
                التذكيرات، منع التعارض، وتصعيد الحالات الحساسة متبنية في قلب النظام.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-4">
              {[
                ["24", "h", "تذكير قبل الموعد"],
                ["2", "h", "تذكير أخير تلقائي"],
                ["12000", "+", "رسالة AI في Elite"],
                ["99", "%", "مسارات محمية بالتصعيد"]
              ].map(([count, suffix, label]) => (
                <div key={label} className="metric-card reveal">
                  <p className="text-4xl font-black text-white md:text-5xl">
                    <span data-count={count} data-suffix={suffix}>0{suffix}</span>
                  </p>
                  <p className="mt-3 text-sm font-bold leading-6 text-white/60">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="plans" className="landing-section">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="reveal section-kicker">Pricing</p>
                <h2 className="reveal mt-2 text-4xl font-black leading-tight text-ink">باقات تبدأ مجانية وتكبر معاك</h2>
              </div>
              <div className="reveal inline-flex w-fit rounded-md border border-line bg-white p-1 text-xs font-black text-slate-600 shadow-sm">
                <span className="rounded bg-clinic-700 px-3 py-2 text-white">شهري</span>
                <span className="px-3 py-2">سنوي وفر شهرين</span>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              {planCards.map((plan) => (
                <article
                  key={plan.name}
                  className={`pricing-card reveal ${plan.highlight ? "pricing-card-featured" : ""}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xl font-black text-ink">{plan.name}</h3>
                    <span className="rounded-full bg-clinic-50 px-3 py-1 text-xs font-black text-clinic-700">
                      {plan.badge}
                    </span>
                  </div>
                  <div className="mt-7 flex items-end gap-2">
                    <p className="text-5xl font-black text-ink">{plan.price}</p>
                    <span className="pb-2 text-sm font-black text-slate-500">{plan.cadence}</span>
                  </div>
                  <p className="mt-2 text-xs font-bold text-slate-400">سنوي: {plan.yearly}</p>
                  <p className="mt-5 min-h-12 text-sm font-semibold leading-6 text-slate-600">{plan.description}</p>
                  <ul className="mt-6 grid gap-3 text-sm font-semibold text-slate-700">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-clinic-700" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => onAuth("bootstrap")}
                    className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#071312] px-5 text-sm font-black text-white transition hover:bg-clinic-700"
                  >
                    اختيار الباقة
                    <ChevronRight className="h-4 w-4 rotate-180" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
          <div className="reveal cta-panel">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-black text-teal-100">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Human fallback included
              </div>
              <h2 className="text-3xl font-black leading-tight text-white">خلي الحجز ذكي من غير ما تفقد السيطرة</h2>
              <p className="mt-3 max-w-2xl text-sm font-semibold leading-7 text-white/70">
                الـ AI يساعد، ولو الثقة قلت الطلب يروح للفريق. ده مناسب للعيادات اللي محتاجة سرعة وأمان في نفس الوقت.
              </p>
            </div>
            <button
              onClick={() => onAuth("bootstrap")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-white px-5 text-sm font-black text-[#071312] transition hover:bg-[#d7fff8]"
            >
              ابدأ الآن
              <Gauge className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#061313] px-5 py-8 text-sm font-semibold text-white/55 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <span className="font-black text-white">Clinic Booking</span>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => onNavigate("about")} className="hover:text-white">عن المنصة</button>
            <button onClick={() => onNavigate("features")} className="hover:text-white">المميزات</button>
            <button onClick={() => onNavigate("pricing")} className="hover:text-white">الباقات</button>
            <button onClick={() => onNavigate("faq")} className="hover:text-white">الأسئلة</button>
            <button onClick={() => onNavigate("privacy")} className="hover:text-white">الخصوصية</button>
            <button onClick={() => onNavigate("terms")} className="hover:text-white">الشروط</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
