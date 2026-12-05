"""Process clock and uptime arithmetic for the uptime endpoint (TEST-07)."""

import time
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class ProcessClock:
    """The wall-clock and monotonic readings taken together at startup."""

    started_at: datetime
    started_monotonic: float


def start_clock() -> ProcessClock:
    """Capture the start time (UTC-aware) and its monotonic reading in one call."""
    return ProcessClock(
        started_at=datetime.now(timezone.utc),
        started_monotonic=time.monotonic(),
    )


def get_uptime_seconds(clock: ProcessClock) -> float:
    """Return seconds elapsed since the clock started, on the monotonic clock.

    The monotonic clock is used so a wall-clock adjustment can never make the
    result negative or move it backwards.
    """
    return time.monotonic() - clock.started_monotonic
