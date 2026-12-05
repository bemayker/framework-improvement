"""Response schema for the server time endpoint (FEAT-1)."""

from datetime import UTC, datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    The offset is pinned to the numeric `+00:00`, never the `Z` designator:
    the criterion asks for an explicit offset, and Pydantic's default JSON
    output for a UTC datetime is `Z`, so `now` is serialised by hand. `now`
    must be timezone-aware, so a naive datetime is rejected at construction.
    """

    now: AwareDatetime
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: datetime) -> str:
        """Render `now` as ISO 8601 in UTC, ending in `+00:00`."""
        return value.astimezone(UTC).isoformat()
