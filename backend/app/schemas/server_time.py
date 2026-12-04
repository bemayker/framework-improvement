"""Response schema for the server time endpoint (FEAT-1, BUG-01)."""

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is a string so the explicit `+00:00` offset of `datetime.isoformat()`
    is kept; Pydantic would serialise an aware datetime with a `Z` suffix.
    """

    now: str
    timezone: str
