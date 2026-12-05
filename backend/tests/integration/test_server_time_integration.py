"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.main import create_app
from app.services import server_time_service


def test_get_time_returns_200_with_now_and_timezone(client: TestClient):
    """Restored FEAT-1 contract: 200 with an offset-bearing now and UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() is not None
    assert body["now"].endswith("+00:00")


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response carries Cache-Control: no-store."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_computes_now_per_request(client: TestClient, monkeypatch):
    """Criterion 3 precondition: two requests with two clock readings differ."""
    instants = iter(
        [
            datetime(2026, 12, 5, 9, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 9, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time_service, "_utc_now", lambda: next(instants))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_get_time_answers_when_database_url_is_unset(monkeypatch):
    """No database connection is needed; DATABASE_URL may be absent."""
    monkeypatch.delenv("DATABASE_URL", raising=False)

    app = create_app()
    with TestClient(app) as fresh_client:
        response = fresh_client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
