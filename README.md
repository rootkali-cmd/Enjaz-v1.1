# Clinic Appointment Booking System

Production-ready starter for multi-clinic medical appointment booking with:

- React + Tailwind + Vite admin dashboard
- FastAPI REST API with JWT admin auth
- SQLite for development and PostgreSQL for production
- Doctor schedules, appointment types, holidays, and double-booking protection
- WhatsApp Cloud API or Z-API inbound/outbound messaging
- Groq/Llama appointment extraction with low-confidence human fallback
- Clinic subscriptions with Free, Pro, and Elite plans
- Optional Google Calendar availability checks and event creation
- Automated 24h and 2h WhatsApp reminders

## Project Structure

```text
/
  frontend/       React dashboard
  backend/        FastAPI API, database models, services, tests
  whatsapp_bot/   Optional webhook adapter service
  docs/           Setup and architecture notes
  docker-compose.yml
  .env.example
```

## Run Locally

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
python scripts/seed_demo.py
uvicorn app.main:app --reload --port 8000
```

Demo login after seeding:

```text
admin@example.com
ChangeMe123!
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`.

## First Admin Without Seed

Start the backend and use the frontend `Bootstrap` tab, or call:

```bash
curl -X POST http://localhost:8000/api/v1/auth/bootstrap \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "ChangeMe123!",
    "full_name": "Clinic Admin",
    "clinic_name": "Downtown Dental Clinic",
    "specialty": "dental",
    "timezone": "Africa/Cairo"
  }'
```

Disable `ALLOW_BOOTSTRAP` in production after the first admin exists.

## Docker

```bash
cp .env.example .env
docker compose up --build
```

Services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`

## Environment Variables

Required for production:

```text
DATABASE_URL=postgresql+psycopg://...
SECRET_KEY=long-random-secret
FRONTEND_ORIGIN=https://your-frontend.vercel.app
GROQ_API_KEY=...
WHATSAPP_API_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_VERIFY_TOKEN=...
GOOGLE_CALENDAR_CREDENTIALS_JSON={...}
```

Use `GOOGLE_CALENDAR_CREDENTIALS_FILE` locally if you prefer a service-account JSON file. Each doctor can store a `google_calendar_id`; if missing, the backend still uses local schedule and appointment conflict checks.

## WhatsApp

Point WhatsApp Cloud API at:

```text
GET/POST https://your-backend.example.com/api/v1/webhooks/whatsapp
```

Set the webhook verify token to `WHATSAPP_VERIFY_TOKEN`.

For Z-API, set:

```text
WHATSAPP_PROVIDER=zapi
ZAPI_INSTANCE_ID=...
ZAPI_INSTANCE_TOKEN=...
ZAPI_CLIENT_TOKEN=...
```

You can also deploy `whatsapp_bot/` as a small adapter and forward normalized messages to the backend `/api/v1/webhooks/whatsapp/inbound` endpoint.

## Subscription Plans

Each clinic has its own subscription plan and billing cycle:

- Free: $0, manual dashboard workflow, no automatic AI booking
- Pro: $29/month or $290/year, WhatsApp AI booking with `llama-3.1-8b-instant`
- Elite: $79/month or $790/year, stronger AI with `llama-3.3-70b-versatile`

The dashboard Billing page lets an admin switch between monthly and annual plans. Inbound WhatsApp AI is gated by the clinic plan; Free clinics escalate messages to staff instead of running AI.

## Tests

```bash
cd backend
pytest
```

Covered critical paths:

- AI fallback extraction for natural language booking
- Appointment creation and double-booking prevention

## Deployment

Frontend on Vercel:

```bash
cd frontend
vercel
```

Set `VITE_API_URL=https://your-backend.example.com/api/v1`.

Backend on Railway or Render:

- Build command: `pip install .`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Set the production environment variables above
- Use PostgreSQL and set `DATABASE_URL`

## Notes

The app creates database tables on startup for a simple first deployment. For a larger production rollout, add Alembic migrations before changing schemas on a live database.
