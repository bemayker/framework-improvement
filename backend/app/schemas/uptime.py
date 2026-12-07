"""Response schema for GET /api/uptime (TEST-07)."""

from datetime import UTC, datetime

from pydantic import AwareDatetime, BaseModel, Field, field_serializer


class UptimeResponse(BaseModel):
    """How long the process has run, and the UTC instant it started."""

    uptime_seconds: float = Field(ge=0)
    started_at: AwareDatetime

    @field_serializer("started_at")
    def serialize_started_at(self, value: datetime) -> str:
        """Write the instant in UTC with the explicit `+00:00` offset.

        Pydantic's default writes a `Z` suffix for UTC; the acceptance
        criterion asks for an explicit offset, so format it ourselves.
        """
        return value.astimezone(UTC).isoformat()
