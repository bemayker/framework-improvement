"""Unit tests for the uptime response schema (backend/app/schemas/uptime.py)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse


def test_uptime_response_serialises_started_at_with_explicit_utc_offset():
    """Happy path: JSON output ends in +00:00, not the default Z suffix."""
    response = UptimeResponse(
        uptime_seconds=1.5,
        started_at=datetime(2026, 12, 5, 22, 18, 15, 123456, tzinfo=timezone.utc),
    )

    assert response.model_dump(mode="json") == {
        "uptime_seconds": 1.5,
        "started_at": "2026-12-05T22:18:15.123456+00:00",
    }


def test_uptime_response_converts_non_utc_started_at_to_utc():
    """Edge case: an aware datetime in another zone is converted on output."""
    plus_two = timezone(timedelta(hours=2))
    response = UptimeResponse(
        uptime_seconds=0,
        started_at=datetime(2026, 12, 5, 12, 0, 0, tzinfo=plus_two),
    )

    assert response.model_dump(mode="json")["started_at"] == "2026-12-05T10:00:00+00:00"


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: a negative uptime fails validation."""
    with pytest.raises(ValidationError):
        UptimeResponse(
            uptime_seconds=-0.1,
            started_at=datetime(2026, 12, 5, tzinfo=timezone.utc),
        )
