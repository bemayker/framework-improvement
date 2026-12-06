"""Uptime service (TEST-07): the process start mark and elapsed time since it."""

import time
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class StartupMark:
    """The instant the application started, on both the wall and monotonic clocks."""

    started_at: datetime
    monotonic_start: float


def capture_startup() -> StartupMark:
    """Read both clocks once and return the start mark."""
    return StartupMark(
        started_at=datetime.now(timezone.utc),
        monotonic_start=time.monotonic(),
    )


def compute_uptime_seconds(
    mark: StartupMark, now_monotonic: float | None = None
) -> float:
    """Return seconds elapsed since the mark, measured on the monotonic clock.

    Monotonic rather than a wall-clock difference so a clock adjustment can
    never make the result negative. `now_monotonic` lets tests drive the clock.
    """
    if now_monotonic is None:
        now_monotonic = time.monotonic()
    return now_monotonic - mark.monotonic_start
