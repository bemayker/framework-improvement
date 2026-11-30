"""Server clock for GET /api/time (FEAT-1, BUG-01)."""

from datetime import datetime, timezone


def get_current_utc_time() -> datetime:
    """Return the current UTC time as an aware datetime, read fresh on every call."""
    return datetime.now(timezone.utc)
