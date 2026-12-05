"""Process-start capture and elapsed-time logic for the uptime endpoint (TEST-07).

Elapsed time is measured on the monotonic clock so a wall-clock step (NTP, a
manual change) can never make the reported uptime decrease or go negative.
"""

from dataclasses import dataclass
from datetime import datetime, timezone
from time import monotonic


@dataclass(frozen=True)
class ProcessStart:
    """When this app instance started: a UTC wall-clock time and a monotonic reading."""

    started_at: datetime
    monotonic_start: float


def capture_process_start() -> ProcessStart:
    """Capture the current moment as the process start."""
    return ProcessStart(
        started_at=datetime.now(timezone.utc), monotonic_start=monotonic()
    )


def get_uptime_seconds(process_start: ProcessStart) -> float:
    """Return seconds elapsed since the captured start, never below zero."""
    return max(0.0, monotonic() - process_start.monotonic_start)
