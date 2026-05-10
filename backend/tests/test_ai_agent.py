from datetime import date

from app.services.ai_agent import ai_agent


def test_fallback_extracts_booking_details():
    result = ai_agent._fallback_extract(
        "My name is Ahmed. I need a tooth cleaning next Tuesday at 3pm.",
        timezone_name="UTC",
        reference_date=date(2026, 4, 26),
    )

    assert result.intent == "book"
    assert result.service_type == "tooth cleaning"
    assert result.preferred_date == date(2026, 4, 28)
    assert result.preferred_time == "15:00"
    assert result.patient_name == "Ahmed"
    assert result.confidence >= 0.8

