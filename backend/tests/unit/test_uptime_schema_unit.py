"""Unit tests for the uptime response schema (TEST-07)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse


def test_uptime_response_serialises_started_at_with_explicit_utc_offset():
    """Happy path: the serialised timestamp carries +00:00, not Z."""
    response = UptimeResponse(
        uptime_seconds=1.5, started_at=datetime(2026, 11, 30, 10, 0, tzinfo=timezone.utc)
    )

    assert response.model_dump(mode="json")["started_at"].endswith("+00:00")


def test_uptime_response_converts_non_utc_started_at_to_utc():
    """Edge case: a +02:00 input is emitted as the same instant at +00:00."""
    plus_two = timezone(timedelta(hours=2))
    response = UptimeResponse(
        uptime_seconds=0, started_at=datetime(2026, 11, 30, 12, 0, tzinfo=plus_two)
    )

    assert response.model_dump(mode="json")["started_at"] == "2026-11-30T10:00:00+00:00"


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: a negative duration fails validation."""
    with pytest.raises(ValidationError):
        UptimeResponse(
            uptime_seconds=-1,
            started_at=datetime(2026, 11, 30, 10, 0, tzinfo=timezone.utc),
        )
