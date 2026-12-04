"""Process uptime for GET /api/uptime (TEST-07).

The start is captured once, by `create_app()`, and carries both a UTC
wall-clock time (reported as `started_at`) and a monotonic reading. Elapsed
seconds come from the monotonic clock so a system clock adjustment can never
make uptime decrease or go negative.
"""

from dataclasses import dataclass
from datetime import datetime, timezone
from time import monotonic


@dataclass(frozen=True)
class ProcessStart:
    """The moment a process started, as wall-clock and monotonic readings."""

    started_at: datetime
    monotonic_start: float


def capture_process_start() -> ProcessStart:
    """Capture the current moment as a process start."""
    return ProcessStart(
        started_at=datetime.now(timezone.utc), monotonic_start=monotonic()
    )


def uptime_seconds(start: ProcessStart) -> float:
    """Return seconds elapsed since `start`, never below zero."""
    return max(0.0, monotonic() - start.monotonic_start)
