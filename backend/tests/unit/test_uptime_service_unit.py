"""Unit tests for the uptime service and schema (TEST-07), clock injected, no sleeps."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.uptime import UptimeResponse
from app.services.uptime_service import (
    StartupMark,
    capture_startup,
    compute_uptime_seconds,
)

STARTED_AT = datetime(2026, 12, 6, 5, 0, 0, tzinfo=timezone.utc)


def test_capture_startup_returns_utc_aware_started_at():
    """Happy path: the start instant is timezone-aware with a zero UTC offset."""
    mark = capture_startup()

    assert mark.started_at.utcoffset() == timedelta(0)


def test_compute_uptime_seconds_is_zero_at_startup_instant():
    """Edge case: reading the clock at the start reading gives exactly zero."""
    mark = StartupMark(started_at=STARTED_AT, monotonic_start=100.0)

    assert compute_uptime_seconds(mark, now_monotonic=100.0) == 0.0


def test_compute_uptime_seconds_increases_as_clock_advances():
    """Happy path: a later clock reading gives a larger, sub-second precise value."""
    mark = StartupMark(started_at=STARTED_AT, monotonic_start=100.0)

    first = compute_uptime_seconds(mark, now_monotonic=101.25)
    second = compute_uptime_seconds(mark, now_monotonic=102.25)

    assert first == 1.25
    assert second - first == 1.0


def test_compute_uptime_seconds_defaults_to_the_real_monotonic_clock():
    """Edge case: with no injected clock the result is a non-negative number."""
    mark = capture_startup()

    assert compute_uptime_seconds(mark) >= 0


def test_uptime_response_rejects_negative_uptime_seconds():
    """Error case: the schema refuses a negative elapsed time."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=-0.1, started_at=STARTED_AT)


def test_uptime_response_rejects_naive_started_at():
    """Error case: the schema refuses a datetime with no timezone."""
    with pytest.raises(ValidationError):
        UptimeResponse(uptime_seconds=1.0, started_at=datetime(2026, 12, 6, 5, 0, 0))


def test_uptime_response_serialises_started_at_with_utc_designator():
    """Happy path: the JSON form of started_at carries an explicit UTC designator."""
    body = UptimeResponse(uptime_seconds=1.0, started_at=STARTED_AT).model_dump(
        mode="json"
    )

    started_at = body["started_at"]
    assert started_at.endswith("Z") or started_at.endswith("+00:00")
    assert datetime.fromisoformat(started_at).utcoffset() == timedelta(0)
