import os
from collections.abc import Generator
from datetime import time

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("ENVIRONMENT", "test")
os.environ.setdefault("DATABASE_URL", "sqlite://")
os.environ.setdefault("SECRET_KEY", "test-secret-key")
os.environ.setdefault("ENABLE_SCHEDULER", "false")
os.environ.setdefault("ALLOW_BOOTSTRAP", "true")

from app.api.deps import get_db  # noqa: E402
from app.core.security import get_password_hash  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.main import app  # noqa: E402
from app.models import AdminUser, AppointmentType, Clinic, Doctor, DoctorSchedule  # noqa: E402


engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def seeded_db() -> dict[str, int]:
    db = TestingSessionLocal()
    try:
        clinic = Clinic(name="Test Dental", specialty="dental", timezone="UTC")
        admin = AdminUser(
            email="admin@example.com",
            full_name="Admin User",
            hashed_password=get_password_hash("ChangeMe123!"),
            is_superuser=True,
            clinics=[clinic],
        )
        doctor = Doctor(name="Dr. Test", specialty="Dentist", clinic=clinic)
        doctor.schedules = [
            DoctorSchedule(weekday=0, start_time=time(9, 0), end_time=time(17, 0))
        ]
        appointment_type = AppointmentType(
            name="Tooth Cleaning", duration_minutes=30, color="#0f766e", clinic=clinic
        )
        db.add_all([admin, doctor, appointment_type])
        db.commit()
        return {"clinic_id": clinic.id, "doctor_id": doctor.id, "type_id": appointment_type.id}
    finally:
        db.close()


@pytest.fixture
def auth_headers(client: TestClient, seeded_db: dict[str, int]) -> dict[str, str]:
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "ChangeMe123!"},
    )
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

