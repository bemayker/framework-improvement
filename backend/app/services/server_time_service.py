"""Server-time service for GET /api/time (BUG-01, recreating the FEAT-1 slice)."""

from datetime import datetime, timezone


def get_current_server_time() -> datetime:
    """Return the current time as an aware UTC datetime, fresh on every call."""
    return datetime.now(timezone.utc)
