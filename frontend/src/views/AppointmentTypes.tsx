import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/Button";
import { Field, TextareaField } from "../components/Field";
import type { AppointmentType } from "../types";

const defaultColor = "#0f766e";

export function AppointmentTypes({ clinicId }: { clinicId: number }) {
  const { token } = useAuth();
  const [types, setTypes] = useState<AppointmentType[]>([]);
  const [editing, setEditing] = useState<AppointmentType | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(30);
  const [price, setPrice] = useState("");
  const [color, setColor] = useState(defaultColor);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    setTypes(await api.appointmentTypes(token, clinicId));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Could not load services."));
  }, [clinicId, token]);

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setDuration(30);
    setPrice("");
    setColor(defaultColor);
  }

  function edit(type: AppointmentType) {
    setEditing(type);
    setName(type.name);
    setDescription(type.description ?? "");
    setDuration(type.duration_minutes);
    setPrice(type.price_cents ? String(type.price_cents / 100) : "");
    setColor(type.color);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    const payload = {
      name,
      description,
      duration_minutes: duration,
      price_cents: price ? Math.round(Number(price) * 100) : null,
      color,
      is_active: true
    };
    try {
      if (editing) {
        await api.updateAppointmentType(token, editing.id, payload);
      } else {
        await api.createAppointmentType(token, clinicId, payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save service.");
    }
  }

  async function remove(type: AppointmentType) {
    if (!token) return;
    await api.deleteAppointmentType(token, type.id);
    await load();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="rounded-lg border border-line bg-white shadow-soft">
        <div className="border-b border-line px-5 py-4">
          <h1 className="text-xl font-bold text-ink">Services</h1>
        </div>
        {error && <div className="m-5 rounded-md bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</div>}
        <div className="divide-y divide-line">
          {types.map((type) => (
            <div key={type.id} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-1 h-4 w-4 rounded-full" style={{ backgroundColor: type.color }} />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-ink">{type.name}</h2>
                    {!type.is_active && <span className="text-xs font-semibold text-slate-400">Inactive</span>}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {type.duration_minutes} min
                    {type.price_cents ? ` · ${(type.price_cents / 100).toFixed(2)}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => edit(type)} title="Edit service">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button variant="secondary" onClick={() => remove(type)} title="Disable service">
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
          {editing ? "Edit service" : "Add service"}
        </h2>
        <form className="grid gap-4" onSubmit={save}>
          <Field label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <TextareaField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Field
            label="Duration minutes"
            type="number"
            min={5}
            max={360}
            required
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
          <Field label="Price" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
          <Field label="Color" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <div className="flex gap-2">
            <Button>{editing ? "Save changes" : "Create service"}</Button>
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

