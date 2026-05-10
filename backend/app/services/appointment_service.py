import logging
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import (
    Appointment,
    AppointmentStatus,
    AppointmentType,
    Clinic,
    Doctor,
    DoctorSchedule,
    Holiday,
    Patient,
)
from app.schemas import AppointmentCreate, AppointmentUpdate, PatientBase
from app.services.calendar import CalendarIntegrationError, calendar_service


logger = logging.getLogger(__name__)


def clinic_zoneinfo(clinic: Clinic) -> ZoneInfo:
    try:
        return ZoneInfo(clinic.timezone)
    except ZoneInfoNotFoundError:
        return ZoneInfo("UTC")


def normalize_start(start_at: datetime, clinic: Clinic) -> datetime:
    timezone = clinic_zoneinfo(clinic)
    if start_at.tzinfo is None:
        start_at = start_at.replace(tzinfo=timezone)
    return start_at.astimezone(UTC)


def get_or_create_patient(db: Session, clinic_id: int, patient_in: PatientBase) -> Patient:
    patient = (
        db.query(Patient)
        .filter(Patient.clinic_id == clinic_id, Patient.phone == patient_in.phone)
        .one_or_none()
    )
    if patient:
        if patient.name != patient_in.name:
            patient.name = patient_in.name
        return patient
    patient = Patient(clinic_id=clinic_id, name=patient_in.name, phone=patient_in.phone)
    db.add(patient)
    db.flush()
    return patient


def assert_slot_available(
    db: Session,
    clinic: Clinic,
    doctor: Doctor,
    start_at: datetime,
    end_at: datetime,
    ignore_appointment_id: int | None = None,
) -> None:
    local_start = start_at.astimezone(clinic_zoneinfo(clinic))
    local_end = end_at.astimezone(clinic_zoneinfo(clinic))

    holiday = (
        db.query(Holiday)
        .filter(Holiday.clinic_id == clinic.id, Holiday.date == local_start.date(), Holiday.is_closed)
        .one_or_none()
    )
    if holiday:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Clinic is closed for holiday: {holiday.reason or holiday.date.isoformat()}",
        )

    schedules = (
        db.query(DoctorSchedule)
        .filter(
            DoctorSchedule.doctor_id == doctor.id,
            DoctorSchedule.weekday == local_start.weekday(),
            DoctorSchedule.is_active,
        )
        .all()
    )
    in_working_hours = any(
        schedule.start_time <= local_start.time() and schedule.end_time >= local_end.time()
        for schedule in schedules
    )
    if not in_working_hours:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Doctor is not scheduled for this time.",
        )

    overlap_query = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id,
        Appointment.status != AppointmentStatus.canceled,
        Appointment.start_at < end_at,
        Appointment.end_at > start_at,
    )
    if ignore_appointment_id:
        overlap_query = overlap_query.filter(Appointment.id != ignore_appointment_id)
    if overlap_query.first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This slot is already booked.",
        )

    try:
        if not calendar_service.is_free(
            doctor.google_calendar_id, start_at, end_at, clinic.timezone
        ):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Doctor's Google Calendar is busy for this slot.",
            )
    except CalendarIntegrationError as exc:
        if settings.require_google_calendar:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Google Calendar availability check failed.",
            ) from exc
        logger.warning("Skipping Google availability after integration error: %s", exc)


def create_appointment(db: Session, clinic: Clinic, payload: AppointmentCreate) -> Appointment:
    doctor = (
        db.query(Doctor)
        .filter(Doctor.id == payload.doctor_id, Doctor.clinic_id == clinic.id, Doctor.is_active)
        .one_or_none()
    )
    if not doctor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")

    appointment_type = (
        db.query(AppointmentType)
        .filter(
            AppointmentType.id == payload.appointment_type_id,
            AppointmentType.clinic_id == clinic.id,
            AppointmentType.is_active,
        )
        .one_or_none()
    )
    if not appointment_type:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment type not found."
        )

    start_at = normalize_start(payload.start_at, clinic)
    end_at = start_at + timedelta(minutes=appointment_type.duration_minutes)
    assert_slot_available(db, clinic, doctor, start_at, end_at)

    patient = get_or_create_patient(db, clinic.id, payload.patient)
    appointment = Appointment(
        clinic_id=clinic.id,
        doctor_id=doctor.id,
        patient_id=patient.id,
        appointment_type_id=appointment_type.id,
        start_at=start_at,
        end_at=end_at,
        status=payload.status,
        source=payload.source,
        notes=payload.notes,
    )
    db.add(appointment)
    db.flush()

    try:
        appointment.google_event_id = calendar_service.create_event(
            doctor.google_calendar_id,
            summary=f"{appointment_type.name} - {patient.name}",
            start_at=start_at,
            end_at=end_at,
            timezone_name=clinic.timezone,
            description=payload.notes,
        )
    except CalendarIntegrationError as exc:
        if settings.require_google_calendar:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Google Calendar event creation failed.",
            ) from exc
        logger.warning("Appointment saved without Google event: %s", exc)

    db.commit()
    db.refresh(appointment)
    return appointment


def update_appointment(
    db: Session,
    clinic: Clinic,
    appointment: Appointment,
    payload: AppointmentUpdate,
) -> Appointment:
    doctor = appointment.doctor
    appointment_type = appointment.appointment_type

    if payload.doctor_id is not None and payload.doctor_id != appointment.doctor_id:
        doctor = (
            db.query(Doctor)
            .filter(Doctor.id == payload.doctor_id, Doctor.clinic_id == clinic.id, Doctor.is_active)
            .one_or_none()
        )
        if not doctor:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found.")
        appointment.doctor_id = doctor.id

    if (
        payload.appointment_type_id is not None
        and payload.appointment_type_id != appointment.appointment_type_id
    ):
        appointment_type = (
            db.query(AppointmentType)
            .filter(
                AppointmentType.id == payload.appointment_type_id,
                AppointmentType.clinic_id == clinic.id,
                AppointmentType.is_active,
            )
            .one_or_none()
        )
        if not appointment_type:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Appointment type not found."
            )
        appointment.appointment_type_id = appointment_type.id

    if payload.start_at is not None or payload.doctor_id is not None or payload.appointment_type_id:
        start_at = normalize_start(payload.start_at or appointment.start_at, clinic)
        end_at = start_at + timedelta(minutes=appointment_type.duration_minutes)
        assert_slot_available(db, clinic, doctor, start_at, end_at, appointment.id)
        appointment.start_at = start_at
        appointment.end_at = end_at

    if payload.status is not None:
        appointment.status = payload.status
    if payload.notes is not None:
        appointment.notes = payload.notes

    try:
        if appointment.status == AppointmentStatus.canceled:
            calendar_service.delete_event(doctor.google_calendar_id, appointment.google_event_id)
        else:
            calendar_service.update_event(
                doctor.google_calendar_id,
                appointment.google_event_id,
                summary=f"{appointment_type.name} - {appointment.patient.name}",
                start_at=appointment.start_at,
                end_at=appointment.end_at,
                timezone_name=clinic.timezone,
                description=appointment.notes,
            )
    except CalendarIntegrationError as exc:
        if settings.require_google_calendar:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Google Calendar event update failed.",
            ) from exc
        logger.warning("Google Calendar update skipped: %s", exc)

    db.commit()
    db.refresh(appointment)
    return appointment

