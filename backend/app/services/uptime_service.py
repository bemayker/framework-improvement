"""Service for process uptime (TEST-07): capture the start, compute elapsed time."""

import time
from dataclasses import dataclass
from datetime import UTC, datetime


@dataclass(frozen=True)
class ProcessStart:
    """The wall-clock start (for display) and monotonic start (for elapsed time)."""

    started_at: datetime
    monotonic_start: float


def capture_process_start() -> ProcessStart:
    """Record the start of this application instance; call once per instance."""
    return ProcessStart(started_at=datetime.now(UTC), monotonic_start=time.monotonic())


def compute_uptime_seconds(
    process_start: ProcessStart, now_monotonic: float | None = None
) -> float:
    """Return seconds elapsed since the start, never negative.

    Uses the monotonic clock so a wall-clock adjustment cannot make uptime go
    backwards; `now_monotonic` is injectable so tests need no real sleeps.
    """
    now = time.monotonic() if now_monotonic is None else now_monotonic
    return max(0.0, now - process_start.monotonic_start)
