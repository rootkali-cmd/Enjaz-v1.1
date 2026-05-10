from datetime import date, datetime, time
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models import AppointmentSource, AppointmentStatus, BillingCycle, SubscriptionPlan, SubscriptionStatus


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class BootstrapRequest(LoginRequest):
    clinic_name: str = Field(min_length=2, max_length=160)
    full_name: str = Field(min_length=2, max_length=160)
    specialty: str = "dental"
    timezone: str = "UTC"


class AdminUserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    is_superuser: bool


class ClinicBase(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    specialty: str = Field(default="medical", max_length=80)
    timezone: str = Field(default="UTC", max_length=80)
    phone: str | None = Field(default=None, max_length=40)
    address: str | None = Field(default=None, max_length=255)
    whatsapp_phone_number_id: str | None = Field(default=None, max_length=80)


class ClinicCreate(ClinicBase):
    pass


class ClinicUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    specialty: str | None = Field(default=None, max_length=80)
    timezone: str | None = Field(default=None, max_length=80)
    phone: str | None = Field(default=None, max_length=40)
    address: str | None = Field(default=None, max_length=255)
    whatsapp_phone_number_id: str | None = Field(default=None, max_length=80)


class ClinicRead(ClinicBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    subscription_plan: SubscriptionPlan = SubscriptionPlan.free
    subscription_billing_cycle: BillingCycle = BillingCycle.monthly
    subscription_status: SubscriptionStatus = SubscriptionStatus.active
    subscription_current_period_end: datetime | None = None
    ai_requests_used_this_month: int = 0


class SubscriptionPlanRead(BaseModel):
    id: SubscriptionPlan
    name: str
    monthly_price_cents: int
    annual_price_cents: int
    ai_enabled: bool
    ai_model: str | None
    ai_confidence_threshold: float
    monthly_ai_request_limit: int
    max_doctors: int
    max_monthly_appointments: int | None
    features: list[str]


class SubscriptionCatalogRead(BaseModel):
    plans: list[SubscriptionPlanRead]


class SubscriptionChangeRequest(BaseModel):
    plan: SubscriptionPlan
    billing_cycle: BillingCycle


class ClinicSubscriptionRead(BaseModel):
    clinic_id: int
    plan: SubscriptionPlan
    billing_cycle: BillingCycle
    status: SubscriptionStatus
    current_period_end: datetime | None
    ai_enabled: bool
    ai_model: str | None
    monthly_ai_request_limit: int
    ai_requests_used_this_month: int
    price_cents: int
    features: list[str]


class AppointmentTypeBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str | None = None
    duration_minutes: int = Field(default=30, ge=5, le=360)
    price_cents: int | None = Field(default=None, ge=0)
    color: str = Field(default="#2563eb", max_length=24)
    is_active: bool = True


class AppointmentTypeCreate(AppointmentTypeBase):
    pass


class AppointmentTypeUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = None
    duration_minutes: int | None = Field(default=None, ge=5, le=360)
    price_cents: int | None = Field(default=None, ge=0)
    color: str | None = Field(default=None, max_length=24)
    is_active: bool | None = None


class AppointmentTypeRead(AppointmentTypeBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    clinic_id: int


class DoctorScheduleBase(BaseModel):
    weekday: int = Field(ge=0, le=6)
    start_time: time
    end_time: time
    is_active: bool = True

    @field_validator("end_time")
    @classmethod
    def validate_time_range(cls, end_time: time, info):
        start_time = info.data.get("start_time")
        if start_time and end_time <= start_time:
            raise ValueError("end_time must be after start_time")
        return end_time


class DoctorScheduleCreate(DoctorScheduleBase):
    pass


class DoctorScheduleRead(DoctorScheduleBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    doctor_id: int


class DoctorBase(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    specialty: str = Field(min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=40)
    email: EmailStr | None = None
    google_calendar_id: str | None = Field(default=None, max_length=255)
    is_active: bool = True


class DoctorCreate(DoctorBase):
    schedules: list[DoctorScheduleCreate] = Field(default_factory=list)


class DoctorUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=160)
    specialty: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=40)
    email: EmailStr | None = None
    google_calendar_id: str | None = Field(default=None, max_length=255)
    is_active: bool | None = None
    schedules: list[DoctorScheduleCreate] | None = None


class DoctorRead(DoctorBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    clinic_id: int
    schedules: list[DoctorScheduleRead] = Field(default_factory=list)


class HolidayBase(BaseModel):
    date: date
    reason: str | None = Field(default=None, max_length=160)
    is_closed: bool = True


class HolidayCreate(HolidayBase):
    pass


class HolidayRead(HolidayBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    clinic_id: int


class PatientBase(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=6, max_length=40)


class PatientRead(PatientBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    clinic_id: int
    verified_at: datetime | None


class AppointmentCreate(BaseModel):
    doctor_id: int
    appointment_type_id: int
    patient: PatientBase
    start_at: datetime
    status: AppointmentStatus = AppointmentStatus.confirmed
    source: AppointmentSource = AppointmentSource.dashboard
    notes: str | None = None


class AppointmentUpdate(BaseModel):
    doctor_id: int | None = None
    appointment_type_id: int | None = None
    start_at: datetime | None = None
    status: AppointmentStatus | None = None
    notes: str | None = None


class AppointmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    clinic_id: int
    doctor_id: int
    patient_id: int
    appointment_type_id: int
    start_at: datetime
    end_at: datetime
    status: AppointmentStatus
    source: AppointmentSource
    notes: str | None
    google_event_id: str | None
    patient: PatientRead
    appointment_type: AppointmentTypeRead
    doctor: DoctorRead


class DashboardSummary(BaseModel):
    today: int
    upcoming: int
    completed: int
    canceled: int
    appointments: list[AppointmentRead]


class InboundWhatsAppMessage(BaseModel):
    provider: Literal["meta", "zapi", "test"] = "meta"
    clinic_phone_number_id: str | None = None
    from_phone: str = Field(min_length=6, max_length=40)
    text: str = Field(min_length=1, max_length=2000)
    provider_message_id: str | None = None


class AIExtraction(BaseModel):
    intent: Literal["book", "cancel", "reschedule", "question", "unknown"] = "unknown"
    service_type: str | None = None
    preferred_date: date | None = None
    preferred_time: str | None = None
    patient_name: str | None = None
    phone_number: str | None = None
    confidence: float = Field(default=0.0, ge=0.0, le=1.0)
    missing_fields: list[str] = Field(default_factory=list)
    reply: str | None = None
