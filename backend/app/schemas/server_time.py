"""Response schema for GET /api/time (FEAT-1).

Design intent: the body is one typed model so the contract lives in the schema
and not in a dict built by the router.
"""

from datetime import UTC, datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field, field_serializer


class ServerTimeResponse(BaseModel):
    """The server's current time.

    `now` is serialised in UTC with the explicit numeric offset `+00:00`,
    never `Z` and never naive.
    """

    now: AwareDatetime = Field(
        description=(
            "Current server time as ISO 8601 UTC with the explicit offset "
            "+00:00 (never Z, never naive)."
        )
    )
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: datetime) -> str:
        """Emit `now` as UTC ending in `+00:00`, with a fixed microsecond shape."""
        return value.astimezone(UTC).isoformat(timespec="microseconds")
