"""Business logic for reading the server clock (FEAT-1, restored by BUG-01)."""

from datetime import datetime, timezone


def get_server_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime.

    Evaluated on every call, never at import time, so no two requests share a
    value by construction.
    """
    return datetime.now(timezone.utc)
