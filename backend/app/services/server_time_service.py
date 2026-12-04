"""Server clock for GET /api/time (FEAT-1, recreated by BUG-01)."""

from datetime import datetime, timezone


def current_utc_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime.

    Computed on every call, never cached, so each request sees a fresh value.
    """
    return datetime.now(timezone.utc)
