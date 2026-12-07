"""Service for the server time endpoint (BUG-01, FEAT-1)."""

from datetime import datetime, timezone


def get_server_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime, computed per call."""
    return datetime.now(timezone.utc)
