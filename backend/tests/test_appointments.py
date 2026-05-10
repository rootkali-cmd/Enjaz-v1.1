def test_create_appointment_and_prevent_double_booking(client, seeded_db, auth_headers):
    payload = {
        "doctor_id": seeded_db["doctor_id"],
        "appointment_type_id": seeded_db["type_id"],
        "patient": {"name": "Mona Ali", "phone": "+201000000001"},
        "start_at": "2030-01-07T10:00:00+00:00",
        "status": "confirmed",
        "source": "dashboard",
    }

    first = client.post(
        f"/api/v1/clinics/{seeded_db['clinic_id']}/appointments",
        json=payload,
        headers=auth_headers,
    )
    assert first.status_code == 201
    assert first.json()["patient"]["name"] == "Mona Ali"

    second = client.post(
        f"/api/v1/clinics/{seeded_db['clinic_id']}/appointments",
        json=payload,
        headers=auth_headers,
    )
    assert second.status_code == 409
    assert "already booked" in second.json()["detail"]

