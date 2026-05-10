import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { MetricCard } from "../components/MetricCard";
import { StatusBadge } from "../components/StatusBadge";
import type { DashboardSummary } from "../types";

export function Dashboard({ clinicId }: { clinicId: number }) {
  const { token } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .dashboard(token, clinicId)
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load dashboard."));
  }, [clinicId, token]);

  if (error) {
    return <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</div>;
  }

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Today, upcoming bookings, and recent outcomes.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Today" value={summary?.today ?? 0} icon={CalendarClock} tone="bg-cyan-50 text-cyan-700" />
        <MetricCard label="Upcoming" value={summary?.upcoming ?? 0} icon={Clock3} tone="bg-amber-50 text-amber-700" />
        <MetricCard
          label="Completed"
          value={summary?.completed ?? 0}
          icon={CheckCircle2}
          tone="bg-emerald-50 text-emerald-700"
        />
        <MetricCard label="Canceled" value={summary?.canceled ?? 0} icon={XCircle} tone="bg-rose-50 text-rose-700" />
      </div>
      <section className="rounded-lg border border-line bg-white shadow-soft">
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-bold text-ink">Appointments</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Patient</th>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {(summary?.appointments ?? []).map((appointment) => (
                <tr key={appointment.id}>
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">
                    {new Date(appointment.start_at).toLocaleString()}
                  </td>
                  <td className="px-5 py-4">{appointment.patient.name}</td>
                  <td className="px-5 py-4">{appointment.doctor.name}</td>
                  <td className="px-5 py-4">{appointment.appointment_type.name}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={appointment.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

