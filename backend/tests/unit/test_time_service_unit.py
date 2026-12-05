"""Unit tests for the time service and schema (BUG-01)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse
from app.services import time_service


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the value carries a zero UTC offset, never naive."""
    value = time_service.get_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_server_time_evaluates_the_clock_on_every_call(monkeypatch):
    """Edge case: two calls read the clock twice, so nothing is cached."""
    instants = iter(
        [
            datetime(2026, 12, 5, 10, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 10, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        """Stand-in for the datetime class that yields scripted instants."""

        @staticmethod
        def now(tz):
            """Return the next scripted instant."""
            return next(instants)

    monkeypatch.setattr(time_service, "datetime", FakeDatetime)

    first = time_service.get_server_time()
    second = time_service.get_server_time()

    assert first != second


def test_server_time_response_serialises_now_with_explicit_offset():
    """Edge case: the JSON form ends in Z, an explicit UTC offset."""
    body = ServerTimeResponse(
        now=datetime(2026, 12, 5, 10, 15, 30, tzinfo=timezone.utc), timezone="UTC"
    ).model_dump(mode="json")

    assert body == {"now": "2026-12-05T10:15:30Z", "timezone": "UTC"}


def test_server_time_response_rejects_non_utc_timezone():
    """Error case: only the literal UTC is accepted."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(
            now=datetime(2026, 12, 5, tzinfo=timezone.utc), timezone="CET"
        )
