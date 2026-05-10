import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Building2, LockKeyhole } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/Button";
import { Field } from "../components/Field";

export function Login({
  initialMode = "login",
  onBack
}: {
  initialMode?: "login" | "bootstrap";
  onBack?: () => void;
}) {
  const { login, bootstrap } = useAuth();
  const [mode, setMode] = useState<"login" | "bootstrap">(initialMode);
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("ChangeMe123!");
  const [fullName, setFullName] = useState("Clinic Admin");
  const [clinicName, setClinicName] = useState("Downtown Dental Clinic");
  const [specialty, setSpecialty] = useState("dental");
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (mode === "bootstrap") {
        await bootstrap({
          email,
          password,
          full_name: fullName,
          clinic_name: clinicName,
          specialty,
          timezone
        });
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f6f8f7] px-4" dir="rtl">
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-8 shadow-soft">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-clinic-700"
          >
            <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
            الرجوع للصفحة الرئيسية
          </button>
        )}
        <div className="mb-7 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-clinic-50 text-clinic-700">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">Clinic Booking</h1>
            <p className="text-sm text-slate-500">لوحة إدارة العيادة</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-md border border-line bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`h-9 rounded text-sm font-semibold ${
              mode === "login" ? "bg-white text-ink shadow-sm" : "text-slate-500"
            }`}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => setMode("bootstrap")}
            className={`h-9 rounded text-sm font-semibold ${
              mode === "bootstrap" ? "bg-white text-ink shadow-sm" : "text-slate-500"
            }`}
          >
            إنشاء حساب
          </button>
        </div>

        <form className="grid gap-4" onSubmit={onSubmit}>
          {mode === "bootstrap" && (
            <>
              <Field label="الاسم بالكامل" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              <Field
                label="اسم العيادة"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
              />
              <Field label="التخصص" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
              <Field label="المنطقة الزمنية" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
            </>
          )}
          <Field label="البريد الإلكتروني" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field
            label="كلمة المرور"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}
          <Button disabled={submitting} className="w-full">
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            {submitting ? "جاري التنفيذ..." : mode === "login" ? "تسجيل الدخول" : "إنشاء العيادة"}
          </Button>
        </form>
      </div>
    </div>
  );
}
