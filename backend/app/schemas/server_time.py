"""Response schema for GET /api/time (BUG-01)."""

from datetime import datetime

from pydantic import BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """The server's current time and the zone it is expressed in."""

    now: datetime
    timezone: str

    @field_serializer("now")
    def serialize_now(self, value: datetime) -> str:
        """Emit ISO 8601 with an explicit offset (`+00:00`, never `Z`)."""
        return value.isoformat()
