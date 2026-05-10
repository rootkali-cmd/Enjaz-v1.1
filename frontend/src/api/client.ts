import type {
  AdminUser,
  Appointment,
  AppointmentStatus,
  AppointmentType,
  BillingCycle,
  Clinic,
  ClinicSubscription,
  DashboardSummary,
  Doctor,
  Holiday,
  SubscriptionCatalog,
  SubscriptionPlan,
  Token
} from "../types";

const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.PROD ? "/_backend/api/v1" : "http://localhost:8000/api/v1");

interface RequestOptions extends RequestInit {
  token?: string | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const payload = await response.json();
      message = payload.detail ?? message;
    } catch {
      // Keep the HTTP status text when the body is empty.
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    request<Token>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }),
  bootstrap: (payload: {
    email: string;
    password: string;
    full_name: string;
    clinic_name: string;
    specialty: string;
    timezone: string;
  }) =>
    request<Token>("/auth/bootstrap", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  me: (token: string) => request<AdminUser>("/auth/me", { token }),
  clinics: (token: string) => request<Clinic[]>("/clinics", { token }),
  subscriptionPlans: (token: string) => request<SubscriptionCatalog>("/billing/plans", { token }),
  subscription: (token: string, clinicId: number) =>
    request<ClinicSubscription>(`/billing/clinics/${clinicId}/subscription`, { token }),
  updateSubscription: (
    token: string,
    clinicId: number,
    payload: { plan: SubscriptionPlan; billing_cycle: BillingCycle }
  ) =>
    request<ClinicSubscription>(`/billing/clinics/${clinicId}/subscription`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload)
    }),
  createClinic: (token: string, payload: Partial<Clinic>) =>
    request<Clinic>("/clinics", {
      method: "POST",
      token,
      body: JSON.stringify(payload)
    }),
  updateClinic: (token: string, clinicId: number, payload: Partial<Clinic>) =>
    request<Clinic>(`/clinics/${clinicId}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload)
    }),
  dashboard: (token: string, clinicId: number) =>
    request<DashboardSummary>(`/clinics/${clinicId}/dashboard`, { token }),
  appointments: (
    token: string,
    clinicId: number,
    params: { from?: string; to?: string; status?: AppointmentStatus } = {}
  ) => {
    const query = new URLSearchParams();
    if (params.from) query.set("from", params.from);
    if (params.to) query.set("to", params.to);
    if (params.status) query.set("status", params.status);
    return request<Appointment[]>(
      `/clinics/${clinicId}/appointments${query.size ? `?${query}` : ""}`,
      { token }
    );
  },
  createAppointment: (
    token: string,
    clinicId: number,
    payload: {
      doctor_id: number;
      appointment_type_id: number;
      patient: { name: string; phone: string };
      start_at: string;
      notes?: string;
    }
  ) =>
    request<Appointment>(`/clinics/${clinicId}/appointments`, {
      method: "POST",
      token,
      body: JSON.stringify(payload)
    }),
  updateAppointment: (token: string, appointmentId: number, payload: Partial<Appointment>) =>
    request<Appointment>(`/appointments/${appointmentId}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(payload)
    }),
  cancelAppointment: (token: string, appointmentId: number) =>
    request<void>(`/appointments/${appointmentId}`, { method: "DELETE", token }),
  appointmentTypes: (token: string, clinicId: number) =>
    request<AppointmentType[]>(`/clinics/${clinicId}/appointment-types`, { token }),
  createAppointmentType: (token: string, clinicId: number, payload: Partial<AppointmentType>) =>
    request<AppointmentType>(`/clinics/${clinicId}/appointment-types`, {
      method: "POST",
      token,
      body: JSON.stringify(payload)
    }),
  updateAppointmentType: (token: string, id: number, payload: Partial<AppointmentType>) =>
    request<AppointmentType>(`/appointment-types/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload)
    }),
  deleteAppointmentType: (token: string, id: number) =>
    request<void>(`/appointment-types/${id}`, { method: "DELETE", token }),
  doctors: (token: string, clinicId: number) =>
    request<Doctor[]>(`/clinics/${clinicId}/doctors`, { token }),
  createDoctor: (token: string, clinicId: number, payload: Partial<Doctor>) =>
    request<Doctor>(`/clinics/${clinicId}/doctors`, {
      method: "POST",
      token,
      body: JSON.stringify(payload)
    }),
  updateDoctor: (token: string, id: number, payload: Partial<Doctor>) =>
    request<Doctor>(`/doctors/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload)
    }),
  deleteDoctor: (token: string, id: number) =>
    request<void>(`/doctors/${id}`, { method: "DELETE", token }),
  holidays: (token: string, clinicId: number) =>
    request<Holiday[]>(`/clinics/${clinicId}/holidays`, { token }),
  createHoliday: (token: string, clinicId: number, payload: Partial<Holiday>) =>
    request<Holiday>(`/clinics/${clinicId}/holidays`, {
      method: "POST",
      token,
      body: JSON.stringify(payload)
    }),
  deleteHoliday: (token: string, id: number) =>
    request<void>(`/clinics/holidays/${id}`, { method: "DELETE", token })
};
