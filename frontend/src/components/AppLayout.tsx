import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
  Tags
} from "lucide-react";
import type { ReactNode } from "react";
import type { Clinic } from "../types";
import { useAuth } from "../auth/AuthProvider";

export type ViewName = "dashboard" | "calendar" | "services" | "doctors" | "billing" | "settings";

const navItems: { id: ViewName; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "services", label: "Services", icon: Tags },
  { id: "doctors", label: "Doctors", icon: Stethoscope },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "settings", label: "Settings", icon: Settings }
];

export function AppLayout({
  clinics,
  selectedClinicId,
  onClinicChange,
  view,
  onViewChange,
  children
}: {
  clinics: Clinic[];
  selectedClinicId: number | null;
  onClinicChange: (clinicId: number) => void;
  view: ViewName;
  onViewChange: (view: ViewName) => void;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-line bg-white px-4 py-5 lg:block">
        <div className="flex h-full flex-col">
          <div className="px-2">
            <div className="text-lg font-bold text-ink">Clinic Booking</div>
            <div className="mt-1 text-sm text-slate-500">{user?.full_name}</div>
          </div>
          <nav className="mt-8 grid gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  className={`flex h-11 items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-clinic-50 text-clinic-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <button
            onClick={logout}
            className="mt-auto flex h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-ink"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-line bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Clinic</p>
              <select
                className="mt-1 h-10 min-w-64 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-clinic-600 focus:ring-2 focus:ring-clinic-100"
                value={selectedClinicId ?? ""}
                onChange={(event) => onClinicChange(Number(event.target.value))}
              >
                {clinics.map((clinic) => (
                  <option key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-6 gap-1 lg:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={`grid h-10 place-items-center rounded-md ${
                      view === item.id ? "bg-clinic-50 text-clinic-700" : "text-slate-600"
                    }`}
                    title={item.label}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </header>
        <main className="px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
