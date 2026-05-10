def test_subscription_catalog_and_update(client, seeded_db, auth_headers):
    plans = client.get("/api/v1/billing/plans", headers=auth_headers)
    assert plans.status_code == 200
    assert [plan["id"] for plan in plans.json()["plans"]] == ["free", "pro", "elite"]
    assert plans.json()["plans"][0]["monthly_price_cents"] == 0
    assert plans.json()["plans"][1]["ai_enabled"] is True

    response = client.put(
        f"/api/v1/billing/clinics/{seeded_db['clinic_id']}/subscription",
        json={"plan": "elite", "billing_cycle": "annual"},
        headers=auth_headers,
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["plan"] == "elite"
    assert payload["billing_cycle"] == "annual"
    assert payload["ai_enabled"] is True
    assert payload["price_cents"] == 79000

