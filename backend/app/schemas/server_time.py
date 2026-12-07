"""Response schema for the server time endpoint (FEAT-1)."""

from datetime import UTC, datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is aware-only: Pydantic rejects a naive datetime at construction.
    It is serialised in UTC with the `+00:00` suffix, never `Z` (Pydantic's
    own default for UTC), because "explicit offset" is pinned to that form.
    """

    now: AwareDatetime
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialise_now_as_utc_offset(self, value: datetime) -> str:
        """Normalise to UTC and emit ISO 8601 with a `+00:00` suffix."""
        return value.astimezone(UTC).isoformat()
