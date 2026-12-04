"""Response schema for GET /api/time (FEAT-1).

Defines the body in one place so the router never returns a bare dict, and
pins how `now` is written on the wire.
"""

from datetime import timezone
from typing import Literal

from pydantic import AwareDatetime, BaseModel, field_serializer


class ServerTimeResponse(BaseModel):
    """The server's current time, always UTC.

    `now` is serialised with the explicit `+00:00` offset, not `Z`: that is
    the literal reading of "explicit offset" and what `datetime.isoformat()`
    emits for an aware UTC value, whereas pydantic would write `Z` by default.
    `AwareDatetime` makes a naive value fail validation, so a clock read
    without a timezone can never reach a client.
    """

    now: AwareDatetime
    timezone: Literal["UTC"]

    @field_serializer("now", when_used="json")
    def serialize_now(self, value: AwareDatetime) -> str:
        """Write `now` as UTC with microseconds and the `+00:00` offset."""
        return value.astimezone(timezone.utc).isoformat(timespec="microseconds")
