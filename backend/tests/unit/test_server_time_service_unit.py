"""Unit tests for the server-time service and schema (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service
from app.services.server_time_service import get_current_server_time


def test_get_current_server_time_returns_aware_utc_datetime():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    value = get_current_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_current_server_time_is_evaluated_per_call(monkeypatch):
    """Edge case: two calls return the clock's two values, so nothing is cached."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = get_current_server_time()
    second = get_current_server_time()

    assert first != second
    assert second - first == timedelta(seconds=1)


def test_server_time_response_serialises_now_with_explicit_offset():
    """Edge case: the JSON `now` ends in `+00:00`, not `Z`."""
    body = ServerTimeResponse(
        now=datetime(2026, 12, 6, 10, 15, 30, 123456, tzinfo=timezone.utc)
    ).model_dump(mode="json")

    assert body["now"] == "2026-12-06T10:15:30.123456+00:00"
    assert body["timezone"] == "UTC"


def test_server_time_response_rejects_naive_datetime():
    """Error case: a naive datetime is not valid."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 6, 10, 15, 30))
