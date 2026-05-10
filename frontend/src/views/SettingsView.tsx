import { FormEvent, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/Button";
import { Field } from "../components/Field";
import type { Clinic, Holiday } from "../types";

export function SettingsView({
  clinic,
  onClinicSaved
}: {
  clinic: Clinic;
  onClinicSaved: (clinic: Clinic) => void;
}) {
  const { token } = useAuth();
  const [name, setName] = useState(clinic.name);
  const [specialty, setSpecialty] = useState(clinic.specialty);
  const [timezone, setTimezone] = useState(clinic.timezone);
  const [phone, setPhone] = useState(clinic.phone ?? "");
  const [address, setAddress] = useState(clinic.address ?? "");
  const [whatsappPhoneNumberId, setWhatsappPhoneNumberId] = useState(
    clinic.whatsapp_phone_number_id ?? ""
  );
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidayDate, setHolidayDate] = useState("");
  const [holidayReason, setHolidayReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setName(clinic.name);
    setSpecialty(clinic.specialty);
    setTimezone(clinic.timezone);
    setPhone(clinic.phone ?? "");
    setAddress(clinic.address ?? "");
    setWhatsappPhoneNumberId(clinic.whatsapp_phone_number_id ?? "");
  }, [clinic]);

  async function loadHolidays() {
    if (!token) return;
    setHolidays(await api.holidays(token, clinic.id));
  }

  useEffect(() => {
    loadHolidays().catch((err) => setError(err instanceof Error ? err.message : "Could not load holidays."));
  }, [clinic.id, token]);

  async function saveClinic(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setMessage(null);
    try {
      const updated = await api.updateClinic(token, clinic.id, {
        name,
        specialty,
        timezone,
        phone: phone || null,
        address: address || null,
        whatsapp_phone_number_id: whatsappPhoneNumberId || null
      });
      onClinicSaved(updated);
      setMessage("Settings saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    }
  }

  async function createHoliday(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    await api.createHoliday(token, clinic.id, {
      date: holidayDate,
      reason: holidayReason || null,
      is_closed: true
    });
    setHolidayDate("");
    setHolidayReason("");
    await loadHolidays();
  }

  async function deleteHoliday(holiday: Holiday) {
    if (!token) return;
    await api.deleteHoliday(token, holiday.id);
    await loadHolidays();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h1 className="text-xl font-bold text-ink">Clinic settings</h1>
        <form className="mt-5 grid gap-4" onSubmit={saveClinic}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Clinic name" required value={name} onChange={(e) => setName(e.target.value)} />
            <Field label="Specialty" required value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
            <Field label="Timezone" required value={timezone} onChange={(e) => setTimezone(e.target.value)} />
            <Field label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <Field label="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <Field
            label="WhatsApp phone number ID"
            value={whatsappPhoneNumberId}
            onChange={(e) => setWhatsappPhoneNumberId(e.target.value)}
          />
          {error && <div className="rounded-md bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</div>}
          {message && <div className="rounded-md bg-emerald-50 p-3 text-sm font-medium text-emerald-700">{message}</div>}
          <Button>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save settings
          </Button>
        </form>
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h2 className="font-bold text-ink">Holidays</h2>
        <form className="mt-4 grid gap-3" onSubmit={createHoliday}>
          <Field label="Date" type="date" required value={holidayDate} onChange={(e) => setHolidayDate(e.target.value)} />
          <Field label="Reason" value={holidayReason} onChange={(e) => setHolidayReason(e.target.value)} />
          <Button>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add holiday
          </Button>
        </form>
        <div className="mt-5 divide-y divide-line">
          {holidays.map((holiday) => (
            <div key={holiday.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-semibold text-ink">{holiday.date}</p>
                <p className="text-sm text-slate-500">{holiday.reason || "Closed"}</p>
              </div>
              <Button variant="secondary" onClick={() => deleteHoliday(holiday)} title="Delete holiday">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

