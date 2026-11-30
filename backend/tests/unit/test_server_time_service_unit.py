"""Unit tests for the server time service and schema (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service


def test_get_current_utc_time_returns_aware_utc_datetime():
    """Happy path: the clock value is timezone-aware and in UTC."""
    value = server_time_service.get_current_utc_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_current_utc_time_reads_clock_on_every_call(monkeypatch):
    """Edge case: two calls read the clock twice, so nothing is cached at module level."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        """Stand-in for the datetime class whose now() walks through fixed instants."""

        @staticmethod
        def now(tz):
            """Return the next fixed instant."""
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = server_time_service.get_current_utc_time()
    second = server_time_service.get_current_utc_time()

    assert first != second


def test_server_time_response_serialises_now_with_explicit_offset():
    """Happy path: the serialised `now` ends in an explicit UTC offset."""
    body = ServerTimeResponse(
        now=datetime(2026, 1, 1, 12, 0, 0, tzinfo=timezone.utc), timezone="UTC"
    )

    assert body.model_dump(mode="json")["now"] == "2026-01-01T12:00:00Z"


def test_server_time_response_rejects_naive_datetime():
    """Error case: a naive datetime is refused, never served without an offset."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 1, 1, 12, 0, 0), timezone="UTC")
