# WhatsApp Webhook Adapter

This optional service receives WhatsApp Cloud API or Z-API webhooks, normalizes the inbound text message, and forwards it to the backend endpoint:

```bash
cd whatsapp_bot
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
BACKEND_WEBHOOK_URL=http://localhost:8000/api/v1/webhooks/whatsapp/inbound \
WHATSAPP_VERIFY_TOKEN=dev-token \
uvicorn main:app --reload --port 8010
```

For most deployments you can point WhatsApp directly at the backend `/api/v1/webhooks/whatsapp` endpoint instead.

