from datetime import time

from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.db.base import Base
from app.db.session import engine
from app.models import (
    AdminUser,
    AppointmentType,
    BillingCycle,
    Clinic,
    Doctor,
    DoctorSchedule,
    SubscriptionPlan,
    SubscriptionStatus,
)


def create_db_and_tables() -> None:
    Base.metadata.create_all(bind=engine)
    ensure_runtime_columns()


def ensure_runtime_columns() -> None:
    """Small compatibility shim for local SQLite databases created before migrations."""
    inspector = inspect(engine)
    if "clinics" not in inspector.get_table_names():
        return

    existing_columns = {column["name"] for column in inspector.get_columns("clinics")}
    columns: dict[str, str] = {
        "subscription_plan": "VARCHAR(32) NOT NULL DEFAULT 'free'",
        "subscription_billing_cycle": "VARCHAR(16) NOT NULL DEFAULT 'monthly'",
        "subscription_status": "VARCHAR(24) NOT NULL DEFAULT 'active'",
        "subscription_started_at": "DATETIME",
        "subscription_current_period_end": "DATETIME",
        "ai_requests_used_this_month": "INTEGER NOT NULL DEFAULT 0",
        "ai_requests_period_start": "DATETIME",
    }
    with engine.begin() as connection:
        for column_name, definition in columns.items():
            if column_name not in existing_columns:
                connection.execute(text(f"ALTER TABLE clinics ADD COLUMN {column_name} {definition}"))


def seed_demo_data(db: Session) -> None:
    if db.query(AdminUser).first():
        return

    clinic = Clinic(
        name="Downtown Dental Clinic",
        specialty="dental",
        timezone="Africa/Cairo",
        phone="+201000000000",
        subscription_plan=SubscriptionPlan.pro,
        subscription_billing_cycle=BillingCycle.monthly,
        subscription_status=SubscriptionStatus.active,
    )
    admin = AdminUser(
        email="admin@example.com",
        full_name="Clinic Admin",
        hashed_password=get_password_hash("ChangeMe123!"),
        is_superuser=True,
        clinics=[clinic],
    )
    doctor = Doctor(name="Dr. Salma Hassan", specialty="Dentist", clinic=clinic)
    doctor.schedules = [
        DoctorSchedule(weekday=0, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=1, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=2, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=3, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=4, start_time=time(9, 0), end_time=time(15, 0)),
    ]
    clinic.appointment_types = [
        AppointmentType(name="Tooth Cleaning", duration_minutes=30, color="#0f766e"),
        AppointmentType(name="Dental Consultation", duration_minutes=45, color="#2563eb"),
        AppointmentType(name="Teeth Whitening", duration_minutes=60, color="#9333ea"),
    ]
    db.add_all([admin, doctor])
    db.commit()
