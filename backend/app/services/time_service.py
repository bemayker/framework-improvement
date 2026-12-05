"""Business logic for the server's current time (FEAT-1, recreated by BUG-01)."""

from datetime import datetime, timezone


def get_current_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime, computed per call."""
    return datetime.now(timezone.utc)
