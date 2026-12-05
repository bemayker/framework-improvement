"""Unit tests for the uptime response schema (TEST-07)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse


def test_uptime_response_serialises_started_at_with_utc_offset():
    """Happy path: started_at is emitted with an explicit +00:00 offset."""
    started_at = datetime(2026, 12, 5, 6, 16, 9, 123456, tzinfo=timezone.utc)

    payload = UptimeResponse(uptime_seconds=1.5, started_at=started_at).model_dump(
        mode="json"
    )

    assert payload == {
        "uptime_seconds": 1.5,
        "started_at": "2026-12-05T06:16:09.123456+00:00",
    }


def test_uptime_response_converts_non_utc_started_at_to_utc():
    """Edge case: an aware non-UTC datetime is converted, not passed through."""
    plus_two = timezone(timedelta(hours=2))
    started_at = datetime(2026, 12, 5, 8, 0, 0, tzinfo=plus_two)

    payload = UptimeResponse(uptime_seconds=0, started_at=started_at).model_dump(
        mode="json"
    )

    assert payload["started_at"] == "2026-12-05T06:00:00+00:00"


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: a negative uptime violates the schema."""
    with pytest.raises(ValidationError):
        UptimeResponse(
            uptime_seconds=-0.1, started_at=datetime(2026, 12, 5, tzinfo=timezone.utc)
        )
