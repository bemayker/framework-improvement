"""Response schema for GET /api/time (FEAT-1)."""

from datetime import UTC
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """The server's current time, always UTC.

    `now` rejects naive datetimes at construction. The serialised offset is
    pinned to `+00:00`: the acceptance criterion asks for an explicit offset,
    and a numeric offset satisfies that under any reading, whereas Pydantic's
    own default for UTC is the `Z` zone designator.
    """

    now: AwareDatetime
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialise_now(self, value: AwareDatetime) -> str:
        """Serialise `now` as ISO 8601 in UTC, ending in `+00:00`."""
        return value.astimezone(UTC).isoformat()
