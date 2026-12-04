"""Integration tests for GET /api/time (FEAT-1). No database needed."""

import re
from datetime import datetime, timezone

from fastapi.testclient import TestClient

NOW_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}\+00:00$")


def test_get_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Happy path: 200 with exactly `now` and `timezone`, UTC, matching shape."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert NOW_PATTERN.match(body["now"])


def test_get_time_now_ends_with_plus_zero_offset(client: TestClient):
    """The offset is pinned to `+00:00`, never `Z`."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert not now.endswith("Z")


def test_get_time_now_falls_between_request_start_and_end(client: TestClient):
    """Freshness: `now` is read during the request, not at import or startup."""
    before = datetime.now(timezone.utc)
    now = client.get("/api/time").json()["now"]
    after = datetime.now(timezone.utc)

    assert before <= datetime.fromisoformat(now) <= after


def test_post_time_returns_405(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
