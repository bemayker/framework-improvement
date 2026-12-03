"""Unit tests for the UptimeResponse schema (TEST-07)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse

UTC_START = datetime(2026, 12, 3, 15, 34, 37, 204118, tzinfo=timezone.utc)


def test_uptime_response_serialises_started_at_with_explicit_utc_offset():
    """Happy path: the JSON value ends in +00:00 and parses back."""
    payload = UptimeResponse(uptime_seconds=1.5, started_at=UTC_START).model_dump(mode="json")

    assert payload["started_at"].endswith("+00:00")
    assert datetime.fromisoformat(payload["started_at"]) == UTC_START
    assert payload["uptime_seconds"] == 1.5


def test_uptime_response_converts_non_utc_aware_datetime_to_utc():
    """Edge case: a +02:00 input is the same instant, rendered in +00:00."""
    plus_two = timezone(timedelta(hours=2))
    local_start = datetime(2026, 12, 3, 17, 34, 37, 204118, tzinfo=plus_two)

    payload = UptimeResponse(uptime_seconds=0, started_at=local_start).model_dump(mode="json")

    assert payload["started_at"] == "2026-12-03T15:34:37.204118+00:00"


def test_uptime_response_rejects_naive_started_at():
    """Error case: a timezone-less datetime never reaches the wire."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=1.0, started_at=datetime(2026, 12, 3, 15, 0, 0))


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: uptime below zero is invalid."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=-0.1, started_at=UTC_START)
