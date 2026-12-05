"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Criterion 1: 200 with exactly `now` and `timezone`, the latter `UTC`."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_ends_with_plus_zero_offset(client: TestClient):
    """Criterion 2: `now` is aware UTC and ends in exactly `+00:00`."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert datetime.fromisoformat(now).utcoffset() == timedelta(0)


def test_get_time_now_is_computed_per_request(client: TestClient):
    """Criterion 2: `now` is read per request, bracketed by the test's own clock."""
    before = datetime.now(timezone.utc)
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])
    after = datetime.now(timezone.utc)

    assert before <= first < second <= after


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
