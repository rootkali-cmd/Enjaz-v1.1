import type { AppointmentStatus } from "../types";

const classes: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  completed: "bg-slate-100 text-slate-700 ring-slate-200",
  canceled: "bg-rose-50 text-rose-700 ring-rose-200",
  no_show: "bg-zinc-100 text-zinc-700 ring-zinc-200"
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${classes[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

