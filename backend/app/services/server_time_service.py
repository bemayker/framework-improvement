"""Service for the server time endpoint (BUG-01): the current UTC time."""

from datetime import datetime, timezone


def get_server_time() -> datetime:
    """Return the current UTC time, computed on every call.

    Deliberately not cached at module level: a cached value would repeat the
    stale-time symptom this item fixes.
    """
    return datetime.now(timezone.utc)
