"""Integration tests for GET /api/uptime (TEST-07).

Real HTTP request/response cycle through TestClient. No database is needed,
so these tests use none of the database fixtures.
"""

import time

from fastapi.testclient import TestClient

from app.main import create_app


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client):
    """Happy path: 200 with exactly the two documented keys."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert body["uptime_seconds"] >= 0
    assert isinstance(body["started_at"], str)


def test_get_uptime_seconds_increases_between_calls_a_second_apart():
    """Criterion 2: uptime grows by real elapsed time (a real one second sleep)."""
    with TestClient(create_app()) as fresh_client:
        first = fresh_client.get("/api/uptime").json()["uptime_seconds"]
        time.sleep(1)
        second = fresh_client.get("/api/uptime").json()["uptime_seconds"]

    assert first >= 0
    assert second > first
    assert second - first >= 1.0


def test_get_uptime_started_at_is_identical_across_calls(client):
    """Criterion 3: started_at is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_utc_with_explicit_offset(client):
    """Criterion 3: started_at ends in +00:00, never Z or a local offset."""
    started_at = client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("+00:00")


def test_openapi_documents_uptime_response_schema(client):
    """Criterion 4: the generated OpenAPI document references UptimeResponse."""
    document = client.get("/openapi.json").json()

    get_operation = document["paths"]["/api/uptime"]["get"]
    schema_ref = get_operation["responses"]["200"]["content"]["application/json"][
        "schema"
    ]
    assert schema_ref == {"$ref": "#/components/schemas/UptimeResponse"}
    properties = document["components"]["schemas"]["UptimeResponse"]["properties"]
    assert {"uptime_seconds", "started_at"} <= set(properties)


def test_post_uptime_returns_405_method_not_allowed(client):
    """Error case: only GET is allowed on the path."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
