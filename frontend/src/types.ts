export type AppointmentStatus = "pending" | "confirmed" | "completed" | "canceled" | "no_show";
export type AppointmentSource = "dashboard" | "whatsapp" | "google_calendar";
export type SubscriptionPlan = "free" | "pro" | "elite";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus = "active" | "past_due" | "canceled";

export interface Token {
  access_token: string;
  token_type: "bearer";
}

export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  is_superuser: boolean;
}

export interface Clinic {
  id: number;
  name: string;
  specialty: string;
  timezone: string;
  phone?: string | null;
  address?: string | null;
  whatsapp_phone_number_id?: string | null;
  subscription_plan: SubscriptionPlan;
  subscription_billing_cycle: BillingCycle;
  subscription_status: SubscriptionStatus;
  subscription_current_period_end?: string | null;
  ai_requests_used_this_month: number;
}

export interface AppointmentType {
  id: number;
  clinic_id: number;
  name: string;
  description?: string | null;
  duration_minutes: number;
  price_cents?: number | null;
  color: string;
  is_active: boolean;
}

export interface DoctorSchedule {
  id?: number;
  doctor_id?: number;
  weekday: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export interface Doctor {
  id: number;
  clinic_id: number;
  name: string;
  specialty: string;
  phone?: string | null;
  email?: string | null;
  google_calendar_id?: string | null;
  is_active: boolean;
  schedules: DoctorSchedule[];
}

export interface Patient {
  id: number;
  clinic_id: number;
  name: string;
  phone: string;
  verified_at?: string | null;
}

export interface Appointment {
  id: number;
  clinic_id: number;
  doctor_id: number;
  patient_id: number;
  appointment_type_id: number;
  start_at: string;
  end_at: string;
  status: AppointmentStatus;
  source: AppointmentSource;
  notes?: string | null;
  google_event_id?: string | null;
  patient: Patient;
  appointment_type: AppointmentType;
  doctor: Doctor;
}

export interface DashboardSummary {
  today: number;
  upcoming: number;
  completed: number;
  canceled: number;
  appointments: Appointment[];
}

export interface Holiday {
  id: number;
  clinic_id: number;
  date: string;
  reason?: string | null;
  is_closed: boolean;
}

export interface SubscriptionPlanDetails {
  id: SubscriptionPlan;
  name: string;
  monthly_price_cents: number;
  annual_price_cents: number;
  ai_enabled: boolean;
  ai_model?: string | null;
  ai_confidence_threshold: number;
  monthly_ai_request_limit: number;
  max_doctors: number;
  max_monthly_appointments?: number | null;
  features: string[];
}

export interface SubscriptionCatalog {
  plans: SubscriptionPlanDetails[];
}

export interface ClinicSubscription {
  clinic_id: number;
  plan: SubscriptionPlan;
  billing_cycle: BillingCycle;
  status: SubscriptionStatus;
  current_period_end?: string | null;
  ai_enabled: boolean;
  ai_model?: string | null;
  monthly_ai_request_limit: number;
  ai_requests_used_this_month: number;
  price_cents: number;
  features: string[];
}
