"""Business logic for the uptime endpoint (TEST-07).

The clock is captured once at application startup. Elapsed time comes from the
monotonic clock so a wall-clock step can never make uptime negative or move it
backwards; only the startup timestamp uses the wall clock.
"""

import time
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class ProcessClock:
    """The startup instant: a UTC calendar timestamp and a monotonic reference."""

    started_at: datetime
    started_monotonic: float


def start_process_clock() -> ProcessClock:
    """Capture the startup instant once, from both clocks."""
    return ProcessClock(
        started_at=datetime.now(timezone.utc),
        started_monotonic=time.monotonic(),
    )


def compute_uptime_seconds(
    clock: ProcessClock, now_monotonic: float | None = None
) -> float:
    """Return the seconds elapsed since the clock started.

    `now_monotonic` exists so tests need no patching of the clock.
    """
    if now_monotonic is None:
        now_monotonic = time.monotonic()
    return now_monotonic - clock.started_monotonic
