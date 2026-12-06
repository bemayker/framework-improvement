"""Response schema for the server-time endpoint (FEAT-1, restored by BUG-01).

`now` must be timezone-aware and serialise with an explicit `+00:00` offset
(not Pydantic's default `Z`), so clients never have to guess the zone.
"""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, field_serializer, field_validator


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time."""

    now: datetime
    timezone: Literal["UTC"] = "UTC"

    @field_validator("now")
    @classmethod
    def _require_aware(cls, value: datetime) -> datetime:
        """Reject a naive datetime: the contract is aware UTC."""
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("now must be timezone-aware")
        return value

    @field_serializer("now")
    def _serialise_now(self, value: datetime) -> str:
        """Serialise with `isoformat()` so the offset reads `+00:00`."""
        return value.isoformat()
