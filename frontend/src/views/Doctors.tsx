import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/Button";
import { Field, SelectField } from "../components/Field";
import type { Doctor, DoctorSchedule } from "../types";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const defaultSchedules: DoctorSchedule[] = [0, 1, 2, 3, 4].map((weekday) => ({
  weekday,
  start_time: "09:00",
  end_time: "17:00",
  is_active: true
}));

export function Doctors({ clinicId }: { clinicId: number }) {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [calendarId, setCalendarId] = useState("");
  const [schedules, setSchedules] = useState<DoctorSchedule[]>(defaultSchedules);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    setDoctors(await api.doctors(token, clinicId));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Could not load doctors."));
  }, [clinicId, token]);

  function resetForm() {
    setEditing(null);
    setName("");
    setSpecialty("");
    setPhone("");
    setEmail("");
    setCalendarId("");
    setSchedules(defaultSchedules);
  }

  function edit(doctor: Doctor) {
    setEditing(doctor);
    setName(doctor.name);
    setSpecialty(doctor.specialty);
    setPhone(doctor.phone ?? "");
    setEmail(doctor.email ?? "");
    setCalendarId(doctor.google_calendar_id ?? "");
    setSchedules(doctor.schedules.length ? doctor.schedules : defaultSchedules);
  }

  function updateSchedule(index: number, field: keyof DoctorSchedule, value: string | boolean | number) {
    setSchedules((current) =>
      current.map((schedule, idx) => (idx === index ? { ...schedule, [field]: value } : schedule))
    );
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    const payload = {
      name,
      specialty,
      phone: phone || null,
      email: email || null,
      google_calendar_id: calendarId || null,
      is_active: true,
      schedules
    };
    try {
      if (editing) {
        await api.updateDoctor(token, editing.id, payload);
      } else {
        await api.createDoctor(token, clinicId, payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save doctor.");
    }
  }

  async function remove(doctor: Doctor) {
    if (!token) return;
    await api.deleteDoctor(token, doctor.id);
    await load();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <section className="rounded-lg border border-line bg-white shadow-soft">
        <div className="border-b border-line px-5 py-4">
          <h1 className="text-xl font-bold text-ink">Doctors</h1>
        </div>
        {error && <div className="m-5 rounded-md bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</div>}
        <div className="divide-y divide-line">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-ink">{doctor.name}</h2>
                  {!doctor.is_active && <span className="text-xs font-semibold text-slate-400">Inactive</span>}
                </div>
                <p className="mt-1 text-sm text-slate-500">{doctor.specialty}</p>
                <p className="mt-2 text-xs font-medium text-slate-500">
                  {doctor.schedules.length} schedule blocks
                  {doctor.google_calendar_id ? " · Google Calendar linked" : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => edit(doctor)} title="Edit doctor">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button variant="secondary" onClick={() => remove(doctor)} title="Disable doctor">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h2 className="mb-4 flex items-center gap-2 font-bold text-ink">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {editing ? "Edit doctor" : "Add doctor"}
        </h2>
        <form className="grid gap-4" onSubmit={save}>
          <Field label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <Field label="Specialty" required value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
          <Field label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Google calendar ID" value={calendarId} onChange={(e) => setCalendarId(e.target.value)} />

          <div className="grid gap-3">
            <div className="text-sm font-semibold text-slate-700">Schedule</div>
            {schedules.map((schedule, index) => (
              <div key={index} className="grid grid-cols-[1fr_96px_96px_40px] gap-2">
                <SelectField
                  label="Day"
                  value={schedule.weekday}
                  onChange={(e) => updateSchedule(index, "weekday", Number(e.target.value))}
                >
                  {weekdays.map((day, weekday) => (
                    <option key={day} value={weekday}>
                      {day}
                    </option>
                  ))}
                </SelectField>
                <Field
                  label="Start"
                  type="time"
                  value={schedule.start_time}
                  onChange={(e) => updateSchedule(index, "start_time", e.target.value)}
                />
                <Field
                  label="End"
                  type="time"
                  value={schedule.end_time}
                  onChange={(e) => updateSchedule(index, "end_time", e.target.value)}
                />
                <label className="grid place-items-end text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={schedule.is_active}
                    onChange={(e) => updateSchedule(index, "is_active", e.target.checked)}
                    className="mb-3 h-4 w-4 rounded border-line text-clinic-700"
                  />
                </label>
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setSchedules((current) => [
                  ...current,
                  { weekday: 0, start_time: "09:00", end_time: "17:00", is_active: true }
                ])
              }
            >
              Add schedule block
            </Button>
          </div>

          <div className="flex gap-2">
            <Button>{editing ? "Save changes" : "Create doctor"}</Button>
            {editing && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}

