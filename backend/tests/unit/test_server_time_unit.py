"""Unit tests for the server time schema and router handler (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers import server_time
from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serialises_now_with_plus_zero_offset_suffix():
    """The suffix is exactly `+00:00`, never `Z`."""
    response = ServerTimeResponse(now=datetime(2026, 12, 7, 22, 20, 54, 123456, tzinfo=UTC))

    dumped = response.model_dump(mode="json")

    assert dumped["now"] == "2026-12-07T22:20:54.123456+00:00"
    assert dumped["now"].endswith("+00:00")
    assert not dumped["now"].endswith("Z")


def test_server_time_response_rejects_naive_datetime():
    """A naive datetime is rejected at construction."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 7, 22, 20, 54))


def test_server_time_response_serialises_timezone_as_utc():
    """`timezone` is fixed to "UTC" and the body has exactly two keys."""
    response = ServerTimeResponse(now=datetime(2026, 12, 7, tzinfo=UTC))

    dumped = response.model_dump(mode="json")

    assert dumped["timezone"] == "UTC"
    assert set(dumped) == {"now", "timezone"}


def test_server_time_response_normalises_non_utc_offset_to_utc():
    """An aware value in another zone is converted to UTC before serialising."""
    plus_two = timezone(timedelta(hours=2))
    response = ServerTimeResponse(now=datetime(2026, 12, 7, 12, 0, 0, tzinfo=plus_two))

    assert response.model_dump(mode="json")["now"] == "2026-12-07T10:00:00+00:00"


def test_get_server_time_reads_clock_on_every_call(monkeypatch):
    """The handler resolves the clock per call, so two calls differ."""
    readings = iter(
        [
            datetime(2026, 12, 7, 22, 0, 0, tzinfo=UTC),
            datetime(2026, 12, 7, 22, 0, 1, tzinfo=UTC),
        ]
    )
    monkeypatch.setattr("app.routers.server_time.utc_now", lambda: next(readings))

    first = server_time.get_server_time()
    second = server_time.get_server_time()

    assert second.now - first.now == timedelta(seconds=1)
