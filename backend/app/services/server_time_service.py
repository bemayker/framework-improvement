"""Service for GET /api/time (FEAT-1, BUG-01)."""

from datetime import datetime, timezone


def get_current_utc_time() -> datetime:
    """Return the current time as an aware UTC datetime, read fresh per call."""
    return datetime.now(timezone.utc)
