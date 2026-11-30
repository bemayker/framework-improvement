"""Business logic for the uptime endpoint (TEST-07).

The process start is captured once, when this module is first imported (which
happens once per process, as uvicorn imports `app.main`). The duration comes
from the monotonic clock so it never goes negative or jumps when the wall
clock is adjusted; the wall clock is used only for the reported timestamp.
"""

import time
from dataclasses import dataclass
from datetime import datetime, timezone

PROCESS_STARTED_AT = datetime.now(timezone.utc)
_PROCESS_STARTED_MONOTONIC = time.monotonic()


@dataclass(frozen=True)
class UptimeReport:
    """How long the process has run and when it started."""

    uptime_seconds: float
    started_at: datetime


def get_uptime() -> UptimeReport:
    """Return the seconds elapsed since process start and the fixed start time."""
    return UptimeReport(
        uptime_seconds=time.monotonic() - _PROCESS_STARTED_MONOTONIC,
        started_at=PROCESS_STARTED_AT,
    )
