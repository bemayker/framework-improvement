"""Response schema for the server time endpoint (FEAT-1)."""

from datetime import UTC
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is serialised as UTC with the numeric `+00:00` offset, never the `Z`
    zone designator pydantic writes by default: the criterion asks for an
    explicit offset, and `+00:00` is also what `datetime.isoformat()` writes.
    Naive datetimes are rejected by `AwareDatetime`.
    """

    now: AwareDatetime
    timezone: Literal["UTC"] = "UTC"

    @field_serializer("now")
    def serialize_now(self, value: AwareDatetime) -> str:
        """Write `now` as fixed-width UTC ISO 8601 ending in `+00:00`."""
        return value.astimezone(UTC).isoformat(timespec="microseconds")
