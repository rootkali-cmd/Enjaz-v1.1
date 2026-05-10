import { FormEvent, useEffect, useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { CalendarPlus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/Button";
import { Field, SelectField, TextareaField } from "../components/Field";
import { StatusBadge } from "../components/StatusBadge";
import type { Appointment, AppointmentType, Doctor } from "../types";

function localInputValue(date = new Date()) {
  const copy = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return copy.toISOString().slice(0, 16);
}

export function CalendarView({ clinicId }: { clinicId: number }) {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [types, setTypes] = useState<AppointmentType[]>([]);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [typeId, setTypeId] = useState("");
  const [startAt, setStartAt] = useState(localInputValue());
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!token) return;
    const from = new Date();
    from.setMonth(from.getMonth() - 1);
    const to = new Date();
    to.setMonth(to.getMonth() + 3);
    const [appointmentData, doctorData, typeData] = await Promise.all([
      api.appointments(token, clinicId, { from: from.toISOString(), to: to.toISOString() }),
      api.doctors(token, clinicId),
      api.appointmentTypes(token, clinicId)
    ]);
    setAppointments(appointmentData);
    setDoctors(doctorData.filter((doctor) => doctor.is_active));
    setTypes(typeData.filter((type) => type.is_active));
    setDoctorId((current) => current || String(doctorData.find((doctor) => doctor.is_active)?.id ?? ""));
    setTypeId((current) => current || String(typeData.find((type) => type.is_active)?.id ?? ""));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Could not load calendar."));
  }, [clinicId, token]);

  const events = useMemo(
    () =>
      appointments.map((appointment) => ({
        id: String(appointment.id),
        title: `${appointment.patient.name} · ${appointment.appointment_type.name}`,
        start: appointment.start_at,
        end: appointment.end_at,
        backgroundColor: appointment.appointment_type.color,
        borderColor: appointment.appointment_type.color,
        textColor: "#ffffff"
      })),
    [appointments]
  );

  async function createAppointment(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await api.createAppointment(token, clinicId, {
        doctor_id: Number(doctorId),
        appointment_type_id: Number(typeId),
        patient: { name: patientName, phone: patientPhone },
        start_at: new Date(startAt).toISOString(),
        notes
      });
      setPatientName("");
      setPatientPhone("");
      setNotes("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create appointment.");
    } finally {
      setLoading(false);
    }
  }

  async function moveAppointment(info: {
    event: { id: string; start: Date | null };
    revert: () => void;
  }) {
    if (!token || !info.event.start) return;
    try {
      await api.updateAppointment(token, Number(info.event.id), {
        start_at: info.event.start.toISOString()
      } as Partial<Appointment>);
      await load();
    } catch (err) {
      info.revert();
      setError(err instanceof Error ? err.message : "Could not move appointment.");
    }
  }

  async function cancelSelected() {
    if (!token || !selected) return;
    try {
      await api.cancelAppointment(token, selected.id);
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel appointment.");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <section className="rounded-lg border border-line bg-white p-4 shadow-soft">
        <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">Calendar</h1>
            <p className="text-sm text-slate-500">Drag appointments to reschedule.</p>
          </div>
        </div>
        {error && (
          <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay"
          }}
          nowIndicator
          editable
          selectable
          height="auto"
          slotMinTime="07:00:00"
          slotMaxTime="21:00:00"
          events={events}
          eventDrop={moveAppointment}
          eventClick={(info) => {
            const appointment = appointments.find((item) => item.id === Number(info.event.id));
            setSelected(appointment ?? null);
          }}
          select={(info) => setStartAt(localInputValue(info.start))}
        />
      </section>

      <aside className="grid gap-4">
        <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-ink">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            New appointment
          </h2>
          <form className="grid gap-4" onSubmit={createAppointment}>
            <Field label="Patient name" required value={patientName} onChange={(e) => setPatientName(e.target.value)} />
            <Field label="Phone" required value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} />
            <SelectField label="Doctor" required value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="" disabled>
                Select doctor
              </option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </option>
              ))}
            </SelectField>
            <SelectField label="Service" required value={typeId} onChange={(e) => setTypeId(e.target.value)}>
              <option value="" disabled>
                Select service
              </option>
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </SelectField>
            <Field
              label="Start"
              type="datetime-local"
              required
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
            />
            <TextareaField label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <Button disabled={loading}>{loading ? "Saving..." : "Book appointment"}</Button>
          </form>
        </section>

        {selected && (
          <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-ink">{selected.patient.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{selected.patient.phone}</p>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <div className="mt-4 grid gap-2 text-sm text-slate-700">
              <p>{selected.appointment_type.name}</p>
              <p>{selected.doctor.name}</p>
              <p>{new Date(selected.start_at).toLocaleString()}</p>
            </div>
            <Button className="mt-5 w-full" variant="danger" onClick={cancelSelected}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Cancel appointment
            </Button>
          </section>
        )}
      </aside>
    </div>
  );
}

