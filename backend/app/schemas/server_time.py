"""Response schema for GET /api/time (FEAT-1)."""

from datetime import UTC
from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field, field_serializer

NOW_UTC_OFFSET_SUFFIX: str = "+00:00"


class ServerTimeResponse(BaseModel):
    """The server's current time, always UTC and always with an explicit offset.

    The offset is pinned to the numeric form ``+00:00``, never the ``Z`` zone
    designator. Pydantic's default JSON output for a UTC datetime is ``Z``, so
    the serializer below overrides it deliberately; a naive datetime is a
    validation error, so the value can never be serialised without an offset.
    """

    now: AwareDatetime = Field(
        description=(
            "Server time in UTC, ISO 8601 with the explicit offset "
            f"{NOW_UTC_OFFSET_SUFFIX}, never Z and never naive."
        )
    )
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: AwareDatetime) -> str:
        """Emit the instant in UTC with the `+00:00` offset."""
        return value.astimezone(UTC).isoformat()
