import json
import logging
from datetime import datetime
from functools import cached_property

from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

from app.core.config import settings


logger = logging.getLogger(__name__)


class CalendarIntegrationError(RuntimeError):
    pass


class GoogleCalendarService:
    @property
    def enabled(self) -> bool:
        return bool(
            settings.google_calendar_credentials_json or settings.google_calendar_credentials_file
        )

    @cached_property
    def service(self):
        if not self.enabled:
            return None

        scopes = [scope.strip() for scope in settings.google_calendar_scopes.split(",") if scope.strip()]
        try:
            if settings.google_calendar_credentials_json:
                info = json.loads(settings.google_calendar_credentials_json)
                credentials = service_account.Credentials.from_service_account_info(
                    info, scopes=scopes
                )
            else:
                credentials = service_account.Credentials.from_service_account_file(
                    settings.google_calendar_credentials_file, scopes=scopes
                )
            return build("calendar", "v3", credentials=credentials, cache_discovery=False)
        except Exception as exc:  # pragma: no cover - depends on external credentials
            raise CalendarIntegrationError("Could not initialize Google Calendar client") from exc

    def is_free(
        self,
        calendar_id: str | None,
        start_at: datetime,
        end_at: datetime,
        timezone_name: str,
    ) -> bool:
        if not self.enabled or not calendar_id:
            return True

        body = {
            "timeMin": start_at.isoformat(),
            "timeMax": end_at.isoformat(),
            "timeZone": timezone_name,
            "items": [{"id": calendar_id}],
        }
        try:
            response = self.service.freebusy().query(body=body).execute()
            busy = response.get("calendars", {}).get(calendar_id, {}).get("busy", [])
            return len(busy) == 0
        except HttpError as exc:  # pragma: no cover - external API
            raise CalendarIntegrationError("Google Calendar availability check failed") from exc

    def create_event(
        self,
        calendar_id: str | None,
        summary: str,
        start_at: datetime,
        end_at: datetime,
        timezone_name: str,
        description: str | None = None,
    ) -> str | None:
        if not self.enabled or not calendar_id:
            return None

        body = {
            "summary": summary,
            "description": description or "",
            "start": {"dateTime": start_at.isoformat(), "timeZone": timezone_name},
            "end": {"dateTime": end_at.isoformat(), "timeZone": timezone_name},
        }
        try:
            event = self.service.events().insert(calendarId=calendar_id, body=body).execute()
            return event.get("id")
        except HttpError as exc:  # pragma: no cover - external API
            raise CalendarIntegrationError("Google Calendar event creation failed") from exc

    def update_event(
        self,
        calendar_id: str | None,
        event_id: str | None,
        summary: str,
        start_at: datetime,
        end_at: datetime,
        timezone_name: str,
        description: str | None = None,
    ) -> None:
        if not self.enabled or not calendar_id or not event_id:
            return

        body = {
            "summary": summary,
            "description": description or "",
            "start": {"dateTime": start_at.isoformat(), "timeZone": timezone_name},
            "end": {"dateTime": end_at.isoformat(), "timeZone": timezone_name},
        }
        try:
            self.service.events().patch(calendarId=calendar_id, eventId=event_id, body=body).execute()
        except HttpError as exc:  # pragma: no cover - external API
            raise CalendarIntegrationError("Google Calendar event update failed") from exc

    def delete_event(self, calendar_id: str | None, event_id: str | None) -> None:
        if not self.enabled or not calendar_id or not event_id:
            return

        try:
            self.service.events().delete(calendarId=calendar_id, eventId=event_id).execute()
        except HttpError as exc:  # pragma: no cover - external API
            logger.warning("Google Calendar delete failed for %s: %s", event_id, exc)


calendar_service = GoogleCalendarService()

