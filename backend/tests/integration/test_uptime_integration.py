"""Integration tests for GET /api/uptime (TEST-07), full HTTP request/response cycle.

Each test builds its own app and uses the TestClient without a `with` block:
the endpoint needs no database, so lifespan (which touches it) is not run.
"""

from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.services import uptime_service


class FakeClock:
    """A controllable stand-in for time.monotonic, so no test really sleeps."""

    def __init__(self, now: float = 1000.0) -> None:
        self.now = now

    def __call__(self) -> float:
        """Return the current fake monotonic reading."""
        return self.now


@pytest.fixture
def clock(monkeypatch) -> FakeClock:
    """Patch only the uptime service's clock (never the global time.monotonic)."""
    fake = FakeClock()
    monkeypatch.setattr(uptime_service, "monotonic", fake)
    return fake


@pytest.fixture
def uptime_client(clock) -> TestClient:
    """A client on a fresh app built after the fake clock is in place."""
    return TestClient(create_app())


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(
    uptime_client: TestClient,
):
    """Criterion 1: 200 with a numeric uptime_seconds and a string started_at."""
    response = uptime_client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert body["uptime_seconds"] >= 0
    assert isinstance(body["started_at"], str)


def test_get_uptime_seconds_increases_between_two_calls_a_second_apart(
    uptime_client: TestClient, clock: FakeClock
):
    """Criterion 2: uptime grows by the one second the clock advanced."""
    first = uptime_client.get("/api/uptime").json()["uptime_seconds"]
    clock.now += 1.0
    second = uptime_client.get("/api/uptime").json()["uptime_seconds"]

    assert first >= 0
    assert second - first == pytest.approx(1.0)


def test_get_uptime_started_at_is_identical_across_requests(
    uptime_client: TestClient, clock: FakeClock
):
    """Criterion 3: started_at is captured once, not recomputed per request."""
    first = uptime_client.get("/api/uptime").json()["started_at"]
    clock.now += 5.0
    second = uptime_client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_utc_with_explicit_offset(uptime_client: TestClient):
    """Criterion 3: the JSON string ends in +00:00 and parses as UTC."""
    started_at = uptime_client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("+00:00")
    assert datetime.fromisoformat(started_at).utcoffset() == timedelta(0)


def test_get_uptime_openapi_declares_uptime_response_schema(uptime_client: TestClient):
    """Criterion 4: the route's 200 response is the UptimeResponse schema."""
    document = uptime_client.get("/openapi.json").json()

    ok_schema = document["paths"]["/api/uptime"]["get"]["responses"]["200"]["content"][
        "application/json"
    ]["schema"]
    assert ok_schema["$ref"].endswith("/UptimeResponse")
    assert set(document["components"]["schemas"]["UptimeResponse"]["properties"]) == {
        "uptime_seconds",
        "started_at",
    }


def test_post_uptime_returns_405_method_not_allowed(uptime_client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = uptime_client.post("/api/uptime")

    assert response.status_code == 405
