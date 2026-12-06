"""Response schema for the server time endpoint (BUG-01)."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, field_serializer, field_validator


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time."""

    now: datetime
    timezone: Literal["UTC"] = "UTC"

    @field_validator("now")
    @classmethod
    def reject_naive_datetime(cls, value: datetime) -> datetime:
        """Refuse a datetime with no tzinfo: the wire value needs an offset."""
        if value.tzinfo is None:
            raise ValueError("now must be timezone-aware")
        return value

    @field_serializer("now")
    def serialize_now(self, value: datetime) -> str:
        """Emit ISO 8601 with the explicit offset (+00:00 for UTC)."""
        return value.isoformat()
