import asyncio
import logging
from datetime import UTC, datetime, timedelta

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import SessionLocal
from app.models import Appointment, AppointmentStatus
from app.services.appointment_service import clinic_zoneinfo
from app.services.whatsapp import whatsapp_client


logger = logging.getLogger(__name__)


def _format_appointment(appointment: Appointment) -> str:
    local_start = appointment.start_at.astimezone(clinic_zoneinfo(appointment.doctor.clinic))
    return (
        f"Reminder: {appointment.appointment_type.name} with {appointment.doctor.name} "
        f"on {local_start.strftime('%A, %d %b %Y at %H:%M')}."
    )


async def _send_reminder(appointment: Appointment) -> None:
    await whatsapp_client.send_text(appointment.patient.phone, _format_appointment(appointment))


def send_due_reminders(db: Session | None = None) -> int:
    owns_session = db is None
    db = db or SessionLocal()
    sent = 0
    try:
        now = datetime.now(UTC)
        confirmed = db.query(Appointment).filter(Appointment.status == AppointmentStatus.confirmed)

        reminders_24h = confirmed.filter(
            Appointment.reminder_24h_sent_at.is_(None),
            Appointment.start_at > now + timedelta(hours=23, minutes=30),
            Appointment.start_at <= now + timedelta(hours=24, minutes=30),
        ).all()
        reminders_2h = confirmed.filter(
            Appointment.reminder_2h_sent_at.is_(None),
            Appointment.start_at > now + timedelta(hours=1, minutes=45),
            Appointment.start_at <= now + timedelta(hours=2, minutes=15),
        ).all()

        for appointment in reminders_24h:
            asyncio.run(_send_reminder(appointment))
            appointment.reminder_24h_sent_at = now
            sent += 1
        for appointment in reminders_2h:
            asyncio.run(_send_reminder(appointment))
            appointment.reminder_2h_sent_at = now
            sent += 1

        db.commit()
        return sent
    except Exception:
        logger.exception("Reminder job failed")
        db.rollback()
        return sent
    finally:
        if owns_session:
            db.close()


def start_scheduler() -> BackgroundScheduler | None:
    if not settings.enable_scheduler:
        return None
    scheduler = BackgroundScheduler(timezone="UTC")
    scheduler.add_job(send_due_reminders, "interval", minutes=10, id="appointment-reminders")
    scheduler.start()
    return scheduler

