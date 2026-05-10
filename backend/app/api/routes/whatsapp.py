import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.config import settings
from app.schemas import InboundWhatsAppMessage
from app.services.conversation_service import process_inbound_whatsapp
from app.services.whatsapp import whatsapp_client


router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.get("/whatsapp")
def verify_whatsapp_webhook(
    mode: str = Query(alias="hub.mode"),
    challenge: str = Query(alias="hub.challenge"),
    verify_token: str = Query(alias="hub.verify_token"),
) -> Response:
    if mode == "subscribe" and verify_token == settings.whatsapp_verify_token:
        return Response(content=challenge, media_type="text/plain")
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid verify token.")


@router.post("/whatsapp")
async def receive_whatsapp_webhook(
    request: Request,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    raw_body = await request.body()
    signature = request.headers.get("X-Hub-Signature-256")
    if not whatsapp_client.verify_meta_signature(raw_body, signature):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid signature.")

    payload = json.loads(raw_body.decode() or "{}")
    inbound = _normalize_meta_payload(payload) or _normalize_zapi_payload(payload)
    if not inbound:
        return {"status": "ignored"}
    return await process_inbound_whatsapp(db, inbound)


@router.post("/whatsapp/inbound")
async def receive_normalized_whatsapp(
    inbound: InboundWhatsAppMessage,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    return await process_inbound_whatsapp(db, inbound)


def _normalize_meta_payload(payload: dict[str, Any]) -> InboundWhatsAppMessage | None:
    try:
        value = payload["entry"][0]["changes"][0]["value"]
        message = value.get("messages", [None])[0]
        if not message or message.get("type") != "text":
            return None
        return InboundWhatsAppMessage(
            provider="meta",
            clinic_phone_number_id=value.get("metadata", {}).get("phone_number_id"),
            from_phone=message["from"],
            text=message["text"]["body"],
            provider_message_id=message.get("id"),
        )
    except (KeyError, IndexError, TypeError):
        return None


def _normalize_zapi_payload(payload: dict[str, Any]) -> InboundWhatsAppMessage | None:
    phone = payload.get("phone") or payload.get("from")
    text_payload = payload.get("text") or payload.get("message") or {}
    text = text_payload.get("message") if isinstance(text_payload, dict) else text_payload
    if not phone or not text:
        return None
    return InboundWhatsAppMessage(
        provider="zapi",
        from_phone=str(phone),
        text=str(text),
        provider_message_id=payload.get("messageId") or payload.get("id"),
    )

