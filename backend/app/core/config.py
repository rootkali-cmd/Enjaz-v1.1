from functools import lru_cache
from typing import Literal

from pydantic import AnyHttpUrl, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Clinic Booking API"
    environment: Literal["development", "test", "production"] = "development"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./clinic_dev.db"
    secret_key: str = Field(default="change-me", min_length=8)
    access_token_expire_minutes: int = 60 * 8
    frontend_origin: str | AnyHttpUrl = "http://localhost:5173"
    allow_bootstrap: bool = True
    enable_scheduler: bool = True

    groq_api_key: str | None = None
    groq_model: str = "llama-3.1-8b-instant"

    whatsapp_provider: Literal["meta", "zapi"] = "meta"
    whatsapp_api_token: str | None = None
    whatsapp_phone_number_id: str | None = None
    whatsapp_verify_token: str = "dev-token"
    whatsapp_api_version: str = "v20.0"
    whatsapp_app_secret: str | None = None
    zapi_instance_id: str | None = None
    zapi_instance_token: str | None = None
    zapi_client_token: str | None = None

    google_calendar_credentials_json: str | None = None
    google_calendar_credentials_file: str | None = None
    google_calendar_scopes: str = "https://www.googleapis.com/auth/calendar"
    require_google_calendar: bool = False


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

