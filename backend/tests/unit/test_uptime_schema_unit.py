"""Unit tests for the uptime response schema (TEST-07)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse


def test_uptime_response_serialises_started_at_in_utc_with_explicit_offset():
    """Happy path: UTC serialises with `+00:00`, not the `Z` default."""
    response = UptimeResponse(
        uptime_seconds=1.5,
        started_at=datetime(2026, 12, 7, 16, 52, 29, 123456, tzinfo=UTC),
    )

    assert response.model_dump(mode="json") == {
        "uptime_seconds": 1.5,
        "started_at": "2026-12-07T16:52:29.123456+00:00",
    }


def test_uptime_response_converts_a_non_utc_started_at_to_utc():
    """Edge case: an instant given in another offset is written in UTC."""
    plus_two = timezone(timedelta(hours=2))
    response = UptimeResponse(
        uptime_seconds=0,
        started_at=datetime(2026, 12, 7, 18, 52, 29, tzinfo=plus_two),
    )

    assert response.model_dump(mode="json")["started_at"] == "2026-12-07T16:52:29+00:00"


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: uptime below zero is invalid."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=-0.1, started_at=datetime.now(UTC))


def test_uptime_response_rejects_a_naive_started_at():
    """Error case: a timestamp without an offset is invalid."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=1, started_at=datetime(2026, 12, 7, 16, 52, 29))
