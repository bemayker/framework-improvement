"""Unit tests for the server time response schema (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serialises_now_with_plus_zero_offset():
    """Offset is pinned to +00:00, never Z."""
    response = ServerTimeResponse(now=datetime(2026, 12, 7, 10, 38, 55, 123456, tzinfo=UTC))

    now = response.model_dump(mode="json")["now"]

    assert now == "2026-12-07T10:38:55.123456+00:00"
    assert now.endswith("+00:00")
    assert not now.endswith("Z")


def test_server_time_response_converts_non_utc_aware_datetime_to_utc():
    """An aware value in another zone is converted to UTC on the wire."""
    plus_two = timezone(timedelta(hours=2))
    response = ServerTimeResponse(now=datetime(2026, 12, 7, 12, 0, 0, tzinfo=plus_two))

    assert response.model_dump(mode="json")["now"] == "2026-12-07T10:00:00+00:00"


def test_server_time_response_rejects_naive_datetime():
    """Never naive: the schema refuses a datetime without tzinfo."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 7, 10, 0, 0))


def test_server_time_response_timezone_is_utc():
    """The timezone field defaults to the literal UTC and accepts nothing else."""
    now = datetime(2026, 12, 7, 10, 0, 0, tzinfo=UTC)

    assert ServerTimeResponse(now=now).timezone == "UTC"
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=now, timezone="CET")


def test_server_time_response_dumps_exactly_now_and_timezone():
    """Shape: exactly the keys now and timezone."""
    response = ServerTimeResponse(now=datetime(2026, 12, 7, 10, 0, 0, tzinfo=UTC))

    assert set(response.model_dump(mode="json")) == {"now", "timezone"}
