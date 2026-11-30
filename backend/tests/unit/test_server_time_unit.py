"""Unit tests for the GET /api/time schema and clock helper (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers.server_time import utc_now
from app.schemas.server_time import NOW_UTC_OFFSET_SUFFIX, ServerTimeResponse

FIXED_INSTANT = datetime(2026, 11, 30, 12, 47, 11, 123456, tzinfo=UTC)


def test_server_time_response_has_now_and_timezone_fields():
    """Happy path: the schema exposes exactly now and timezone, timezone defaulting to UTC."""
    dumped = ServerTimeResponse(now=FIXED_INSTANT).model_dump(mode="json")

    assert set(dumped) == {"now", "timezone"}
    assert dumped["timezone"] == "UTC"


def test_server_time_response_serializes_now_with_plus_zero_offset_suffix():
    """Offset: the exact +00:00 suffix, never Z."""
    now = ServerTimeResponse(now=FIXED_INSTANT).model_dump(mode="json")["now"]

    assert now == "2026-11-30T12:47:11.123456+00:00"
    assert now.endswith(NOW_UTC_OFFSET_SUFFIX)
    assert not now.endswith("Z")


def test_server_time_response_normalizes_aware_non_utc_to_utc():
    """Edge case: a +02:00 input serialises as the same instant in UTC."""
    plus_two = datetime(2026, 11, 30, 14, 47, 11, tzinfo=timezone(timedelta(hours=2)))

    now = ServerTimeResponse(now=plus_two).model_dump(mode="json")["now"]

    assert now == "2026-11-30T12:47:11+00:00"


def test_server_time_response_rejects_naive_datetime():
    """Error case: a datetime without an offset is a validation error."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 11, 30, 12, 47, 11))


def test_server_time_response_rejects_timezone_other_than_utc():
    """Error case: timezone is fixed to the literal UTC."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=FIXED_INSTANT, timezone="Europe/Brussels")


def test_utc_now_returns_aware_utc_datetime():
    """The clock helper returns an aware datetime whose offset is zero."""
    value = utc_now()

    assert value.utcoffset() == timedelta(0)
