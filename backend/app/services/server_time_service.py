"""Clock for the server time endpoint (BUG-01, recreating FEAT-1).

The time is computed on every call and never held at module level: a cached
value would make two requests answer the same instant, which is the symptom
BUG-01 fixes at the edge.
"""

from datetime import datetime, timezone


def get_current_utc_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)
