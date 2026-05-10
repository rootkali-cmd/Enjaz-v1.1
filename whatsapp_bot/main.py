import json
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Query, Request, Response, status
from pydantic_settings import BaseSettings, SettingsConfigDict

from normalizer import normalize_meta_payload, normalize_zapi_payload


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    backend_webhook_url: str = "http://localhost:8000/api/v1/webhooks/whatsapp/inbound"
    whatsapp_verify_token: str = "dev-token"


settings = Settings()
app = FastAPI(title="WhatsApp Webhook Adapter")


@app.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/webhook/whatsapp")
def verify(
    mode: str = Query(alias="hub.mode"),
    challenge: str = Query(alias="hub.challenge"),
    verify_token: str = Query(alias="hub.verify_token"),
) -> Response:
    if mode == "subscribe" and verify_token == settings.whatsapp_verify_token:
        return Response(content=challenge, media_type="text/plain")
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid verify token.")


@app.post("/webhook/whatsapp")
async def receive(request: Request) -> dict[str, Any]:
    raw = await request.body()
    payload = json.loads(raw.decode() or "{}")
    inbound = normalize_meta_payload(payload) or normalize_zapi_payload(payload)
    if not inbound:
        return {"status": "ignored"}

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(settings.backend_webhook_url, json=inbound)
        response.raise_for_status()
        return response.json()

