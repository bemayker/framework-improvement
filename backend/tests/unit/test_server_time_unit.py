"""Unit tests for the server time schema and handler (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers import server_time
from app.schemas.server_time import UTC_OFFSET_SUFFIX, ServerTimeResponse


def test_server_time_response_serializes_now_with_plus_zero_offset_suffix():
    """Criterion 2: the exact "+00:00" suffix, never "Z"."""
    response = ServerTimeResponse(now=datetime(2026, 12, 6, 10, 15, 30, 123456, tzinfo=UTC))

    dumped = response.model_dump(mode="json")

    assert dumped["now"] == "2026-12-06T10:15:30.123456+00:00"
    assert dumped["now"].endswith(UTC_OFFSET_SUFFIX)
    assert '"now":"2026-12-06T10:15:30.123456+00:00"' in response.model_dump_json()


def test_server_time_response_converts_non_utc_aware_datetime_to_utc():
    """Criterion 2: an aware datetime in another zone is emitted in UTC."""
    plus_two = timezone(timedelta(hours=2))
    response = ServerTimeResponse(now=datetime(2026, 12, 6, 12, 0, 0, tzinfo=plus_two))

    assert response.model_dump(mode="json")["now"] == "2026-12-06T10:00:00+00:00"


def test_server_time_response_rejects_naive_datetime():
    """Criterion 2: a naive datetime is an error, never silently accepted."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 6, 10, 0, 0))


def test_server_time_response_timezone_is_fixed_to_utc():
    """Criterion 3: the schema fixes timezone to "UTC" and refuses any other value."""
    response = ServerTimeResponse(now=datetime(2026, 12, 6, tzinfo=UTC))

    assert response.timezone == "UTC"
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 6, tzinfo=UTC), timezone="CET")


def test_get_time_computes_now_per_request(monkeypatch):
    """Criterion 2: each handler call reads the clock again."""
    ticks = iter(datetime(2026, 12, 6, 10, 0, second, tzinfo=UTC) for second in range(2))
    monkeypatch.setattr(server_time, "utc_now", lambda: next(ticks))

    first = server_time.get_time()
    second = server_time.get_time()

    assert second.now - first.now == timedelta(seconds=1)
