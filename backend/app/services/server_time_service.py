"""Service for the server time endpoint (BUG-01)."""

from datetime import datetime, timezone


def get_current_time() -> datetime:
    """Return the current UTC instant, computed fresh on every call."""
    return datetime.now(timezone.utc)
