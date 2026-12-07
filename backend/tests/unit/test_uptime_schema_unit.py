"""Unit tests for the UptimeResponse schema (TEST-07)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse


def test_uptime_response_serialises_started_at_in_utc_with_offset():
    """Happy path: a non-UTC aware datetime is emitted as UTC with `+00:00`."""
    plus_two = timezone(timedelta(hours=2))
    response = UptimeResponse(
        uptime_seconds=1.5,
        started_at=datetime(2026, 12, 7, 11, 45, 42, 123456, tzinfo=plus_two),
    )

    assert response.model_dump(mode="json") == {
        "uptime_seconds": 1.5,
        "started_at": "2026-12-07T09:45:42.123456+00:00",
    }


def test_uptime_response_accepts_zero_uptime_seconds():
    """Edge case: zero is the boundary of the non-negative rule."""
    response = UptimeResponse(
        uptime_seconds=0, started_at=datetime(2026, 1, 1, tzinfo=UTC)
    )

    assert response.uptime_seconds == 0.0


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: a negative uptime is a validation error."""
    with pytest.raises(ValidationError):
        UptimeResponse(
            uptime_seconds=-0.1, started_at=datetime(2026, 1, 1, tzinfo=UTC)
        )


def test_uptime_response_rejects_naive_started_at():
    """Error case: a datetime without a timezone is rejected."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=1.0, started_at=datetime(2026, 1, 1))
