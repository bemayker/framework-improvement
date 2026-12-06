"""Response schema for the server-time endpoint (FEAT-1, restored by BUG-01)."""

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
        """Reject a naive datetime: the contract is an explicit UTC offset."""
        if value.tzinfo is None:
            raise ValueError("now must be timezone-aware")
        return value

    @field_serializer("now")
    def _serialize_now(self, value: datetime) -> str:
        """Serialise with isoformat() so the offset reads +00:00, never Z."""
        return value.isoformat()
