"""Unit tests for the uptime service (backend/app/services/uptime_service.py)."""

from datetime import datetime, timedelta, timezone

from app.services import uptime_service
from app.services.uptime_service import ProcessStart


def _start_at(monotonic_start: float) -> ProcessStart:
    return ProcessStart(
        started_at=datetime(2026, 12, 5, tzinfo=timezone.utc),
        monotonic_start=monotonic_start,
    )


def test_get_uptime_seconds_returns_elapsed_monotonic_seconds(monkeypatch):
    """Happy path: uptime is the monotonic difference since the captured start."""
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 142.5)

    assert uptime_service.get_uptime_seconds(_start_at(100.0)) == 42.5


def test_get_uptime_seconds_clamps_to_zero_when_clock_reads_before_start(monkeypatch):
    """Error/edge case: a reading before the start never yields a negative uptime."""
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 90.0)

    assert uptime_service.get_uptime_seconds(_start_at(100.0)) == 0.0


def test_capture_process_start_returns_utc_aware_datetime(monkeypatch):
    """Edge case: the captured wall-clock start is timezone-aware UTC and current."""
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 7.0)
    before = datetime.now(timezone.utc)

    process_start = uptime_service.capture_process_start()

    assert process_start.started_at.utcoffset() == timedelta(0)
    assert before <= process_start.started_at <= datetime.now(timezone.utc)
    assert process_start.monotonic_start == 7.0
