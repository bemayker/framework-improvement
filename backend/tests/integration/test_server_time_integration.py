"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient

from app.main import create_app
from app.schemas.server_time import NOW_UTC_OFFSET_SUFFIX

FIRST_INSTANT = datetime(2026, 11, 30, 12, 0, 0, tzinfo=UTC)


def test_get_time_returns_200_with_now_and_timezone_utc(client: TestClient):
    """Criterion 1: 200 with exactly the keys now and timezone, timezone UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_ends_with_plus_zero_offset_suffix(client: TestClient):
    """Criterion 2: now carries the explicit +00:00 offset, never Z, never naive."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith(NOW_UTC_OFFSET_SUFFIX)
    assert not now.endswith("Z")
    assert datetime.fromisoformat(now).utcoffset() == timedelta(0)


def test_get_time_computes_now_per_request(client: TestClient):
    """Criterion 2: each value lies within its own request's window, so none is frozen."""
    values = []
    for _ in range(2):
        before = datetime.now(UTC)
        now = datetime.fromisoformat(client.get("/api/time").json()["now"])
        after = datetime.now(UTC)
        assert before <= now <= after
        values.append(now)

    assert values[1] >= values[0]


def test_get_time_two_calls_a_second_apart_differ(client: TestClient, monkeypatch):
    """Criterion 2: with the clock substituted one second apart, the bodies differ."""
    instants = iter([FIRST_INSTANT, FIRST_INSTANT + timedelta(seconds=1)])
    monkeypatch.setattr("app.routers.server_time.utc_now", lambda: next(instants))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first == "2026-11-30T12:00:00+00:00"
    assert second == "2026-11-30T12:00:01+00:00"
    assert first != second


def test_get_time_answers_when_database_url_is_unset(monkeypatch):
    """Criterion 1: no database is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/time")

    assert response.status_code == 200
    assert response.json()["timezone"] == "UTC"


def test_openapi_names_server_time_response_for_get_time(client: TestClient):
    """Criterion 3: the 200 response of GET /api/time references the schema component."""
    spec = client.get("/openapi.json").json()

    ok_schema = spec["paths"]["/api/time"]["get"]["responses"]["200"]["content"][
        "application/json"
    ]["schema"]
    assert ok_schema["$ref"] == "#/components/schemas/ServerTimeResponse"
    assert set(spec["components"]["schemas"]["ServerTimeResponse"]["properties"]) == {
        "now",
        "timezone",
    }


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
