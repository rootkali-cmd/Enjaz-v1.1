# Setup Guide

## Development

1. Copy `.env.example` to `backend/.env`.
2. Install backend dependencies with `pip install -e ".[dev]"`.
3. Seed demo data with `python scripts/seed_demo.py`.
4. Start FastAPI with `uvicorn app.main:app --reload --port 8000`.
5. Copy `frontend/.env.example` to `frontend/.env.local`.
6. Install frontend dependencies with `npm install`.
7. Start Vite with `npm run dev`.

## Production Checklist

- Use PostgreSQL via `DATABASE_URL`.
- Set a long random `SECRET_KEY`.
- Set `FRONTEND_ORIGIN` to the deployed Vercel URL.
- Disable `ALLOW_BOOTSTRAP` after the first admin is created.
- Configure WhatsApp webhook verification and API tokens.
- Configure Groq with `GROQ_API_KEY`.
- Configure Google Calendar service-account credentials.
- Add Alembic migrations before modifying live production schemas.
- Keep the Free plan available, then connect the Billing page to Stripe or another payment provider before real charging.

## Google Calendar

1. Create a Google Cloud project.
2. Enable the Google Calendar API.
3. Create a service account and JSON key.
4. Share each doctor/staff calendar with the service-account email.
5. Add each calendar ID to the doctor profile in the dashboard.
6. Set either `GOOGLE_CALENDAR_CREDENTIALS_JSON` or `GOOGLE_CALENDAR_CREDENTIALS_FILE`.

Set `REQUIRE_GOOGLE_CALENDAR=true` when a failed Google availability check should block booking.

## WhatsApp Cloud API

1. Create a Meta app with WhatsApp Business.
2. Set backend webhook URL to `/api/v1/webhooks/whatsapp`.
3. Use the same verify token as `WHATSAPP_VERIFY_TOKEN`.
4. Set `WHATSAPP_API_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID`.
5. Optional: set `WHATSAPP_APP_SECRET` to validate `X-Hub-Signature-256`.
