# Architecture

## Backend

FastAPI exposes REST routes under `/api/v1` and webhook routes under `/api/v1/webhooks`.

Main modules:

- `app/models.py`: SQLAlchemy domain models
- `app/schemas.py`: Pydantic request/response validation
- `app/api/routes`: REST and webhook routes
- `app/services/appointment_service.py`: slot checks, double-booking prevention, Google sync
- `app/services/ai_agent.py`: Groq extraction and local fallback parser
- `app/services/conversation_service.py`: WhatsApp booking/cancel/escalation flow
- `app/services/reminder_service.py`: APScheduler-based reminder dispatch
- `app/services/subscriptions.py`: plan catalog, AI access rules, and usage counters

## Booking Flow

1. Dashboard or WhatsApp sends a booking request.
2. Backend validates clinic access or normalizes the inbound WhatsApp message.
3. AI extraction returns intent, service, date, time, patient, and confidence.
4. Clinic subscription controls whether AI runs and which model is used.
5. Confidence below the plan threshold escalates to a human.
6. Appointment service checks clinic holiday, doctor schedule, local conflicts, and Google Calendar.
7. Appointment is saved and a Google Calendar event is created when configured.
8. Confirmation and reminder messages are sent via WhatsApp.

## Frontend

The dashboard is a Vite SPA with token-based auth. It includes:

- Login/bootstrap
- Clinic selector
- Dashboard metrics
- FullCalendar appointment management
- Services CRUD
- Doctors and schedules CRUD
- Clinic settings and holidays
- Billing plan selection and AI usage display
