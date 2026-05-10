import json
import re
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

import httpx

from app.core.config import settings
from app.schemas import AIExtraction


WEEKDAYS = {
    "monday": 0,
    "tuesday": 1,
    "wednesday": 2,
    "thursday": 3,
    "friday": 4,
    "saturday": 5,
    "sunday": 6,
}

SERVICE_KEYWORDS = {
    "tooth cleaning": ["cleaning", "teeth cleaning", "tooth cleaning", "scale"],
    "dental consultation": ["tooth", "dentist", "dental", "pain", "consultation"],
    "teeth whitening": ["whitening", "white teeth"],
    "dermatology consultation": ["skin", "rash", "acne", "dermatology", "dermatologist"],
    "pediatric consultation": ["child", "baby", "pediatric", "pediatrician", "kids"],
}

SYSTEM_PROMPT = """You are an appointment booking assistant for medical clinics.
Extract booking facts from the patient's WhatsApp message.
Return strict JSON with these keys:
intent: book, cancel, reschedule, question, or unknown
service_type: concise service name or null
preferred_date: ISO date YYYY-MM-DD or null
preferred_time: 24-hour HH:MM or null
patient_name: patient name or null
phone_number: phone number or null
confidence: number from 0 to 1
missing_fields: array of missing required fields for a booking
reply: short patient-facing clarification if information is missing.
If you are unsure, lower confidence. Never invent dates, names, or phone numbers."""


class AppointmentAIAgent:
    async def extract(
        self,
        message: str,
        timezone_name: str = "UTC",
        reference_date: date | None = None,
        model: str | None = None,
    ) -> AIExtraction:
        if settings.groq_api_key:
            try:
                return await self._extract_with_groq(message, timezone_name, reference_date, model)
            except Exception:
                return self._fallback_extract(message, timezone_name, reference_date, api_failed=True)
        return self._fallback_extract(message, timezone_name, reference_date)

    async def _extract_with_groq(
        self,
        message: str,
        timezone_name: str,
        reference_date: date | None,
        model: str | None = None,
    ) -> AIExtraction:
        today = reference_date or datetime.now(ZoneInfo(timezone_name)).date()
        payload = {
            "model": model or settings.groq_model,
            "temperature": 0.1,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": (
                        f"Clinic timezone: {timezone_name}. Today's date: {today.isoformat()}.\n"
                        f"Patient message: {message}"
                    ),
                },
            ],
        }
        headers = {"Authorization": f"Bearer {settings.groq_api_key}"}
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                json=payload,
                headers=headers,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
        parsed = json.loads(content)
        return AIExtraction.model_validate(parsed)

    def _fallback_extract(
        self,
        message: str,
        timezone_name: str,
        reference_date: date | None,
        api_failed: bool = False,
    ) -> AIExtraction:
        text = message.lower()
        today = reference_date or datetime.now(ZoneInfo(timezone_name)).date()

        intent = "book"
        if any(word in text for word in ["cancel", "delete"]):
            intent = "cancel"
        elif any(word in text for word in ["reschedule", "move", "change time", "change date"]):
            intent = "reschedule"
        elif "?" in text and not any(word in text for word in ["book", "appointment", "need"]):
            intent = "question"

        service = None
        for candidate, keywords in SERVICE_KEYWORDS.items():
            if any(keyword in text for keyword in keywords):
                service = candidate
                break

        preferred_date = self._parse_date(text, today)
        preferred_time = self._parse_time(text)
        phone = self._parse_phone(message)
        name = self._parse_name(message)

        missing = []
        if intent == "book":
            if not service:
                missing.append("service_type")
            if not preferred_date:
                missing.append("preferred_date")
            if not preferred_time:
                missing.append("preferred_time")
            if not name:
                missing.append("patient_name")

        found = 4 - len(missing)
        confidence = 0.55 + (found * 0.1)
        if api_failed:
            confidence -= 0.1
        if intent in {"cancel", "reschedule"}:
            confidence = max(confidence, 0.82)
        confidence = max(0.0, min(confidence, 0.9))

        reply = None
        if missing:
            reply = "Please share the service, preferred date and time, and patient name."

        return AIExtraction(
            intent=intent,
            service_type=service,
            preferred_date=preferred_date,
            preferred_time=preferred_time,
            patient_name=name,
            phone_number=phone,
            confidence=confidence,
            missing_fields=missing,
            reply=reply,
        )

    def _parse_date(self, text: str, today: date) -> date | None:
        if "tomorrow" in text:
            return today + timedelta(days=1)
        if "today" in text:
            return today

        iso_match = re.search(r"\b(20\d{2})-(\d{2})-(\d{2})\b", text)
        if iso_match:
            return date.fromisoformat(iso_match.group(0))

        for name, weekday in WEEKDAYS.items():
            if name in text:
                days_ahead = (weekday - today.weekday()) % 7
                if days_ahead == 0 or f"next {name}" in text:
                    days_ahead = days_ahead or 7
                return today + timedelta(days=days_ahead)
        return None

    def _parse_time(self, text: str) -> str | None:
        if "morning" in text:
            return "09:00"
        if "afternoon" in text:
            return "14:00"
        if "evening" in text:
            return "18:00"

        match = re.search(r"\b([01]?\d|2[0-3])(?::([0-5]\d))?\s*(am|pm)?\b", text)
        if not match:
            return None
        hour = int(match.group(1))
        minute = int(match.group(2) or 0)
        suffix = match.group(3)
        if suffix == "pm" and hour < 12:
            hour += 12
        if suffix == "am" and hour == 12:
            hour = 0
        return f"{hour:02d}:{minute:02d}"

    def _parse_phone(self, message: str) -> str | None:
        match = re.search(r"(\+?\d[\d\s().-]{7,}\d)", message)
        if match:
            return re.sub(r"[^\d+]", "", match.group(1))
        return None

    def _parse_name(self, message: str) -> str | None:
        match = re.search(
            r"(?:my name is|i am|i'm|name:)\s+([A-Za-z][A-Za-z\s'-]{1,60})",
            message,
            flags=re.IGNORECASE,
        )
        if match:
            return match.group(1).strip().rstrip(".")
        return None


ai_agent = AppointmentAIAgent()
