"""Service for the uptime endpoint (TEST-07): process start capture and elapsed time."""

import logging
import time
from dataclasses import dataclass
from datetime import UTC, datetime

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class ProcessStart:
    """The instant a process started, on the wall clock and the monotonic clock."""

    started_at: datetime
    monotonic_start: float


def capture_process_start() -> ProcessStart:
    """Read both clocks once; the wall-clock value is what `started_at` reports."""
    return ProcessStart(started_at=datetime.now(UTC), monotonic_start=time.monotonic())


def compute_uptime_seconds(
    process_start: ProcessStart, now_monotonic: float | None = None
) -> float:
    """Return seconds elapsed since `process_start`, never negative.

    Elapsed time comes from the monotonic clock so a wall-clock adjustment
    cannot make it jump or go negative.
    """
    now = time.monotonic() if now_monotonic is None else now_monotonic
    elapsed = now - process_start.monotonic_start
    if elapsed < 0:
        logger.warning(
            "Monotonic clock reads %.6f before the captured start %.6f; "
            "reporting zero uptime.",
            now,
            process_start.monotonic_start,
        )
        return 0.0
    return elapsed
