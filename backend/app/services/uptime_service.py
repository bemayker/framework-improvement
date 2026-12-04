"""Process start capture and uptime calculation (TEST-07).

The wall-clock start is kept for display and a monotonic reference for the
elapsed time, because the monotonic clock never goes backwards: uptime stays
non-negative and keeps growing even if the system clock is adjusted.
"""

import time
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class ProcessStart:
    """The moment the application started, on both clocks."""

    started_at: datetime
    started_monotonic: float


def _utc_now() -> datetime:
    """Return the current timezone-aware UTC time."""
    return datetime.now(timezone.utc)


def capture_process_start(
    now: Callable[[], datetime] = _utc_now,
    monotonic: Callable[[], float] = time.monotonic,
) -> ProcessStart:
    """Record the start instant; clocks are injectable for tests."""
    return ProcessStart(started_at=now(), started_monotonic=monotonic())


def get_uptime_seconds(
    start: ProcessStart,
    monotonic: Callable[[], float] = time.monotonic,
) -> float:
    """Return the seconds elapsed since `start` on the monotonic clock."""
    return monotonic() - start.started_monotonic
