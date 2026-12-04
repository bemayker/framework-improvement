"""Unit tests for the server time schema and router (FEAT-1)."""

from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import create_app
from app.routers import server_time
from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serialises_utc_now_with_plus_zero_offset_suffix():
    """Happy path: JSON `now` ends in the exact `+00:00`, with microseconds."""
    model = ServerTimeResponse(
        now=datetime(2026, 12, 5, 10, 15, 30, 123456, tzinfo=timezone.utc),
        timezone="UTC",
    )

    payload = model.model_dump(mode="json")

    assert payload == {
        "now": "2026-12-05T10:15:30.123456+00:00",
        "timezone": "UTC",
    }
    assert not payload["now"].endswith("Z")


def test_server_time_response_rejects_naive_datetime():
    """Error case: a naive datetime fails validation, so it is never served."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 5, 10, 15, 30), timezone="UTC")


def test_server_time_response_converts_non_utc_aware_datetime_to_utc():
    """Edge case: a +02:00 value is written as the same instant in UTC."""
    plus_two = timezone(timedelta(hours=2))
    model = ServerTimeResponse(
        now=datetime(2026, 12, 5, 12, 0, 0, tzinfo=plus_two), timezone="UTC"
    )

    assert model.model_dump(mode="json")["now"] == "2026-12-05T10:00:00.000000+00:00"


def test_get_time_computes_now_per_request(monkeypatch):
    """Two requests read the clock twice: the clock is never cached at import."""
    first = datetime(2026, 12, 5, 10, 0, 0, tzinfo=timezone.utc)
    readings = iter([first, first + timedelta(seconds=1)])
    monkeypatch.setattr(server_time, "utc_now", lambda: next(readings))
    test_client = TestClient(create_app())

    first_now = test_client.get("/api/time").json()["now"]
    second_now = test_client.get("/api/time").json()["now"]

    assert first_now == "2026-12-05T10:00:00.000000+00:00"
    assert second_now == "2026-12-05T10:00:01.000000+00:00"
