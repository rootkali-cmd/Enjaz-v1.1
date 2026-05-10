import { useEffect, useMemo, useState } from "react";
import { api } from "./api/client";
import { useAuth } from "./auth/AuthProvider";
import { AppLayout, type ViewName } from "./components/AppLayout";
import { AppointmentTypes } from "./views/AppointmentTypes";
import { BillingView } from "./views/BillingView";
import { CalendarView } from "./views/CalendarView";
import { Dashboard } from "./views/Dashboard";
import { Doctors } from "./views/Doctors";
import { LandingPage } from "./views/LandingPage";
import { Login } from "./views/Login";
import { PublicPage, type PublicPageName } from "./views/PublicPage";
import { SettingsView } from "./views/SettingsView";
import type { Clinic, ClinicSubscription } from "./types";

type PublicView = "landing" | "login" | "bootstrap" | PublicPageName;

const publicPages: PublicPageName[] = [
  "about",
  "features",
  "pricing",
  "faq",
  "contact",
  "privacy",
  "terms"
];

function App() {
  const { token } = useAuth();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedClinicId, setSelectedClinicId] = useState<number | null>(null);
  const [view, setView] = useState<ViewName>("dashboard");
  const [publicView, setPublicView] = useState<PublicView>("landing");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .clinics(token)
      .then((data) => {
        setClinics(data);
        setSelectedClinicId((current) => current ?? data[0]?.id ?? null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load clinics."));
  }, [token]);

  const selectedClinic = useMemo(
    () => clinics.find((clinic) => clinic.id === selectedClinicId) ?? null,
    [clinics, selectedClinicId]
  );

  function applySubscription(subscription: ClinicSubscription) {
    setClinics((current) =>
      current.map((clinic) =>
        clinic.id === subscription.clinic_id
          ? {
              ...clinic,
              subscription_plan: subscription.plan,
              subscription_billing_cycle: subscription.billing_cycle,
              subscription_status: subscription.status,
              subscription_current_period_end: subscription.current_period_end,
              ai_requests_used_this_month: subscription.ai_requests_used_this_month
            }
          : clinic
      )
    );
  }

  if (!token) {
    if (publicView === "landing") {
      return (
        <LandingPage
          onAuth={(mode) => setPublicView(mode)}
          onNavigate={(page) => setPublicView(page)}
        />
      );
    }
    if (publicPages.includes(publicView as PublicPageName)) {
      return (
        <PublicPage
          page={publicView as PublicPageName}
          onNavigate={(page) => setPublicView(page)}
          onHome={() => setPublicView("landing")}
          onAuth={(mode) => setPublicView(mode)}
        />
      );
    }
    return (
      <Login
        initialMode={publicView as "login" | "bootstrap"}
        onBack={() => setPublicView("landing")}
      />
    );
  }

  if (error) {
    return <div className="m-6 rounded-md border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</div>;
  }

  if (!selectedClinic) {
    return <div className="m-6 rounded-md border border-line bg-white p-4 shadow-soft">Loading...</div>;
  }

  return (
    <AppLayout
      clinics={clinics}
      selectedClinicId={selectedClinicId}
      onClinicChange={setSelectedClinicId}
      view={view}
      onViewChange={setView}
    >
      {view === "dashboard" && <Dashboard clinicId={selectedClinic.id} />}
      {view === "calendar" && <CalendarView clinicId={selectedClinic.id} />}
      {view === "services" && <AppointmentTypes clinicId={selectedClinic.id} />}
      {view === "doctors" && <Doctors clinicId={selectedClinic.id} />}
      {view === "billing" && (
        <BillingView clinicId={selectedClinic.id} onSubscriptionChanged={applySubscription} />
      )}
      {view === "settings" && (
        <SettingsView
          clinic={selectedClinic}
          onClinicSaved={(clinic) =>
            setClinics((current) => current.map((item) => (item.id === clinic.id ? clinic : item)))
          }
        />
      )}
    </AppLayout>
  );
}

export default App;
