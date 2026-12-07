"""Response schema for the server time endpoint (FEAT-1)."""

from datetime import UTC
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time."""

    now: AwareDatetime
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: AwareDatetime) -> str:
        """Emit UTC with an explicit +00:00 offset.

        Pydantic's default JSON output for a UTC datetime is the `Z` suffix;
        the pinned wire format is `+00:00`, which `isoformat()` produces.
        """
        return value.astimezone(UTC).isoformat()
