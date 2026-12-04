"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient

from app.main import create_app


def test_get_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Criterion 1: 200, exactly two keys, timezone UTC, now parses as UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)


def test_get_time_now_ends_with_plus_zero_offset(client: TestClient):
    """Criterion 2: the exact suffix is +00:00, never Z."""
    response = client.get("/api/time")

    now = response.json()["now"]
    assert now.endswith("+00:00")
    assert not now.endswith("Z")


def test_get_time_now_differs_between_calls_a_second_apart(client: TestClient):
    """Criterion 2: now is computed per request, not cached."""
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    time.sleep(1)
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert second - first >= timedelta(seconds=1)


def test_get_time_answers_when_database_url_is_unset(monkeypatch):
    """Criterion 1: no database is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/time")

    assert response.status_code == 200
    assert response.json()["timezone"] == "UTC"


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
