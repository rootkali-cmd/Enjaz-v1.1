import hashlib
import hmac
import logging
from typing import Any

import httpx

from app.core.config import settings


logger = logging.getLogger(__name__)


class WhatsAppClient:
    def verify_meta_signature(self, raw_body: bytes, signature_header: str | None) -> bool:
        if not settings.whatsapp_app_secret:
            return True
        if not signature_header or not signature_header.startswith("sha256="):
            return False
        expected = hmac.new(
            settings.whatsapp_app_secret.encode(), raw_body, hashlib.sha256
        ).hexdigest()
        received = signature_header.removeprefix("sha256=")
        return hmac.compare_digest(expected, received)

    async def send_text(self, to_phone: str, body: str) -> dict[str, Any]:
        if settings.whatsapp_provider == "zapi":
            return await self._send_zapi_text(to_phone, body)
        return await self._send_meta_text(to_phone, body)

    async def _send_meta_text(self, to_phone: str, body: str) -> dict[str, Any]:
        if not settings.whatsapp_api_token or not settings.whatsapp_phone_number_id:
            logger.info("WhatsApp Meta credentials are not configured; skipping send to %s", to_phone)
            return {"skipped": True, "provider": "meta"}

        url = (
            f"https://graph.facebook.com/{settings.whatsapp_api_version}/"
            f"{settings.whatsapp_phone_number_id}/messages"
        )
        payload = {
            "messaging_product": "whatsapp",
            "to": to_phone,
            "type": "text",
            "text": {"preview_url": False, "body": body},
        }
        headers = {"Authorization": f"Bearer {settings.whatsapp_api_token}"}
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(url, json=payload, headers=headers)
            response.raise_for_status()
            return response.json()

    async def _send_zapi_text(self, to_phone: str, body: str) -> dict[str, Any]:
        if (
            not settings.zapi_instance_id
            or not settings.zapi_instance_token
            or not settings.zapi_client_token
        ):
            logger.info("Z-API credentials are not configured; skipping send to %s", to_phone)
            return {"skipped": True, "provider": "zapi"}

        url = (
            f"https://api.z-api.io/instances/{settings.zapi_instance_id}/"
            f"token/{settings.zapi_instance_token}/send-text"
        )
        payload = {"phone": to_phone, "message": body}
        headers = {"Client-Token": settings.zapi_client_token}
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.post(url, json=payload, headers=headers)
            response.raise_for_status()
            return response.json()


whatsapp_client = WhatsAppClient()

