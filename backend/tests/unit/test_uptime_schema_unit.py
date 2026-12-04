"""Unit tests for the uptime response schema (TEST-07)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse

UTC_START = datetime(2026, 12, 4, 14, 58, 40, 123456, tzinfo=timezone.utc)


def test_uptime_response_serialises_started_at_with_utc_offset():
    """Happy path: JSON output ends in +00:00, not Z."""
    response = UptimeResponse(uptime_seconds=1.5, started_at=UTC_START)

    assert response.model_dump(mode="json") == {
        "uptime_seconds": 1.5,
        "started_at": "2026-12-04T14:58:40.123456+00:00",
    }


def test_uptime_response_converts_non_utc_started_at_to_utc_offset():
    """Edge case: an aware non-UTC value is rendered in UTC."""
    plus_two = timezone(timedelta(hours=2))
    local_start = datetime(2026, 12, 4, 16, 58, 40, 123456, tzinfo=plus_two)

    response = UptimeResponse(uptime_seconds=0, started_at=local_start)

    assert response.model_dump(mode="json")["started_at"] == (
        "2026-12-04T14:58:40.123456+00:00"
    )


def test_uptime_response_accepts_zero_uptime_seconds():
    """Edge case: the boundary value zero is valid."""
    response = UptimeResponse(uptime_seconds=0, started_at=UTC_START)

    assert response.uptime_seconds == 0


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: negative uptime is invalid."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=-0.1, started_at=UTC_START)


def test_uptime_response_rejects_naive_started_at():
    """Error case: a datetime without a timezone is invalid."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=1.0, started_at=datetime(2026, 12, 4, 14, 58))
