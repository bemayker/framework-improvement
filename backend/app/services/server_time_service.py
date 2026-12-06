"""Server time service (FEAT-1, BUG-01)."""

from datetime import datetime, timezone


def get_current_utc_time() -> str:
    """Return the current UTC time as an offset-aware ISO 8601 string.

    Evaluated on every call, never cached at module level, so each request
    gets a fresh value.
    """
    return datetime.now(timezone.utc).isoformat()
