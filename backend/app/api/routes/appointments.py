from datetime import UTC, date, datetime, time, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_clinic_for_admin, get_current_admin, get_db
from app.models import AdminUser, Appointment, AppointmentStatus, Doctor
from app.schemas import AppointmentCreate, AppointmentRead, AppointmentUpdate, DashboardSummary
from app.services.appointment_service import create_appointment, update_appointment


router = APIRouter(tags=["appointments"])


def _appointment_query(db: Session):
    return db.query(Appointment).options(
        joinedload(Appointment.patient),
        joinedload(Appointment.doctor).selectinload(Doctor.schedules),
        joinedload(Appointment.appointment_type),
    )


@router.get("/clinics/{clinic_id}/appointments", response_model=list[AppointmentRead])
def list_appointments(
    clinic_id: int,
    from_at: datetime | None = Query(default=None, alias="from"),
    to_at: datetime | None = Query(default=None, alias="to"),
    status_filter: AppointmentStatus | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> list[Appointment]:
    get_clinic_for_admin(db, current_admin, clinic_id)
    query = _appointment_query(db).filter(Appointment.clinic_id == clinic_id)
    if from_at:
        query = query.filter(Appointment.start_at >= from_at)
    if to_at:
        query = query.filter(Appointment.start_at <= to_at)
    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    return query.order_by(Appointment.start_at).all()


@router.post(
    "/clinics/{clinic_id}/appointments",
    response_model=AppointmentRead,
    status_code=status.HTTP_201_CREATED,
)
def create_clinic_appointment(
    clinic_id: int,
    payload: AppointmentCreate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Appointment:
    clinic = get_clinic_for_admin(db, current_admin, clinic_id)
    return create_appointment(db, clinic, payload)


@router.patch("/appointments/{appointment_id}", response_model=AppointmentRead)
def patch_appointment(
    appointment_id: int,
    payload: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> Appointment:
    appointment = _appointment_query(db).filter(Appointment.id == appointment_id).one_or_none()
    if not appointment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found.")
    clinic = get_clinic_for_admin(db, current_admin, appointment.clinic_id)
    return update_appointment(db, clinic, appointment, payload)


@router.delete("/appointments/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> None:
    appointment = db.get(Appointment, appointment_id)
    if not appointment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found.")
    clinic = get_clinic_for_admin(db, current_admin, appointment.clinic_id)
    update_appointment(
        db,
        clinic,
        appointment,
        AppointmentUpdate(status=AppointmentStatus.canceled),
    )


@router.get("/clinics/{clinic_id}/dashboard", response_model=DashboardSummary)
def dashboard_summary(
    clinic_id: int,
    target_date: date | None = Query(default=None, alias="date"),
    db: Session = Depends(get_db),
    current_admin: AdminUser = Depends(get_current_admin),
) -> DashboardSummary:
    clinic = get_clinic_for_admin(db, current_admin, clinic_id)
    day = target_date or datetime.now(UTC).date()
    start = datetime.combine(day, time.min, tzinfo=UTC)
    end = datetime.combine(day, time.max, tzinfo=UTC)
    upcoming_cutoff = datetime.now(UTC)

    today_query = db.query(Appointment).filter(
        Appointment.clinic_id == clinic.id,
        Appointment.start_at >= start,
        Appointment.start_at <= end,
        Appointment.status != AppointmentStatus.canceled,
    )
    upcoming = (
        db.query(Appointment)
        .filter(
            Appointment.clinic_id == clinic.id,
            Appointment.start_at > upcoming_cutoff,
            Appointment.status == AppointmentStatus.confirmed,
        )
        .count()
    )
    completed = (
        db.query(Appointment)
        .filter(
            Appointment.clinic_id == clinic.id,
            Appointment.status == AppointmentStatus.completed,
            Appointment.start_at >= start - timedelta(days=30),
        )
        .count()
    )
    canceled = (
        db.query(Appointment)
        .filter(
            Appointment.clinic_id == clinic.id,
            Appointment.status == AppointmentStatus.canceled,
            Appointment.start_at >= start - timedelta(days=30),
        )
        .count()
    )
    appointments = (
        _appointment_query(db)
        .filter(
            Appointment.clinic_id == clinic.id,
            Appointment.start_at >= start,
            Appointment.start_at <= end + timedelta(days=14),
        )
        .order_by(Appointment.start_at)
        .limit(25)
        .all()
    )
    return DashboardSummary(
        today=today_query.count(),
        upcoming=upcoming,
        completed=completed,
        canceled=canceled,
        appointments=appointments,
    )
