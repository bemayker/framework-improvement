"""Server time service (BUG-01, recreating FEAT-1's route)."""

from datetime import datetime, timezone


def get_server_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime.

    Computed on every call: nothing is cached at module level, so two calls
    never share a value.
    """
    return datetime.now(timezone.utc)
