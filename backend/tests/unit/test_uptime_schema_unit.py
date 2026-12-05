"""Unit tests for the uptime response schema (TEST-07)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse

STARTED_AT_UTC = datetime(2026, 12, 5, 14, 45, 25, 123456, tzinfo=timezone.utc)


def test_uptime_response_serialises_started_at_with_utc_offset():
    """Criterion 3: the serialised start time ends in the explicit +00:00 offset."""
    body = UptimeResponse(uptime_seconds=1.5, started_at=STARTED_AT_UTC).model_dump(
        mode="json"
    )

    assert body == {
        "uptime_seconds": 1.5,
        "started_at": "2026-12-05T14:45:25.123456+00:00",
    }


def test_uptime_response_converts_non_utc_started_at_to_utc():
    """Edge case: an aware non-UTC value is emitted as the same instant in UTC."""
    plus_one = timezone(timedelta(hours=1))
    started_at = datetime(2026, 12, 5, 15, 45, 25, 123456, tzinfo=plus_one)

    body = UptimeResponse(uptime_seconds=0, started_at=started_at).model_dump(
        mode="json"
    )

    assert body["started_at"] == "2026-12-05T14:45:25.123456+00:00"


def test_uptime_response_rejects_naive_started_at():
    """Criterion 4 error case: a datetime with no offset is not accepted."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=1.0, started_at=datetime(2026, 12, 5, 14, 45))


def test_uptime_response_rejects_negative_uptime_seconds():
    """Criterion 4 error case: uptime_seconds below zero is not accepted."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=-0.1, started_at=STARTED_AT_UTC)
