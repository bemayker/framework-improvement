"""Integration tests for GET /api/uptime (TEST-07), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from fastapi.testclient import TestClient

from app.main import create_app
from app.services import uptime_service
from app.services.uptime_service import StartupMark


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client: TestClient):
    """Criterion 1: 200 with exactly the two documented keys and their types."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert isinstance(body["started_at"], str)


def test_get_uptime_seconds_increases_between_two_calls(monkeypatch):
    """Criterion 2: the second of two calls one simulated second apart is larger."""
    clock = {"now": 1000.0}
    monkeypatch.setattr(
        uptime_service, "time", SimpleNamespace(monotonic=lambda: clock["now"])
    )
    app = create_app()
    app.state.startup_mark = StartupMark(
        started_at=datetime(2026, 12, 6, 5, 0, 0, tzinfo=timezone.utc),
        monotonic_start=990.0,
    )

    with TestClient(app) as fresh_client:
        first = fresh_client.get("/api/uptime").json()["uptime_seconds"]
        clock["now"] += 1.0
        second = fresh_client.get("/api/uptime").json()["uptime_seconds"]

    assert first >= 0
    assert second > first
    assert second - first == 1.0


def test_get_uptime_started_at_is_identical_across_requests(client: TestClient):
    """Criterion 3: the start instant is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_utc_with_explicit_offset(client: TestClient):
    """Criterion 3: started_at parses as a UTC instant and carries a designator."""
    started_at = client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("Z") or started_at.endswith("+00:00")
    parsed = datetime.fromisoformat(started_at)
    assert parsed.utcoffset() == timedelta(0)


def test_get_uptime_openapi_response_references_uptime_response_schema(
    client: TestClient,
):
    """Criterion 4: the route's 200 response is the UptimeResponse schema."""
    document = client.get("/openapi.json").json()

    schema = document["paths"]["/api/uptime"]["get"]["responses"]["200"]["content"][
        "application/json"
    ]["schema"]
    assert schema == {"$ref": "#/components/schemas/UptimeResponse"}


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
