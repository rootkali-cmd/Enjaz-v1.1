from datetime import time

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin, get_db
from app.core.config import settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.models import AdminUser, AppointmentType, Clinic, Doctor, DoctorSchedule
from app.schemas import AdminUserRead, BootstrapRequest, LoginRequest, Token


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=Token)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> Token:
    admin = db.query(AdminUser).filter(AdminUser.email == payload.email.lower()).one_or_none()
    if not admin or not verify_password(payload.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )
    if not admin.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is disabled.")
    return Token(access_token=create_access_token(admin.id))


@router.get("/me", response_model=AdminUserRead)
def me(current_admin: AdminUser = Depends(get_current_admin)) -> AdminUser:
    return current_admin


@router.post("/bootstrap", response_model=Token, status_code=status.HTTP_201_CREATED)
def bootstrap(payload: BootstrapRequest, db: Session = Depends(get_db)) -> Token:
    if not settings.allow_bootstrap:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Bootstrap is disabled.")
    if db.query(AdminUser).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Bootstrap can only be used before the first admin is created.",
        )

    clinic = Clinic(
        name=payload.clinic_name,
        specialty=payload.specialty,
        timezone=payload.timezone,
    )
    admin = AdminUser(
        email=payload.email.lower(),
        full_name=payload.full_name,
        hashed_password=get_password_hash(payload.password),
        is_superuser=True,
        clinics=[clinic],
    )
    doctor = Doctor(name="Default Doctor", specialty=payload.specialty.title(), clinic=clinic)
    doctor.schedules = [
        DoctorSchedule(weekday=0, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=1, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=2, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=3, start_time=time(9, 0), end_time=time(17, 0)),
        DoctorSchedule(weekday=4, start_time=time(9, 0), end_time=time(15, 0)),
    ]
    clinic.appointment_types = [
        AppointmentType(name="Consultation", duration_minutes=30, color="#2563eb"),
        AppointmentType(name="Follow-up", duration_minutes=20, color="#0f766e"),
    ]
    db.add_all([admin, doctor])
    db.commit()
    db.refresh(admin)
    return Token(access_token=create_access_token(admin.id))
