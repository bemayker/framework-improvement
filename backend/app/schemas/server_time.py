"""Response schema for GET /api/time (FEAT-1).

The offset suffix is pinned to "+00:00" here, in the schema, because Pydantic's
default JSON serialization of a UTC-aware datetime ends in "Z", and the
acceptance criterion asks for an explicit offset.
"""

from datetime import UTC, datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer

UTC_OFFSET_SUFFIX = "+00:00"


class ServerTimeResponse(BaseModel):
    """The server's current time in UTC, so a client can detect clock skew."""

    now: AwareDatetime
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: datetime) -> str:
        """Serialize in UTC with the explicit "+00:00" offset, never "Z"."""
        return value.astimezone(UTC).isoformat()
