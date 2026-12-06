"""Unit tests for the server time service and schema (BUG-01)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service


def test_get_current_time_returns_aware_utc_datetime():
    """Happy path: the instant carries a UTC offset of zero."""
    result = server_time_service.get_current_time()

    assert result.tzinfo is not None
    assert result.utcoffset() == timedelta(0)


def test_get_current_time_returns_fresh_value_per_call(monkeypatch):
    """Criterion 3 locally: two calls see two clock readings, nothing cached."""
    first = datetime(2026, 12, 6, 7, 0, 0, tzinfo=timezone.utc)
    second = first + timedelta(seconds=1)
    readings = iter([first, second])

    class FakeDatetime(datetime):
        @classmethod
        def now(cls, tz=None):
            return next(readings)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    assert server_time_service.get_current_time() == first
    assert server_time_service.get_current_time() == second


def test_server_time_response_serialises_now_with_explicit_offset():
    """Edge case: the wire value ends in +00:00, not a bare Z or no offset."""
    moment = datetime(2026, 12, 6, 7, 3, 45, 123456, tzinfo=timezone.utc)

    body = ServerTimeResponse(now=moment).model_dump()

    assert body == {"now": "2026-12-06T07:03:45.123456+00:00", "timezone": "UTC"}


def test_server_time_response_rejects_naive_datetime():
    """Error case: a datetime without tzinfo is refused."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 6, 7, 3, 45))
