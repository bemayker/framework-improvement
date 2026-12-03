"""Process start capture and uptime computation (TEST-07).

The start is captured once, when this module is first imported, which happens
once per process during application startup. Uptime is measured on the
monotonic clock so it never goes backwards or jumps when the wall clock is
adjusted; the wall clock is read only at capture, so `started_at` cannot be
recomputed per request.
"""

import time
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class ProcessStart:
    """The process start as a wall-clock instant and a monotonic reading."""

    started_at: datetime
    monotonic_at: float


@dataclass(frozen=True)
class UptimeReport:
    """Seconds the process has been running and when it started."""

    uptime_seconds: float
    started_at: datetime


def _utc_now() -> datetime:
    """Return the current wall-clock time as an aware UTC datetime."""
    return datetime.now(timezone.utc)


def capture_process_start(
    wall_clock: Callable[[], datetime] = _utc_now,
    monotonic: Callable[[], float] = time.monotonic,
) -> ProcessStart:
    """Read both clocks once; the clocks are parameters so tests inject fakes."""
    return ProcessStart(started_at=wall_clock(), monotonic_at=monotonic())


PROCESS_START: ProcessStart = capture_process_start()


def get_uptime(
    start: ProcessStart | None = None,
    monotonic: Callable[[], float] = time.monotonic,
) -> UptimeReport:
    """Return the elapsed monotonic seconds since `start` (default: this process)."""
    effective_start = PROCESS_START if start is None else start
    return UptimeReport(
        uptime_seconds=monotonic() - effective_start.monotonic_at,
        started_at=effective_start.started_at,
    )
