"""Response schema for the server time endpoint (FEAT-1).

The offset form is pinned here, once: `now` always serialises ending in
`+00:00`. Pydantic's default JSON output for an aware UTC datetime is `Z`, so
an explicit serializer is what makes the contract hold.
"""

from datetime import UTC, datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field, field_serializer


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is always UTC and always ends in +00:00, never Z, never naive.
    """

    now: AwareDatetime = Field(
        description="Server time, ISO 8601 UTC. Always ends in +00:00, never Z, never naive."
    )
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: datetime) -> str:
        """Emit `now` converted to UTC with the numeric +00:00 offset."""
        return value.astimezone(UTC).isoformat()
