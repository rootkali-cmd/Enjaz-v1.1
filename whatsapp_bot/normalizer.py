from typing import Any


def normalize_meta_payload(payload: dict[str, Any]) -> dict[str, str] | None:
    try:
        value = payload["entry"][0]["changes"][0]["value"]
        message = value.get("messages", [None])[0]
        if not message or message.get("type") != "text":
            return None
        return {
            "provider": "meta",
            "clinic_phone_number_id": value.get("metadata", {}).get("phone_number_id"),
            "from_phone": message["from"],
            "text": message["text"]["body"],
            "provider_message_id": message.get("id"),
        }
    except (KeyError, IndexError, TypeError):
        return None


def normalize_zapi_payload(payload: dict[str, Any]) -> dict[str, str] | None:
    phone = payload.get("phone") or payload.get("from")
    text_payload = payload.get("text") or payload.get("message") or {}
    text = text_payload.get("message") if isinstance(text_payload, dict) else text_payload
    if not phone or not text:
        return None
    return {
        "provider": "zapi",
        "from_phone": str(phone),
        "text": str(text),
        "provider_message_id": payload.get("messageId") or payload.get("id"),
    }

