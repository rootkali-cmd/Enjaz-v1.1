from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import (
    Appointment,
    AppointmentSource,
    AppointmentStatus,
    AppointmentType,
    Clinic,
    Conversation,
    Doctor,
    Patient,
)
from app.schemas import AppointmentCreate, InboundWhatsAppMessage, PatientBase
from app.services.ai_agent import ai_agent
from app.services.appointment_service import assert_slot_available, create_appointment
from app.services.subscriptions import can_use_ai, get_plan, record_ai_request
from app.services.whatsapp import whatsapp_client


def _find_clinic(db: Session, phone_number_id: str | None) -> Clinic:
    query = db.query(Clinic)
    if phone_number_id:
        clinic = query.filter(Clinic.whatsapp_phone_number_id == phone_number_id).one_or_none()
        if clinic:
            return clinic
    clinic = query.order_by(Clinic.id).first()
    if not clinic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No clinic is configured for this WhatsApp webhook.",
        )
    return clinic


def _parse_time(value: str | None) -> time | None:
    if not value:
        return None
    hour, minute = value.split(":", maxsplit=1)
    return time(int(hour), int(minute))


def _match_appointment_type(
    db: Session, clinic: Clinic, service_type: str | None
) -> AppointmentType | None:
    active_types = (
        db.query(AppointmentType)
        .filter(AppointmentType.clinic_id == clinic.id, AppointmentType.is_active)
        .all()
    )
    if not service_type:
        return None
    normalized = service_type.lower()
    for appointment_type in active_types:
        name = appointment_type.name.lower()
        if name in normalized or normalized in name:
            return appointment_type
    for appointment_type in active_types:
        if any(part in appointment_type.name.lower() for part in normalized.split()):
            return appointment_type
    return None


def _find_available_doctor(
    db: Session,
    clinic: Clinic,
    appointment_type: AppointmentType,
    start_at: datetime,
) -> Doctor | None:
    doctors = (
        db.query(Doctor)
        .filter(Doctor.clinic_id == clinic.id, Doctor.is_active)
        .order_by(Doctor.id)
        .all()
    )
    for doctor in doctors:
        try:
            assert_slot_available(
                db,
                clinic,
                doctor,
                start_at.astimezone(ZoneInfo("UTC")),
                start_at.astimezone(ZoneInfo("UTC"))
                + timedelta(minutes=appointment_type.duration_minutes),
            )
            return doctor
        except HTTPException:
            continue
    return None


async def process_inbound_whatsapp(
    db: Session, inbound: InboundWhatsAppMessage
) -> dict[str, str | int | float | None]:
    clinic = _find_clinic(db, inbound.clinic_phone_number_id)
    conversation = (
        db.query(Conversation)
        .filter(Conversation.clinic_id == clinic.id, Conversation.patient_phone == inbound.from_phone)
        .one_or_none()
    )
    if not conversation:
        conversation = Conversation(clinic_id=clinic.id, patient_phone=inbound.from_phone, state={})
        db.add(conversation)

    ai_allowed, ai_block_reason = can_use_ai(clinic)
    if not ai_allowed:
        conversation.escalated = True
        conversation.state = {
            **(conversation.state or {}),
            "ai_block_reason": ai_block_reason,
            "subscription_plan": clinic.subscription_plan.value,
        }
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            "Thanks. The clinic team will follow up with you directly.",
        )
        return {"status": ai_block_reason or "ai_unavailable", "confidence": None}

    plan = get_plan(clinic.subscription_plan)
    extraction = await ai_agent.extract(
        inbound.text,
        timezone_name=clinic.timezone,
        model=plan.ai_model,
    )
    record_ai_request(clinic)
    conversation.last_confidence = extraction.confidence
    conversation.state = {
        **(conversation.state or {}),
        "last_extraction": extraction.model_dump(mode="json"),
        "ai_model": plan.ai_model,
        "subscription_plan": clinic.subscription_plan.value,
    }

    if extraction.confidence < plan.ai_confidence_threshold:
        conversation.escalated = True
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            "Thanks. I am sending this to the clinic team so they can help you directly.",
        )
        return {"status": "escalated", "confidence": extraction.confidence}

    if extraction.intent == "cancel":
        result = await _handle_cancel(db, clinic, inbound.from_phone)
        return {"status": result, "confidence": extraction.confidence}

    if extraction.intent == "reschedule":
        conversation.escalated = True
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            "I can help with that. The clinic team will confirm the new appointment time shortly.",
        )
        return {"status": "reschedule_escalated", "confidence": extraction.confidence}

    if extraction.intent != "book":
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            "Please send the service you need, your preferred date and time, and the patient name.",
        )
        return {"status": "clarification_sent", "confidence": extraction.confidence}

    if extraction.missing_fields:
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            extraction.reply
            or "Please share the service, preferred date and time, and patient name.",
        )
        return {"status": "missing_fields", "confidence": extraction.confidence}

    appointment_type = _match_appointment_type(db, clinic, extraction.service_type)
    appointment_time = _parse_time(extraction.preferred_time)
    if not appointment_type or not extraction.preferred_date or not appointment_time:
        conversation.escalated = True
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            "I could not match that request to an available service. The clinic team will follow up.",
        )
        return {"status": "service_not_matched", "confidence": extraction.confidence}

    local_start = datetime.combine(
        extraction.preferred_date, appointment_time, tzinfo=ZoneInfo(clinic.timezone)
    )
    start_at = local_start.astimezone(ZoneInfo("UTC"))
    doctor = _find_available_doctor(db, clinic, appointment_type, start_at)
    if not doctor:
        db.commit()
        await whatsapp_client.send_text(
            inbound.from_phone,
            "That time is not available. Please send another preferred time.",
        )
        return {"status": "slot_unavailable", "confidence": extraction.confidence}

    appointment = create_appointment(
        db,
        clinic,
        AppointmentCreate(
            doctor_id=doctor.id,
            appointment_type_id=appointment_type.id,
            patient=PatientBase(
                name=extraction.patient_name or "WhatsApp Patient",
                phone=extraction.phone_number or inbound.from_phone,
            ),
            start_at=local_start,
            source=AppointmentSource.whatsapp,
            status=AppointmentStatus.confirmed,
        ),
    )
    await whatsapp_client.send_text(
        inbound.from_phone,
        (
            f"Confirmed: {appointment.appointment_type.name} with {appointment.doctor.name} "
            f"on {local_start.strftime('%A, %d %b %Y at %H:%M')}."
        ),
    )
    return {
        "status": "booked",
        "confidence": extraction.confidence,
        "appointment_id": appointment.id,
    }


async def _handle_cancel(db: Session, clinic: Clinic, phone: str) -> str:
    patient = (
        db.query(Patient)
        .filter(Patient.clinic_id == clinic.id, Patient.phone == phone)
        .one_or_none()
    )
    if not patient:
        await whatsapp_client.send_text(
            phone, "I could not find an upcoming appointment for this number."
        )
        return "not_found"

    now = datetime.now(ZoneInfo("UTC"))
    appointment = (
        db.query(Appointment)
        .filter(
            Appointment.clinic_id == clinic.id,
            Appointment.patient_id == patient.id,
            Appointment.start_at >= now,
            Appointment.status == AppointmentStatus.confirmed,
        )
        .order_by(Appointment.start_at)
        .first()
    )
    if not appointment:
        await whatsapp_client.send_text(
            phone, "I could not find an upcoming appointment for this number."
        )
        return "not_found"

    appointment.status = AppointmentStatus.canceled
    db.commit()
    await whatsapp_client.send_text(phone, "Your upcoming appointment has been canceled.")
    return "canceled"
